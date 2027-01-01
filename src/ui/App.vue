<template>
    <div class="ui">
        <div v-if="gameState.phase !== 'loading'" class="hud">
            <span>HI {{ formatScore(gameState.highScore) }}</span>
            <span>SCORE {{ formatScore(gameState.score) }}</span>
        </div>

        <div v-if="gameState.phase !== 'playing' && gameState.phase !== 'loading'" class="overlay">
            <div class="panel">
                <template v-if="gameState.phase === 'ready'">
                    <h1>GIRAFFE PRINCESS</h1>
                    <p class="hint">Пробел / ↑ / клик — прыжок</p>
                    <p class="hint">↓ — присесть</p>
                    <button type="button" @click="start">Играть</button>
                </template>

                <template v-else>
                    <h1>ИГРА ОКОНЧЕНА</h1>
                    <p class="result">Счёт: {{ gameState.score }}</p>
                    <p v-if="gameState.newRecord" class="record">Новый рекорд!</p>
                    <button type="button" @click="start">Заново</button>
                </template>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
    import {gameState, requestStart} from '../game/state';

    function formatScore(value: number): string {
        return value.toString().padStart(5, '0');

    }

    function start() {
        requestStart();
    }
</script>

<style scoped>
    .ui {
        position: fixed;
        inset: 0;
        pointer-events: none;
        font-family: "Courier New", Courier, monospace;
        color: #3b3b3b;
        user-select: none;
    }

    .hud {
        position: absolute;
        top: 16px;
        right: 24px;
        display: flex;
        gap: 24px;
        font-size: 18px;
        font-weight: 700;
        letter-spacing: 1px;
        color: #4a5a5a;
        text-shadow: 0 1px 0 rgba(255, 255, 255, 0.6);
    }

    .overlay {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
    }

    .panel {
        pointer-events: auto;
        min-width: 320px;
        padding: 28px 40px;
        text-align: center;
        background: rgba(255, 255, 255, 0.86);
        border: 3px solid #4a7c59;
        border-radius: 14px;
        box-shadow: 0 12px 30px rgba(60, 70, 60, 0.22);
    }

    h1 {
        margin: 0 0 16px;
        font-size: 28px;
        letter-spacing: 3px;
        color: #2f5a3d;
    }

    .hint {
        margin: 6px 0;
        font-size: 15px;
        color: #5b6b6b;
    }

    .result {
        margin: 8px 0 12px;
        font-size: 20px;
        font-weight: 700;
    }

    .record {
        margin: 0 0 12px;
        font-weight: 700;
        color: #c47a22;
    }

    button {
        margin-top: 14px;
        padding: 10px 28px;
        font-family: inherit;
        font-size: 17px;
        font-weight: 700;
        letter-spacing: 1px;
        color: #ffffff;
        background: #4a7c59;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        transition: background 0.15s ease, transform 0.1s ease;
    }

    button:hover {
        background: #3c684b;
    }

    button:active {
        transform: translateY(1px);
    }
</style>
