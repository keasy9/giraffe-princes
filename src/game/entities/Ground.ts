import {Actor, CollisionType, Engine, vec} from 'excalibur';
import {Colors} from '../resources/colors';
import {GameConfig} from '../config';

const MARK_COUNT = 14;

export class Ground extends Actor {
    private readonly marks: Actor[] = [];
    private speed = 0;

    constructor() {
        super({
            pos: vec(0, GameConfig.groundY),
            anchor: vec(0, 0),
            width: GameConfig.width,
            height: GameConfig.groundHeight,
            color: Colors.ground,
            collisionType: CollisionType.PreventCollision,
        });

        for (let i = 0; i < MARK_COUNT; i++) {
            const mark = new Actor({
                x: (i / MARK_COUNT) * GameConfig.width + Math.random() * 30,
                y: i % 2 === 0 ? 10 : 26,
                width: 34 + Math.random() * 34,
                height: 4,
                color: Colors.groundMark,
                collisionType: CollisionType.PreventCollision,
            });
            this.marks.push(mark);
            this.addChild(mark);
        }
    }

    updateSpeed(speed: number) {
        this.speed = speed;
    }

    onPreUpdate(_engine: Engine, elapsed: number) {
        const dt = elapsed / 1000;
        for (const mark of this.marks) {
            mark.pos.x -= this.speed * dt;
            if (mark.pos.x + mark.width < 0) {
                mark.pos.x += GameConfig.width + mark.width;
            }
        }
    }
}
