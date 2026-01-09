// Power-up Class
import {
    PowerUpType, POWERUP, CANVAS_HEIGHT, COLORS
} from './utils.js';

export class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.active = true;

        this.width = POWERUP.SIZE;
        this.height = POWERUP.SIZE;
        this.speed = POWERUP.SPEED;

        // Visual effects
        this.rotation = 0;
        this.pulseTime = 0;

        // Set color based on type
        this.color = this.getColor();
    }

    getColor() {
        switch (this.type) {
            case PowerUpType.WEAPON: return COLORS.POWERUP_WEAPON;
            case PowerUpType.SHIELD: return COLORS.POWERUP_SHIELD;
            case PowerUpType.SPEED: return COLORS.POWERUP_SPEED;
            case PowerUpType.HEALTH: return COLORS.POWERUP_HEALTH;
            default: return COLORS.POWERUP_WEAPON;
        }
    }

    update(deltaTime) {
        // Move down
        this.y += this.speed;

        // Rotate
        this.rotation += deltaTime * 0.003;

        // Pulse
        this.pulseTime += deltaTime * 0.005;

        // Deactivate if off screen
        if (this.y > CANVAS_HEIGHT + this.height) {
            this.active = false;
        }
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        const pulse = Math.sin(this.pulseTime) * 0.2 + 1;
        const size = this.width * pulse;

        // Glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;

        // Outer shape
        ctx.fillStyle = this.color;
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        this.drawShape(ctx, size * 1.3);
        ctx.fill();

        // Main shape
        ctx.globalAlpha = 1;
        ctx.beginPath();
        this.drawShape(ctx, size);
        ctx.fill();

        // Icon
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        this.drawIcon(ctx, size * 0.4);

        ctx.restore();
    }

    drawShape(ctx, size) {
        // Diamond shape
        ctx.moveTo(0, -size / 2);
        ctx.lineTo(size / 2, 0);
        ctx.lineTo(0, size / 2);
        ctx.lineTo(-size / 2, 0);
        ctx.closePath();
    }

    drawIcon(ctx, size) {
        ctx.save();
        ctx.rotate(-this.rotation); // Counter-rotate so icon stays upright

        switch (this.type) {
            case PowerUpType.WEAPON:
                // Arrow up (weapon upgrade)
                ctx.beginPath();
                ctx.moveTo(0, -size);
                ctx.lineTo(-size * 0.7, size * 0.3);
                ctx.lineTo(-size * 0.2, size * 0.3);
                ctx.lineTo(-size * 0.2, size);
                ctx.lineTo(size * 0.2, size);
                ctx.lineTo(size * 0.2, size * 0.3);
                ctx.lineTo(size * 0.7, size * 0.3);
                ctx.closePath();
                ctx.fill();
                break;

            case PowerUpType.SHIELD:
                // Shield icon
                ctx.beginPath();
                ctx.moveTo(0, -size);
                ctx.quadraticCurveTo(size, -size * 0.5, size, 0);
                ctx.quadraticCurveTo(size, size, 0, size * 1.2);
                ctx.quadraticCurveTo(-size, size, -size, 0);
                ctx.quadraticCurveTo(-size, -size * 0.5, 0, -size);
                ctx.closePath();
                ctx.stroke();
                break;

            case PowerUpType.SPEED:
                // Lightning bolt
                ctx.beginPath();
                ctx.moveTo(size * 0.3, -size);
                ctx.lineTo(-size * 0.5, size * 0.1);
                ctx.lineTo(0, size * 0.1);
                ctx.lineTo(-size * 0.3, size);
                ctx.lineTo(size * 0.5, -size * 0.1);
                ctx.lineTo(0, -size * 0.1);
                ctx.closePath();
                ctx.fill();
                break;

            case PowerUpType.HEALTH:
                // Plus/cross
                ctx.fillRect(-size * 0.2, -size * 0.8, size * 0.4, size * 1.6);
                ctx.fillRect(-size * 0.8, -size * 0.2, size * 1.6, size * 0.4);
                break;
        }

        ctx.restore();
    }

    apply(player) {
        switch (this.type) {
            case PowerUpType.WEAPON:
                player.upgradeWeapon();
                break;
            case PowerUpType.SHIELD:
                player.addShield();
                break;
            case PowerUpType.SPEED:
                player.addSpeedBoost(POWERUP.DURATION.SPEED);
                break;
            case PowerUpType.HEALTH:
                player.heal();
                break;
        }
    }
}

// Get random power-up type
export function getRandomPowerUpType() {
    const types = Object.values(PowerUpType);
    const rand = Math.random();

    // Weighted distribution
    if (rand < 0.35) return PowerUpType.WEAPON;
    if (rand < 0.55) return PowerUpType.SHIELD;
    if (rand < 0.75) return PowerUpType.SPEED;
    return PowerUpType.HEALTH;
}

// Check if power-up should drop
export function shouldDropPowerUp() {
    return Math.random() < POWERUP.DROP_CHANCE;
}
