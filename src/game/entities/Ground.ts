import {Actor, CollisionType, Engine, Rectangle, vec} from 'excalibur';
import {Colors} from '../resources/colors';

const MARK_COUNT = 14;

export class Ground extends Actor {
    private readonly marks: Actor[] = [];
    private readonly background: Rectangle;
    private speed = 0;
    private viewportWidth: number;
    private viewportHeight: number;

    constructor(width: number, groundY: number, height: number) {
        const background = new Rectangle({
            width,
            height,
            color: Colors.ground,
        });

        super({
            pos: vec(0, groundY),
            anchor: vec(0, 0),
            width,
            height,
            graphic: background,
            collisionType: CollisionType.PreventCollision,
        });

        this.background = background;
        this.viewportWidth = width;
        this.viewportHeight = height;

        for (let i = 0; i < MARK_COUNT; i++) {
            const mark = new Actor({
                x: (i / MARK_COUNT) * width + Math.random() * 30,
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

    resize(width: number, groundY: number, height: number) {
        const oldWidth = this.viewportWidth;
        const ratio = oldWidth > 0 ? width / oldWidth : 1;

        this.viewportWidth = width;
        this.viewportHeight = height;
        this.pos.setTo(0, groundY);
        this.background.width = width;
        this.background.height = height;
        this.collider.useBoxCollider(width, height, vec(0, 0));

        for (const mark of this.marks) {
            mark.pos.x *= ratio;
            if (mark.pos.x > width) {
                mark.pos.x = Math.random() * width;
            }
        }
    }

    get width(): number {
        return this.viewportWidth;
    }

    get height(): number {
        return this.viewportHeight;
    }

    updateSpeed(speed: number) {
        this.speed = speed;
    }

    onPreUpdate(_engine: Engine, elapsed: number) {
        const dt = elapsed / 1000;
        for (const mark of this.marks) {
            mark.pos.x -= this.speed * dt;
            if (mark.pos.x + mark.width < 0) {
                mark.pos.x += this.viewportWidth + mark.width;
            }
        }
    }
}
