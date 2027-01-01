import {reactive} from 'vue';

export type GamePhase = 'loading' | 'ready' | 'playing' | 'gameover';

const HIGH_SCORE_KEY = 'dino-game-high-score';

function loadHighScore(): number {
    try {
        const stored = Number(localStorage.getItem(HIGH_SCORE_KEY));
        return Number.isFinite(stored) && stored > 0 ? stored : 0;
    } catch {
        return 0;
    }
}

function storeHighScore(score: number) {
    try {
        localStorage.setItem(HIGH_SCORE_KEY, String(score));
    } catch {
        // Storage might be unavailable (private mode, etc.) - score still lives in memory.
    }
}

export const gameState = reactive({
    phase: 'loading' as GamePhase,
    score: 0,
    highScore: loadHighScore(),
    newRecord: false,
});

let startHandler: (() => void) | null = null;
let jumpHandler: (() => void) | null = null;
let duckHandler: ((down: boolean) => void) | null = null;

export function registerStartHandler(handler: () => void): () => void {
    startHandler = handler;
    return () => {
        if (startHandler === handler) {
            startHandler = null;
        }
    };
}

export function requestStart() {
    startHandler?.();
}

export function registerJumpHandler(handler: () => void): () => void {
    jumpHandler = handler;
    return () => {
        if (jumpHandler === handler) {
            jumpHandler = null;
        }
    };
}

export function requestJump() {
    jumpHandler?.();
}

export function registerDuckHandler(handler: (down: boolean) => void): () => void {
    duckHandler = handler;
    return () => {
        if (duckHandler === handler) {
            duckHandler = null;
        }
    };
}

export function setDuckPressed(down: boolean) {
    duckHandler?.(down);
}

export function submitScore(score: number) {
    if (score > gameState.highScore) {
        gameState.highScore = score;
        gameState.newRecord = true;
        storeHighScore(score);
    } else {
        gameState.newRecord = false;
    }
}
