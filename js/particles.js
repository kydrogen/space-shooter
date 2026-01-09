// Particle System
import { PARTICLE, randomRange, COLORS } from './utils.js';

class Particle {
    constructor(x, y, color, size, vx, vy, lifetime) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = size;
        this.vx = vx;
        this.vy = vy;
        this.lifetime = lifetime;
        this.maxLifetime = lifetime;
        this.active = true;
    }

    update(deltaTime) {
        this.x += this.vx;
        this.y += this.vy;

        // Slow down
        this.vx *= 0.98;
        this.vy *= 0.98;

        this.lifetime -= deltaTime;
        if (this.lifetime <= 0) {
            this.active = false;
        }
    }

    render(ctx) {
        const alpha = this.lifetime / this.maxLifetime;
        const size = this.size * alpha;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 5;
        ctx.fillStyle = this.color;

        ctx.beginPath();
        ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

export class ParticleSystem {
    constructor() {
        this.particles = [];
        this.maxParticles = 500;
    }

    createExplosion(x, y, color, count = PARTICLE.EXPLOSION_COUNT) {
        for (let i = 0; i < count; i++) {
            const angle = randomRange(0, Math.PI * 2);
            const speed = randomRange(2, 6);
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const size = randomRange(2, 5);
            const lifetime = randomRange(300, PARTICLE.LIFETIME);

            this.addParticle(x, y, color, size, vx, vy, lifetime);
        }
    }

    createTrail(x, y, color) {
        const vx = randomRange(-0.5, 0.5);
        const vy = randomRange(1, 3);
        const size = randomRange(1, 3);
        const lifetime = randomRange(100, 300);

        this.addParticle(x, y, color, size, vx, vy, lifetime);
    }

    createHitEffect(x, y) {
        for (let i = 0; i < 5; i++) {
            const angle = randomRange(0, Math.PI * 2);
            const speed = randomRange(1, 3);
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;

            this.addParticle(x, y, '#ffffff', 2, vx, vy, 200);
        }
    }

    createPowerUpEffect(x, y, color) {
        for (let i = 0; i < 12; i++) {
            const angle = (Math.PI * 2 / 12) * i;
            const speed = 3;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;

            this.addParticle(x, y, color, 3, vx, vy, 400);
        }
    }

    addParticle(x, y, color, size, vx, vy, lifetime) {
        if (this.particles.length >= this.maxParticles) {
            // Remove oldest inactive particle or skip
            const inactiveIdx = this.particles.findIndex(p => !p.active);
            if (inactiveIdx !== -1) {
                this.particles.splice(inactiveIdx, 1);
            } else {
                return; // Pool full
            }
        }

        this.particles.push(new Particle(x, y, color, size, vx, vy, lifetime));
    }

    update(deltaTime) {
        for (const particle of this.particles) {
            if (particle.active) {
                particle.update(deltaTime);
            }
        }

        // Remove inactive particles periodically
        if (Math.random() < 0.1) {
            this.particles = this.particles.filter(p => p.active);
        }
    }

    render(ctx) {
        for (const particle of this.particles) {
            if (particle.active) {
                particle.render(ctx);
            }
        }
    }

    clear() {
        this.particles = [];
    }
}

// Star field for background
export class StarField {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.stars = [];

        this.initStars();
    }

    initStars() {
        // Create layers of stars with different speeds
        const layers = [
            { count: 50, speed: 0.5, size: 1, alpha: 0.3 },
            { count: 30, speed: 1, size: 1.5, alpha: 0.5 },
            { count: 20, speed: 2, size: 2, alpha: 0.8 }
        ];

        for (const layer of layers) {
            for (let i = 0; i < layer.count; i++) {
                this.stars.push({
                    x: Math.random() * this.width,
                    y: Math.random() * this.height,
                    speed: layer.speed,
                    size: layer.size,
                    alpha: layer.alpha
                });
            }
        }
    }

    update(deltaTime) {
        for (const star of this.stars) {
            star.y += star.speed;

            // Wrap around
            if (star.y > this.height) {
                star.y = 0;
                star.x = Math.random() * this.width;
            }
        }
    }

    render(ctx) {
        ctx.save();

        for (const star of this.stars) {
            ctx.globalAlpha = star.alpha;
            ctx.fillStyle = COLORS.STAR;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}
