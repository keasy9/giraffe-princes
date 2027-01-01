import type {Engine} from 'excalibur';
import {GameConfig} from './config';

export interface ViewportMetrics {
    viewportWidth: number;
    viewportHeight: number;
    width: number;
    height: number;
    scale: number;
    groundY: number;
}

export function calculateViewport(): ViewportMetrics {
    const viewportWidth = Math.max(1, window.innerWidth);
    const viewportHeight = Math.max(1, window.innerHeight);

    const clampedWidth = Math.min(
        GameConfig.maxWidth,
        Math.max(GameConfig.minWidth, viewportWidth),
    );
    const scale = clampedWidth / GameConfig.designWidth;
    const width = viewportWidth / scale;
    const height = viewportHeight / scale;

    return {
        viewportWidth,
        viewportHeight,
        width,
        height,
        scale,
        groundY: height / 2,
    };
}

export function applyViewport(engine: Engine): ViewportMetrics {
    const metrics = calculateViewport();

    engine.screen.resolution = {
        width: metrics.width,
        height: metrics.height,
    };
    engine.screen.viewport = {
        width: metrics.viewportWidth,
        height: metrics.viewportHeight,
    };
    engine.screen.applyResolutionAndViewport();

    return metrics;
}
