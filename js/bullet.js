// Bullet Class
import { BULLET, CANVAS_HEIGHT } from './utils.js';

export class Bullet {
    constructor(x, y, isPlayer = true, angle = -Math.PI / 2) {
        this.x = x;
        this.y = y;
        this.isPlayer = isPlayer;
        this.angle = angle;
        this.active = true;

        // Set properties based on type
        const config = isPlayer ? BULLET.PLAYER : BULLET.ENEMY;
        this.width = config.width;
        this.height = config.height;
        this.speed = config.speed;
        this.color = config.color;

        // Calculate velocity from angle
        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        // Deactivate if off screen
        if (this.y < -this.height || this.y > CANVAS_HEIGHT + this.height ||
            this.x < -this.width || this.x > 800 + this.width) {
            this.active = false;
        }
    }

    render(ctx) {
        ctx.save();

        // Glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;

        ctx.fillStyle = this.color;

        if (this.isPlayer) {
            // Player bullet - elongated rectangle
            ctx.translate(this.x, this.y);
            ctx.rotate(this.angle + Math.PI / 2);
            ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

            // Inner bright core
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-this.width / 4, -this.height / 2, this.width / 2, this.height);
        } else {
            // Enemy bullet - circle/orb
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
            ctx.fill();

            // Inner bright core
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.width / 4, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}

// Bullet pool for performance
export class BulletPool {
    constructor(maxSize = 100) {
        this.pool = [];
        this.maxSize = maxSize;
    }

    get(x, y, isPlayer, angle) {
        // Try to reuse inactive bullet
        for (const bullet of this.pool) {
            if (!bullet.active) {
                bullet.x = x;
                bullet.y = y;
                bullet.isPlayer = isPlayer;
                bullet.angle = angle;
                bullet.active = true;

                const config = isPlayer ? BULLET.PLAYER : BULLET.ENEMY;
                bullet.width = config.width;
                bullet.height = config.height;
                bullet.speed = config.speed;
                bullet.color = config.color;
                bullet.vx = Math.cos(angle) * bullet.speed;
                bullet.vy = Math.sin(angle) * bullet.speed;

                return bullet;
            }
        }

        // Create new bullet if pool not full
        if (this.pool.length < this.maxSize) {
            const bullet = new Bullet(x, y, isPlayer, angle);
            this.pool.push(bullet);
            return bullet;
        }

        // Pool full, create temporary bullet
        return new Bullet(x, y, isPlayer, angle);
    }

    getActive() {
        return this.pool.filter(b => b.active);
    }

    clear() {
        this.pool.forEach(b => b.active = false);
    }
}
