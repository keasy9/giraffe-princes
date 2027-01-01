import {DisplayMode, Engine, Loader} from 'excalibur';
import {Gameplay} from './scenes/gameplay';
import {Colors} from './resources/colors';
import {GameConfig} from './config';
import {Sprites} from './resources/sprites.ts';

export function createGame(canvas: HTMLCanvasElement) {
    const loader = new Loader([
        ...Object.values(Sprites),
    ]);

    new Engine({
        canvasElement: canvas,
        scenes: {
            gameplay: Gameplay,
        },
        width: GameConfig.width,
        height: GameConfig.height,
        resolution: {
            width: GameConfig.width,
            height: GameConfig.height,
        },
        displayMode: DisplayMode.FitScreen,
        backgroundColor: Colors.sky,
    }).start('gameplay', { loader });
}
