import {Actor, CollisionType, Engine} from 'excalibur';

export abstract class Obstacle extends Actor {
    private speed = 0;

    protected constructor(options: ConstructorParameters<typeof Actor>[0]) {
        super({
            ...options,
            collisionType: CollisionType.Passive,
        });
    }

    updateSpeed(baseSpeed: number) {
        this.speed = baseSpeed;
    }

    onPreUpdate(_engine: Engine, elapsed: number) {
        const dt = elapsed / 1000;
        this.pos.x -= this.speed * dt;
        if (this.pos.x < -this.width * 2 - 40) {
            this.kill();
        }
    }
}
