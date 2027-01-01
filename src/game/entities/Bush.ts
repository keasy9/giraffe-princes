import {Sprite, vec} from 'excalibur';
import {GameConfig} from '../config';
import {Obstacle} from './Obstacle';
import {Sprites} from '../resources/sprites.ts';

export class Bush extends Obstacle {
    constructor(x: number) {
        const width = 34 + Math.floor(Math.random() * 14);
        const height = 14 + Math.floor(Math.random() * 24);

        super({
            pos: vec(x, GameConfig.groundY - height / 2),
            width,
            height,
        });

        this.graphics.add('default', new Sprite({
            image: Sprites.bush,
            destSize: {
                width,
                height,
            }
        }));
        this.graphics.use('default');
    }
}
