// Enemy Classes
import {
    EnemyType, ENEMY_STATS, CANVAS_WIDTH, CANVAS_HEIGHT,
    COLORS, randomRange
} from './utils.js';

// Base Enemy Class
export class Enemy {
    constructor(game, type, x, y) {
        this.game = game;
        this.type = type;
        this.x = x;
        this.y = y;
        this.active = true;

        // Get stats from config
        const stats = ENEMY_STATS[type];
        this.width = stats.width;
        this.height = stats.height;
        this.speed = stats.speed;
        this.health = stats.health;
        this.maxHealth = stats.health;
        this.points = stats.points;
        this.shootChance = stats.shootChance;

        // Movement pattern variables
        this.time = Math.random() * Math.PI * 2;
        this.amplitude = randomRange(30, 60);
        this.frequency = randomRange(0.02, 0.04);
        this.startX = x;

        // Set color based on type
        this.color = this.getColor();
    }

    getColor() {
        switch (this.type) {
            case EnemyType.SCOUT: return COLORS.ENEMY_SCOUT;
            case EnemyType.FIGHTER: return COLORS.ENEMY_FIGHTER;
            case EnemyType.TANK: return COLORS.ENEMY_TANK;
            case EnemyType.SWARM: return COLORS.ENEMY_SWARM;
            default: return COLORS.ENEMY_SCOUT;
        }
    }

    update(deltaTime) {
        this.time += deltaTime * 0.001;

        // Movement pattern based on type
        switch (this.type) {
            case EnemyType.SCOUT:
                this.moveScout();
                break;
            case EnemyType.FIGHTER:
                this.moveFighter();
                break;
            case EnemyType.TANK:
                this.moveTank();
                break;
            case EnemyType.SWARM:
                this.moveSwarm();
                break;
        }

        // Shooting
        if (Math.random() < this.shootChance) {
            this.shoot();
        }

        // Deactivate if off screen
        if (this.y > CANVAS_HEIGHT + this.height) {
            this.active = false;
        }
    }

    moveScout() {
        // Fast, straight down
        this.y += this.speed;
    }

    moveFighter() {
        // Zigzag pattern
        this.y += this.speed;
        this.x = this.startX + Math.sin(this.time * this.frequency * 100) * this.amplitude;

        // Keep in bounds
        if (this.x < this.width / 2) this.x = this.width / 2;
        if (this.x > CANVAS_WIDTH - this.width / 2) this.x = CANVAS_WIDTH - this.width / 2;
    }

    moveTank() {
        // Slow, straight down with slight drift
        this.y += this.speed;
        this.x = this.startX + Math.sin(this.time * this.frequency * 50) * 20;
    }

    moveSwarm() {
        // Fast, slight curve
        this.y += this.speed;
        this.x = this.startX + Math.sin(this.time * this.frequency * 80) * 30;
    }

    shoot() {
        // Shoot toward player
        const playerX = this.game.player.x;
        const playerY = this.game.player.y;

        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const angle = Math.atan2(dy, dx);

        this.game.createEnemyBullet(this.x, this.y + this.height / 2, angle);
        this.game.audio.play('enemyShoot');
    }

    takeDamage(amount) {
        this.health -= amount;
        this.game.audio.play('hit');
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = this.color;

        switch (this.type) {
            case EnemyType.SCOUT:
                this.renderScout(ctx);
                break;
            case EnemyType.FIGHTER:
                this.renderFighter(ctx);
                break;
            case EnemyType.TANK:
                this.renderTank(ctx);
                break;
            case EnemyType.SWARM:
                this.renderSwarm(ctx);
                break;
        }

        // Health bar for non-swarm enemies with more than 1 HP
        if (this.type !== EnemyType.SWARM && this.maxHealth > 1) {
            this.renderHealthBar(ctx);
        }

        ctx.restore();
    }

    renderScout(ctx) {
        // Triangle pointing down
        ctx.beginPath();
        ctx.moveTo(0, this.height / 2);
        ctx.lineTo(-this.width / 2, -this.height / 2);
        ctx.lineTo(this.width / 2, -this.height / 2);
        ctx.closePath();
        ctx.fill();

        // Accent lines
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, this.height / 4);
        ctx.lineTo(0, -this.height / 4);
        ctx.stroke();
    }

    renderFighter(ctx) {
        // Diamond shape with wings
        ctx.beginPath();
        ctx.moveTo(0, this.height / 2);
        ctx.lineTo(-this.width / 3, 0);
        ctx.lineTo(-this.width / 2, -this.height / 3);
        ctx.lineTo(-this.width / 4, -this.height / 2);
        ctx.lineTo(0, -this.height / 3);
        ctx.lineTo(this.width / 4, -this.height / 2);
        ctx.lineTo(this.width / 2, -this.height / 3);
        ctx.lineTo(this.width / 3, 0);
        ctx.closePath();
        ctx.fill();

        // Center glow
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    renderTank(ctx) {
        // Hexagonal heavy ship
        ctx.beginPath();
        const sides = 6;
        for (let i = 0; i < sides; i++) {
            const angle = (Math.PI * 2 / sides) * i - Math.PI / 2;
            const px = Math.cos(angle) * this.width / 2;
            const py = Math.sin(angle) * this.height / 2;
            if (i === 0) {
                ctx.moveTo(px, py);
            } else {
                ctx.lineTo(px, py);
            }
        }
        ctx.closePath();
        ctx.fill();

        // Armor plates
        ctx.strokeStyle = '#888800';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 3, 0, Math.PI * 2);
        ctx.stroke();

        // Core
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
    }

    renderSwarm(ctx) {
        // Small diamond
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(this.width / 2, 0);
        ctx.lineTo(0, this.height / 2);
        ctx.lineTo(-this.width / 2, 0);
        ctx.closePath();
        ctx.fill();
    }

    renderHealthBar(ctx) {
        const barWidth = this.width;
        const barHeight = 4;
        const y = -this.height / 2 - 10;

        // Background
        ctx.fillStyle = '#333333';
        ctx.fillRect(-barWidth / 2, y, barWidth, barHeight);

        // Health
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = healthPercent > 0.5 ? '#00ff00' : healthPercent > 0.25 ? '#ffff00' : '#ff0000';
        ctx.fillRect(-barWidth / 2, y, barWidth * healthPercent, barHeight);
    }
}

// Enemy spawner utility
export function createEnemy(game, type, x, y) {
    return new Enemy(game, type, x, y);
}

// Get random enemy type based on wave
export function getRandomEnemyType(wave) {
    const rand = Math.random();

    if (wave < 3) {
        // Early waves: mostly scouts
        if (rand < 0.7) return EnemyType.SCOUT;
        return EnemyType.SWARM;
    } else if (wave < 5) {
        // Mid waves: introduce fighters
        if (rand < 0.4) return EnemyType.SCOUT;
        if (rand < 0.7) return EnemyType.FIGHTER;
        return EnemyType.SWARM;
    } else if (wave < 8) {
        // Later waves: introduce tanks
        if (rand < 0.25) return EnemyType.SCOUT;
        if (rand < 0.5) return EnemyType.FIGHTER;
        if (rand < 0.7) return EnemyType.TANK;
        return EnemyType.SWARM;
    } else {
        // Endgame: balanced mix
        if (rand < 0.2) return EnemyType.SCOUT;
        if (rand < 0.45) return EnemyType.FIGHTER;
        if (rand < 0.65) return EnemyType.TANK;
        return EnemyType.SWARM;
    }
}
