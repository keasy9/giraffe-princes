import {Actor, CollisionType, Engine, vec} from 'excalibur';
import {Colors} from '../resources/colors';

export class Cloud extends Actor {
    private speed = 18;
    private skyHeight = 0;

    constructor(x: number, y: number, scale: number) {
        super({
            pos: vec(x, y),
            width: Math.round(64 * scale),
            height: Math.round(20 * scale),
            color: Colors.cloud,
            collisionType: CollisionType.PreventCollision,
        });

        const puff = new Actor({
            x: -8 * scale,
            y: -10 * scale,
            width: Math.round(34 * scale),
            height: Math.round(16 * scale),
            color: Colors.cloud,
            collisionType: CollisionType.PreventCollision,
        });
        this.addChild(puff);
    }

    resize(width: number, skyHeight: number) {
        if (this.skyHeight > 0) {
            this.pos.y *= skyHeight / this.skyHeight;
        }
        this.skyHeight = skyHeight;
        if (this.pos.x > width + 80) {
            this.pos.x = width + 80;
        }
    }

    onPreUpdate(engine: Engine, elapsed: number) {
        const dt = elapsed / 1000;
        const width = engine.drawWidth;
        this.pos.x -= this.speed * dt;
        if (this.pos.x < -80) {
            this.pos.x = width + 80;
        }
    }
}
