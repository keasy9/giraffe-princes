import {Engine, Keys, Scene} from 'excalibur';
import type {Subscription} from 'excalibur';
import {GameConfig} from '../config';
import {Player} from '../entities/Player';
import {Bush} from '../entities/Bush';
import {Eagle} from '../entities/Eagle';
import {Ground} from '../entities/Ground';
import {Cloud} from '../entities/Cloud';
import type {Obstacle} from '../entities/Obstacle';
import {gameState, registerDuckHandler, registerJumpHandler, registerStartHandler, submitScore} from '../state';
import type {GamePhase} from '../state';
import {applyViewport} from '../viewport';
import type {ViewportMetrics} from '../viewport';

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
    private currentGroundY = 0;
    private touchDuckHeld = false;
    private unregisterStart: (() => void) | null = null;
    private unregisterJump: (() => void) | null = null;
    private unregisterDuck: (() => void) | null = null;
    private pointerSubscription: Subscription | null = null;
    private resizeSubscription: Subscription | null = null;

    private readonly handleScreenResize = () => {
        this.applyViewportMetrics(applyViewport(this.engine));
    };

    onInitialize(engine: Engine) {
        const metrics = applyViewport(engine);
        this.currentGroundY = metrics.groundY;

        this.ground = new Ground(
            metrics.width,
            metrics.groundY,
            Math.max(GameConfig.groundHeight, metrics.height - metrics.groundY),
        );
        this.add(this.ground);

        for (let i = 0; i < 5; i++) {
            const cloud = new Cloud(
                100 + Math.random() * Math.max(100, metrics.width - 100),
                metrics.groundY * (0.15 + Math.random() * 0.45),
                0.7 + Math.random() * 0.8,
            );
            cloud.resize(metrics.width, metrics.groundY);
            this.clouds.push(cloud);
            this.add(cloud);
        }

        this.dino = new Player(GameConfig.dinoX, metrics.groundY);
        this.dino.on('collisionstart', () => this.handleHit());
        this.add(this.dino);

        this.unregisterStart = registerStartHandler(() => this.startGame());
        this.unregisterJump = registerJumpHandler(() => this.handleJumpRequest());
        this.unregisterDuck = registerDuckHandler((down) => {
            this.touchDuckHeld = down;
        });
        this.pointerSubscription = engine.input.pointers.primary.on('down', () => this.handlePointer());
        this.resizeSubscription = engine.screen.events.on('resize', this.handleScreenResize);
        this.updateCamera();

        this.phase = 'ready';
        gameState.phase = 'ready';
    }

    onDeactivate() {
        this.resizeSubscription?.close();
        this.resizeSubscription = null;
        this.unregisterStart?.();
        this.unregisterStart = null;
        this.unregisterJump?.();
        this.unregisterJump = null;
        this.unregisterDuck?.();
        this.unregisterDuck = null;
        this.pointerSubscription?.close();
        this.pointerSubscription = null;
    }

    private get groundY(): number {
        return this.currentGroundY;
    }

    private get spawnX(): number {
        return this.engine.drawWidth + 70;
    }

    private updateCamera() {
        const camera = this.camera;
        camera.zoom = camera.zoom;
        camera.pos.setTo(this.engine.halfDrawWidth, this.engine.halfDrawHeight);
        camera.updateTransform(camera.pos);
    }

    private applyViewportMetrics(metrics: ViewportMetrics) {
        this.updateCamera();
        const deltaY = metrics.groundY - this.currentGroundY;
        this.currentGroundY = metrics.groundY;

        this.ground.resize(
            metrics.width,
            metrics.groundY,
            Math.max(GameConfig.groundHeight, metrics.height - metrics.groundY),
        );
        this.dino.setGroundY(metrics.groundY);

        for (const obstacle of this.obstacles) {
            obstacle.pos.y += deltaY;
        }
        for (const cloud of this.clouds) {
            cloud.resize(metrics.width, metrics.groundY);
        }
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
        const duckHeld = keyboard.isHeld(Keys.ArrowDown) || keyboard.isHeld(Keys.S) || this.touchDuckHeld;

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

    private handleJumpRequest() {
        if (this.phase === 'ready') {
            this.startGame();
        } else if (this.phase === 'playing') {
            this.dino.jump();
        } else if (this.phase === 'gameover' && this.gameOverCooldown <= 0) {
            this.startGame();
        }
    }

    private handlePointer() {
        this.handleJumpRequest();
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

        this.touchDuckHeld = false;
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
                ? this.groundY - 26
                : this.groundY - 110;
            const bird = new Eagle(this.spawnX, y);
            bird.updateSpeed(this.speed);
            this.obstacles.push(bird);
            this.add(bird);
        } else {
            const cactus = new Bush(this.spawnX, this.groundY);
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
