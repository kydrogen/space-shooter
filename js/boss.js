// Boss Enemy Class
import {
    BOSS, CANVAS_WIDTH, CANVAS_HEIGHT, COLORS, randomRange
} from './utils.js';

export class Boss {
    constructor(game, wave) {
        this.game = game;
        this.wave = wave;
        this.active = true;

        // Position
        this.x = CANVAS_WIDTH / 2;
        this.y = -BOSS.HEIGHT;
        this.targetY = 100;

        // Stats
        this.width = BOSS.WIDTH;
        this.height = BOSS.HEIGHT;
        this.speed = BOSS.SPEED;
        this.health = BOSS.BASE_HEALTH + (Math.floor(wave / 5) - 1) * BOSS.HEALTH_PER_WAVE;
        this.maxHealth = this.health;
        this.points = BOSS.POINTS * Math.floor(wave / 5);

        // Attack patterns
        this.phase = 0;
        this.phaseTimer = 0;
        this.phaseDuration = 3000;
        this.shootCooldown = 0;

        // Movement
        this.entering = true;
        this.moveDirection = 1;
        this.time = 0;

        // Visual effects
        this.damageFlash = 0;
        this.pulseTime = 0;
    }

    update(deltaTime) {
        this.time += deltaTime * 0.001;
        this.pulseTime += deltaTime * 0.003;

        // Entry animation
        if (this.entering) {
            this.y += 2;
            if (this.y >= this.targetY) {
                this.y = this.targetY;
                this.entering = false;
            }
            return;
        }

        // Phase management
        this.phaseTimer += deltaTime;
        if (this.phaseTimer >= this.phaseDuration) {
            this.phaseTimer = 0;
            this.phase = (this.phase + 1) % 3;
        }

        // Movement based on phase
        this.updateMovement(deltaTime);

        // Attack based on phase
        this.updateAttack(deltaTime);

        // Update damage flash
        if (this.damageFlash > 0) {
            this.damageFlash -= deltaTime;
        }
    }

    updateMovement(deltaTime) {
        switch (this.phase) {
            case 0:
                // Side to side movement
                this.x += this.moveDirection * this.speed * 2;
                if (this.x > CANVAS_WIDTH - this.width / 2) {
                    this.moveDirection = -1;
                } else if (this.x < this.width / 2) {
                    this.moveDirection = 1;
                }
                break;
            case 1:
                // Circular pattern
                this.x = CANVAS_WIDTH / 2 + Math.cos(this.time * 2) * 200;
                this.y = this.targetY + Math.sin(this.time * 2) * 50;
                break;
            case 2:
                // Track player slowly
                const dx = this.game.player.x - this.x;
                this.x += Math.sign(dx) * this.speed;
                break;
        }

        // Keep in bounds
        this.x = Math.max(this.width / 2, Math.min(CANVAS_WIDTH - this.width / 2, this.x));
    }

    updateAttack(deltaTime) {
        this.shootCooldown -= deltaTime;
        if (this.shootCooldown > 0) return;

        switch (this.phase) {
            case 0:
                // Spread shot
                this.spreadShot();
                this.shootCooldown = 1000;
                break;
            case 1:
                // Circular burst
                this.circularBurst();
                this.shootCooldown = 2000;
                break;
            case 2:
                // Aimed triple shot
                this.aimedShot();
                this.shootCooldown = 600;
                break;
        }
    }

    spreadShot() {
        const bullets = 5;
        const spreadAngle = Math.PI / 4;
        const startAngle = Math.PI / 2 - spreadAngle / 2;

        for (let i = 0; i < bullets; i++) {
            const angle = startAngle + (spreadAngle / (bullets - 1)) * i;
            this.game.createEnemyBullet(this.x, this.y + this.height / 2, angle);
        }
        this.game.audio.play('bossShoot');
    }

    circularBurst() {
        const bullets = 12;
        for (let i = 0; i < bullets; i++) {
            const angle = (Math.PI * 2 / bullets) * i;
            this.game.createEnemyBullet(this.x, this.y, angle);
        }
        this.game.audio.play('bossShoot');
    }

    aimedShot() {
        const playerX = this.game.player.x;
        const playerY = this.game.player.y;

        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const baseAngle = Math.atan2(dy, dx);

        // Triple shot aimed at player
        for (let i = -1; i <= 1; i++) {
            const angle = baseAngle + i * 0.2;
            this.game.createEnemyBullet(this.x, this.y + this.height / 2, angle);
        }
        this.game.audio.play('bossShoot');
    }

    takeDamage(amount) {
        this.health -= amount;
        this.damageFlash = 100;
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Damage flash effect
        const flashColor = this.damageFlash > 0 ? '#ffffff' : COLORS.BOSS;

        // Glow effect
        ctx.shadowColor = COLORS.BOSS;
        ctx.shadowBlur = 20 + Math.sin(this.pulseTime) * 5;

        // Main body - large geometric shape
        ctx.fillStyle = flashColor;

        // Central body
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(-this.width / 3, -this.height / 4);
        ctx.lineTo(-this.width / 2, 0);
        ctx.lineTo(-this.width / 3, this.height / 3);
        ctx.lineTo(0, this.height / 2);
        ctx.lineTo(this.width / 3, this.height / 3);
        ctx.lineTo(this.width / 2, 0);
        ctx.lineTo(this.width / 3, -this.height / 4);
        ctx.closePath();
        ctx.fill();

        // Wing extensions
        ctx.beginPath();
        ctx.moveTo(-this.width / 3, 0);
        ctx.lineTo(-this.width / 2 - 20, -this.height / 4);
        ctx.lineTo(-this.width / 2 - 30, this.height / 4);
        ctx.lineTo(-this.width / 3, this.height / 4);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(this.width / 3, 0);
        ctx.lineTo(this.width / 2 + 20, -this.height / 4);
        ctx.lineTo(this.width / 2 + 30, this.height / 4);
        ctx.lineTo(this.width / 3, this.height / 4);
        ctx.closePath();
        ctx.fill();

        // Core eye
        ctx.fillStyle = '#ffff00';
        ctx.shadowColor = '#ffff00';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(0, 0, 15 + Math.sin(this.pulseTime * 2) * 3, 0, Math.PI * 2);
        ctx.fill();

        // Inner eye
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();

        // Accent lines
        ctx.strokeStyle = '#aa0000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-this.width / 4, -this.height / 3);
        ctx.lineTo(-this.width / 4, this.height / 3);
        ctx.moveTo(this.width / 4, -this.height / 3);
        ctx.lineTo(this.width / 4, this.height / 3);
        ctx.stroke();

        ctx.restore();

        // Health bar
        this.renderHealthBar(ctx);
    }

    renderHealthBar(ctx) {
        const barWidth = 200;
        const barHeight = 15;
        const x = CANVAS_WIDTH / 2 - barWidth / 2;
        const y = 20;

        // Background
        ctx.fillStyle = '#333333';
        ctx.fillRect(x, y, barWidth, barHeight);

        // Health
        const healthPercent = this.health / this.maxHealth;
        const gradient = ctx.createLinearGradient(x, y, x + barWidth, y);
        gradient.addColorStop(0, '#ff0000');
        gradient.addColorStop(0.5, '#ff6600');
        gradient.addColorStop(1, '#ffff00');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth * healthPercent, barHeight);

        // Border
        ctx.strokeStyle = COLORS.BOSS;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, barWidth, barHeight);

        // Boss label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText('BOSS', CANVAS_WIDTH / 2, y - 5);
    }
}
