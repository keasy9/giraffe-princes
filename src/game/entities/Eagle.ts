import {Animation, Sprite, SpriteSheet, vec} from 'excalibur';
import {Obstacle} from './Obstacle';
import {Sprites} from '../resources/sprites.ts';

const BIRD_WIDTH = 45;
const BIRD_HEIGHT = 50;

export class Eagle extends Obstacle {

    constructor(x: number, y: number) {
        super({
            pos: vec(x, y),
            width: BIRD_WIDTH,
            height: BIRD_HEIGHT,
        });

        this.graphics.add('default', new Animation({
            frames: [
                {
                    graphic: new Sprite({
                        image: Sprites.eagle,
                        sourceView: {
                            x: 0,
                            y: 0,
                            width: 465,
                            height: 700,
                        },
                        destSize: {
                            width: BIRD_WIDTH,
                            height: BIRD_HEIGHT,
                        }
                    }),
                    duration: 300,
                },
                {
                    graphic: new Sprite({
                        image: Sprites.eagle,
                        sourceView: {
                            x: 465,
                            y: 0,
                            width: 465,
                            height: 700,
                        },
                        destSize: {
                            width: BIRD_WIDTH,
                            height: BIRD_HEIGHT,
                        }
                    }),
                    duration: 300,
                }
            ]
        }));
        this.graphics.use('default');
    }
}
