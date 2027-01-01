import './app.css';
import {createGame} from './game';
import {createUi} from './ui';

createGame(document.getElementById('game') as HTMLCanvasElement);
createUi(document.getElementById('ui')!);