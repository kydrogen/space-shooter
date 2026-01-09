// Player Ship Class
import {
    PLAYER, CANVAS_WIDTH, CANVAS_HEIGHT,
    COLORS, WEAPON_LEVELS, clamp
} from './utils.js';

export class Player {
    constructor(game) {
        this.game = game;
        this.reset();
    }

    reset() {
        this.x = CANVAS_WIDTH / 2;
        this.y = CANVAS_HEIGHT - 80;
        this.width = PLAYER.WIDTH;
        this.height = PLAYER.HEIGHT;
        this.speed = PLAYER.SPEED;
        this.baseSpeed = PLAYER.SPEED;

        this.health = PLAYER.MAX_HEALTH;
        this.maxHealth = PLAYER.MAX_HEALTH;
        this.weaponLevel = 1;
        this.maxWeaponLevel = 4;

        this.invincible = false;
        this.invincibleTimer = 0;
        this.invincibleDuration = PLAYER.INVINCIBILITY_DURATION;

        this.shootCooldown = 0;
        this.hasShield = false;
        this.speedBoostTimer = 0;

        this.flickerTimer = 0;
        this.visible = true;
    }

    update(deltaTime, input) {
        // Handle movement
        if (input.isUsingMouse()) {
            this.moveTowardsMouse(input.getMousePosition());
        } else {
            this.moveWithKeyboard(input.getKeyboardDirection());
        }

        // Keep player in bounds
        this.x = clamp(this.x, this.width / 2, CANVAS_WIDTH - this.width / 2);
        this.y = clamp(this.y, this.height / 2, CANVAS_HEIGHT - this.height / 2);

        // Handle shooting
        if (this.shootCooldown > 0) {
            this.shootCooldown -= deltaTime;
        }

        if (input.isShooting() && this.shootCooldown <= 0) {
            this.shoot();
        }

        // Update invincibility
        if (this.invincible) {
            this.invincibleTimer -= deltaTime;

            // Flicker effect
            this.flickerTimer += deltaTime;
            if (this.flickerTimer >= 100) {
                this.flickerTimer = 0;
                this.visible = !this.visible;
            }

            if (this.invincibleTimer <= 0) {
                this.invincible = false;
                this.visible = true;
            }
        }

        // Update speed boost
        if (this.speedBoostTimer > 0) {
            this.speedBoostTimer -= deltaTime;
            this.speed = this.baseSpeed * 1.5;

            if (this.speedBoostTimer <= 0) {
                this.speed = this.baseSpeed;
            }
        }

        // Create engine trail particles
        if (Math.random() < 0.3) {
            this.game.particles.createTrail(
                this.x + (Math.random() - 0.5) * 10,
                this.y + this.height / 2,
                COLORS.PLAYER
            );
        }
    }

    moveWithKeyboard(direction) {
        this.x += direction.dx * this.speed;
        this.y += direction.dy * this.speed;
    }

    moveTowardsMouse(mousePos) {
        const dx = mousePos.x - this.x;
        const dy = mousePos.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > this.speed) {
            this.x += (dx / dist) * this.speed;
            this.y += (dy / dist) * this.speed;
        } else {
            this.x = mousePos.x;
            this.y = mousePos.y;
        }
    }

    shoot() {
        const weaponConfig = WEAPON_LEVELS[this.weaponLevel];
        this.shootCooldown = weaponConfig.cooldown;

        const bullets = [];
        const bulletCount = weaponConfig.bullets;
        const spreadAngle = (weaponConfig.spread * Math.PI) / 180;

        if (bulletCount === 1) {
            // Single shot straight up
            bullets.push(this.game.createPlayerBullet(
                this.x,
                this.y - this.height / 2,
                -Math.PI / 2
            ));
        } else if (bulletCount === 2) {
            // Double shot
            bullets.push(this.game.createPlayerBullet(
                this.x - 8,
                this.y - this.height / 2,
                -Math.PI / 2
            ));
            bullets.push(this.game.createPlayerBullet(
                this.x + 8,
                this.y - this.height / 2,
                -Math.PI / 2
            ));
        } else {
            // Spread shot (3 or more)
            const startAngle = -Math.PI / 2 - spreadAngle;
            const angleStep = (spreadAngle * 2) / (bulletCount - 1);

            for (let i = 0; i < bulletCount; i++) {
                bullets.push(this.game.createPlayerBullet(
                    this.x,
                    this.y - this.height / 2,
                    startAngle + angleStep * i
                ));
            }
        }

        this.game.audio.play('shoot');
    }

    takeDamage() {
        if (this.invincible) return false;

        // Shield absorbs hit
        if (this.hasShield) {
            this.hasShield = false;
            this.game.audio.play('shieldBreak');
            return false;
        }

        this.health--;
        this.invincible = true;
        this.invincibleTimer = this.invincibleDuration;
        this.flickerTimer = 0;

        this.game.audio.play('playerHit');
        this.game.particles.createExplosion(this.x, this.y, COLORS.PLAYER, 8);

        return this.health <= 0;
    }

    upgradeWeapon() {
        if (this.weaponLevel < this.maxWeaponLevel) {
            this.weaponLevel++;
        }
    }

    addShield() {
        this.hasShield = true;
    }

    addSpeedBoost(duration) {
        this.speedBoostTimer = duration;
    }

    heal() {
        if (this.health < this.maxHealth) {
            this.health++;
        }
    }

    render(ctx) {
        if (!this.visible) return;

        ctx.save();
        ctx.translate(this.x, this.y);

        // Glow effect
        ctx.shadowColor = COLORS.PLAYER_GLOW;
        ctx.shadowBlur = 15;

        // Main ship body - geometric triangle shape
        ctx.fillStyle = COLORS.PLAYER;
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);           // Top point
        ctx.lineTo(-this.width / 2, this.height / 2);  // Bottom left
        ctx.lineTo(-this.width / 4, this.height / 4);  // Inner left
        ctx.lineTo(0, this.height / 3);               // Inner bottom
        ctx.lineTo(this.width / 4, this.height / 4);   // Inner right
        ctx.lineTo(this.width / 2, this.height / 2);   // Bottom right
        ctx.closePath();
        ctx.fill();

        // Cockpit
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, -5, 6, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Wings accent
        ctx.strokeStyle = '#00aaaa';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-this.width / 3, this.height / 4);
        ctx.lineTo(-this.width / 2 + 5, this.height / 2 - 5);
        ctx.moveTo(this.width / 3, this.height / 4);
        ctx.lineTo(this.width / 2 - 5, this.height / 2 - 5);
        ctx.stroke();

        // Engine glow
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff6600';
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.ellipse(0, this.height / 3 + 5, 8, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Shield effect
        if (this.hasShield) {
            ctx.shadowColor = COLORS.POWERUP_SHIELD;
            ctx.shadowBlur = 20;
            ctx.strokeStyle = COLORS.POWERUP_SHIELD;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, this.width / 2 + 10, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Speed boost effect
        if (this.speedBoostTimer > 0) {
            ctx.shadowColor = COLORS.POWERUP_SPEED;
            ctx.shadowBlur = 15;
            ctx.fillStyle = COLORS.POWERUP_SPEED;
            ctx.globalAlpha = 0.3;
            ctx.beginPath();
            ctx.moveTo(0, this.height / 2);
            ctx.lineTo(-10, this.height / 2 + 20);
            ctx.lineTo(10, this.height / 2 + 20);
            ctx.closePath();
            ctx.fill();
        }

        ctx.restore();
    }
}
