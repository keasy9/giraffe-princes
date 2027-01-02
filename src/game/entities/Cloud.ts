import {Actor, Circle, CollisionType, Engine, GraphicsGroup, Random, randomIntInRange, vec} from 'excalibur';
import {Colors} from '../resources/colors';

export class Cloud extends Actor {
    private speed = 18;
    private skyHeight = 0;

    constructor(x: number, y: number, scale: number) {
        const puffs = [
            {
                graphic: new Circle({
                    color: Colors.cloud,
                    radius: 16 * scale,
                }),
                offset: vec(-8 * scale, -10 * scale),
            },
            {
                graphic: new Circle({
                    color: Colors.cloud,
                    radius: 16 * scale,
                }),
                offset: vec(4 * scale, 20 * scale),
            },
            {
                graphic: new Circle({
                    color: Colors.cloud,
                    radius: 16 * scale,
                }),
                offset: vec(4 * scale, -10 * scale),
            },
            {
                graphic: new Circle({
                    color: Colors.cloud,
                    radius: 16 * scale,
                }),
                offset: vec(-8 * scale, 20 * scale),
            }
        ];

        const graphic = new GraphicsGroup({
            members: [
                {
                    graphic: new Circle({
                        color: Colors.cloud,
                        radius: 20 * scale,
                    }),
                    offset: vec(0, 0),
                },
                ...[...new Set([randomIntInRange(0, puffs.length - 1), randomIntInRange(0, puffs.length - 1)])].map(i => puffs[i]),
            ]
        })

        super({
            pos: vec(x, y),
            scale: vec(4, 1),
            collisionType: CollisionType.PreventCollision,
            graphic: graphic,
        });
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
