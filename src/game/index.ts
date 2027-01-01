import {DisplayMode, Engine, Loader} from 'excalibur';
import {Gameplay} from './scenes/gameplay';
import {Colors} from './resources/colors';
import {Sprites} from './resources/sprites.ts';
import {calculateViewport} from './viewport';

export function createGame(canvas: HTMLCanvasElement) {
    const loader = new Loader([
        ...Object.values(Sprites),
    ]);
    const initial = calculateViewport();

    new Engine({
        canvasElement: canvas,
        scenes: {
            gameplay: Gameplay,
        },
        width: initial.viewportWidth,
        height: initial.viewportHeight,
        resolution: {
            width: initial.width,
            height: initial.height,
        },
        displayMode: DisplayMode.Fixed,
        backgroundColor: Colors.sky,
    }).start('gameplay', { loader });
}
