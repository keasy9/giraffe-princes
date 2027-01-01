import {Engine, Keys, Scene} from 'excalibur';
import type {Subscription} from 'excalibur';
import {GameConfig} from '../config';
import {Player} from '../entities/Player';
import {Bush} from '../entities/Bush';
import {Eagle} from '../entities/Eagle';
import {Ground} from '../entities/Ground';
import {Cloud} from '../entities/Cloud';
import type {Obstacle} from '../entities/Obstacle';
import {gameState, registerStartHandler, submitScore} from '../state';
import type {GamePhase} from '../state';

export class Gameplay extends Scene {
    private phase: GamePhase = 'ready';
    private dino!: Player;
    private ground!: Ground;
    private obstacles: Obstacle[] = [];
    private clouds: Cloud[] = [];
    private spawnTimer = 0;
    private gameOverCooldown = 0;
    private elapsedSeconds = 0;
    private distance = 0;
    private speed = GameConfig.baseSpeed;
    private lastScore = 0;
    private readonly spawnX = GameConfig.width + 70;
    private unregisterStart: (() => void) | null = null;
    private pointerSubscription: Subscription | null = null;

    onInitialize(engine: Engine) {
        this.ground = new Ground();
        this.add(this.ground);

        for (let i = 0; i < 5; i++) {
            const cloud = new Cloud(
                100 + Math.random() * (GameConfig.width - 100),
                40 + Math.random() * 120,
                0.7 + Math.random() * 0.8,
            );
            this.clouds.push(cloud);
            this.add(cloud);
        }

        this.dino = new Player(GameConfig.dinoX, GameConfig.groundY);
        this.dino.on('collisionstart', () => this.handleHit());
        this.add(this.dino);

        this.unregisterStart = registerStartHandler(() => this.startGame());
        this.pointerSubscription = engine.input.pointers.primary.on('down', () => this.handlePointer());

        this.phase = 'ready';
        gameState.phase = 'ready';
    }

    onDeactivate() {
        this.unregisterStart?.();
        this.unregisterStart = null;
        this.pointerSubscription?.close();
        this.pointerSubscription = null;
    }

    onPreUpdate(engine: Engine, elapsed: number) {
        this.handleKeyboard(engine);

        if (this.phase === 'gameover') {
            this.gameOverCooldown = Math.max(0, this.gameOverCooldown - elapsed);
            return;
        }

        if (this.phase === 'ready') {
            this.ground.updateSpeed(140);
            return;
        }

        const dt = elapsed / 1000;
        this.elapsedSeconds += dt;
        this.speed = Math.min(
            GameConfig.maxSpeed,
            GameConfig.baseSpeed + this.elapsedSeconds * GameConfig.speedGrowth,
        );
        this.ground.updateSpeed(this.speed);

        this.distance += this.speed * dt;
        const score = Math.floor(this.distance / GameConfig.scoreDistanceRatio);
        if (score !== this.lastScore) {
            this.lastScore = score;
            gameState.score = score;
        }

        this.spawnTimer -= elapsed;
        if (this.spawnTimer <= 0) {
            this.spawnObstacle();
            this.resetSpawnTimer();
        }

        for (const obstacle of this.obstacles) {
            obstacle.updateSpeed(this.speed);
        }
        this.obstacles = this.obstacles.filter((obstacle) => !obstacle.isKilled);
    }

    private handleKeyboard(engine: Engine) {
        const keyboard = engine.input.keyboard;
        const jumpPressed = keyboard.wasPressed(Keys.Space)
            || keyboard.wasPressed(Keys.ArrowUp)
            || keyboard.wasPressed(Keys.W);
        const confirmPressed = jumpPressed || keyboard.wasPressed(Keys.Enter);
        const duckHeld = keyboard.isHeld(Keys.ArrowDown) || keyboard.isHeld(Keys.S);

        if (this.phase === 'ready') {
            if (confirmPressed) {
                this.startGame();
            }
            return;
        }

        if (this.phase === 'gameover') {
            if (confirmPressed && this.gameOverCooldown <= 0) {
                this.startGame();
            }
            return;
        }

        if (jumpPressed) {
            this.dino.jump();
        }
        this.dino.setDucking(duckHeld);
    }

    private handlePointer() {
        if (this.phase === 'ready') {
            this.startGame();
        } else if (this.phase === 'playing') {
            this.dino.jump();
        } else if (this.phase === 'gameover' && this.gameOverCooldown <= 0) {
            this.startGame();
        }
    }

    private startGame() {
        if (this.phase === 'playing') {
            return;
        }

        for (const obstacle of this.obstacles) {
            if (!obstacle.isKilled) {
                obstacle.kill();
            }
        }
        this.obstacles = [];

        this.dino.reset();
        this.phase = 'playing';
        this.elapsedSeconds = 0;
        this.distance = 0;
        this.speed = GameConfig.baseSpeed;
        this.lastScore = 0;
        this.spawnTimer = 900;
        this.gameOverCooldown = 0;

        gameState.phase = 'playing';
        gameState.score = 0;
        gameState.newRecord = false;
    }

    private handleHit() {
        if (this.phase !== 'playing') {
            return;
        }

        this.phase = 'gameover';
        this.gameOverCooldown = 450;
        this.dino.killDino();

        for (const obstacle of this.obstacles) {
            obstacle.updateSpeed(0);
        }
        this.ground.updateSpeed(0);

        const finalScore = Math.floor(this.distance / GameConfig.scoreDistanceRatio);
        gameState.score = finalScore;
        submitScore(finalScore);
        gameState.phase = 'gameover';
    }

    private spawnObstacle() {
        const canSpawnBird = this.elapsedSeconds > 12 || this.lastScore > 120;
        const isBird = canSpawnBird && Math.random() < 0.3;

        if (isBird) {
            const low = Math.random() < 0.4;
            const y = low
                ? GameConfig.groundY - 26
                : GameConfig.groundY - 110;
            const bird = new Eagle(this.spawnX, y);
            bird.updateSpeed(this.speed);
            this.obstacles.push(bird);
            this.add(bird);
        } else {
            const cactus = new Bush(this.spawnX);
            cactus.updateSpeed(this.speed);
            this.obstacles.push(cactus);
            this.add(cactus);
        }
    }

    private resetSpawnTimer() {
        const extraGap = Math.max(0, this.speed - GameConfig.baseSpeed) * 0.18;
        const gap = 340 + Math.random() * 220 + extraGap;
        this.spawnTimer = (gap / this.speed) * 1000;
    }
}
