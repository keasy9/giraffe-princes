import {Actor, CollisionType, Engine, Sprite, toRadians, vec} from 'excalibur';
import {GameConfig} from '../config';
import {Sprites} from '../resources/sprites.ts';
import {CollisionGroups} from '../resources/collision-groups.ts';

const NORMAL_HEIGHT = 100;
const NORMAL_WIDTH = 1122 / 1280 * NORMAL_HEIGHT;

export class Player extends Actor {

    private groundY: number;
    private readonly startX: number;
    private velocityY = 0;
    private grounded = true;
    private ducking = false;
    private alive = true;

    private bodyActor!: Actor;
    private headActor!: Actor;

    constructor(x: number, groundY: number) {
        super({
            pos: vec(x, groundY - NORMAL_HEIGHT / 2),
            collisionType: CollisionType.PreventCollision,
        });

        this.startX = x;
        this.groundY = groundY;

        this.graphics.add('normal', new Sprite({
            image: Sprites.player,
            destSize: {
                height: NORMAL_HEIGHT,
                width: NORMAL_WIDTH,
            },
            sourceView: {
                x: 0,
                y: 0,
                width: 1238,
                height: 1280,
            },
        }));

        this.graphics.add('duck', new Sprite({
            image: Sprites.player,
            destSize: {
                height: NORMAL_HEIGHT,
                width: NORMAL_WIDTH,
            },
            sourceView: {
                x: 1238,
                y: 0,
                width: 1238,
                height: 1280,
            },
        }));

        this.graphics.use('normal');
    }

    public onInitialize(engine: Engine) {
        super.onInitialize(engine);

        this.bodyActor = new Actor({
            width: 45,
            height: 75,
            anchor: vec(0, 1),
            x: NORMAL_WIDTH / -2 + 15,
            y: NORMAL_HEIGHT / 2,
            collisionGroup: CollisionGroups.player,
        });
        this.addChild(this.bodyActor);
        this.bodyActor.events.pipe(this.events);

        this.headActor = new Actor({
            width: 15,
            height: 60,
            anchor: vec(0, 1),
            rotation: toRadians(45),
            x: -10,
            y: -8,
            collisionGroup: CollisionGroups.player,
        });
        this.addChild(this.headActor);
        this.headActor.events.pipe(this.events);
    }

    get isGrounded(): boolean {
        return this.grounded;
    }

    setGroundY(groundY: number) {
        const delta = groundY - this.groundY;
        this.groundY = groundY;
        this.pos.y += delta;
    }

    reset() {
        this.alive = true;
        this.ducking = false;
        this.grounded = true;
        this.velocityY = 0;
        this.pos.setTo(this.startX, this.groundY - NORMAL_HEIGHT / 2);
        this.graphics.use('normal');
    }

    killDino() {
        this.alive = false;
    }

    jump() {
        if (!this.alive) {
            return;
        }
        if (this.ducking) {
            this.setDucking(false);
        }
        if (this.grounded) {
            this.velocityY = GameConfig.jumpVelocity;
            this.grounded = false;
        }
    }

    setDucking(down: boolean) {
        if (!this.alive) {
            return;
        }
        if (down && !this.grounded) {
            // Fast-fall while ducking in the air.
            this.velocityY += 900;
            return;
        }
        if (down === this.ducking) {
            return;
        }
        this.ducking = down;

        if (down) {
            this.graphics.use('duck');
            this.headActor.rotation = toRadians(70);
        } else {
            this.graphics.use('normal');
            this.headActor.rotation = toRadians(45);
        }
    }

    onPreUpdate(_engine: Engine, elapsed: number) {
        if (this.grounded) {
            return;
        }
        const dt = elapsed / 1000;
        this.velocityY += GameConfig.gravity * dt;
        this.pos.y += this.velocityY * dt;

        const halfHeight = NORMAL_HEIGHT / 2;
        if (this.pos.y >= this.groundY - halfHeight) {
            this.pos.y = this.groundY - halfHeight;
            this.velocityY = 0;
            this.grounded = true;
        }
    }
}
