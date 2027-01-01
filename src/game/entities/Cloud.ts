import {Actor, CollisionType, Engine, vec} from 'excalibur';
import {Colors} from '../resources/colors';
import {GameConfig} from '../config';

export class Cloud extends Actor {
    private speed = 18;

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

    onPreUpdate(_engine: Engine, elapsed: number) {
        const dt = elapsed / 1000;
        this.pos.x -= this.speed * dt;
        if (this.pos.x < -80) {
            this.pos.x = GameConfig.width + 80;
        }
    }
}
