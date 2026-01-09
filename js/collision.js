// Collision Detection Utilities
import { rectCollision } from './utils.js';

export class CollisionManager {
    constructor(game) {
        this.game = game;
    }

    // Check all collisions in the game
    checkCollisions() {
        this.checkPlayerBulletEnemyCollisions();
        this.checkPlayerBulletBossCollisions();
        this.checkEnemyBulletPlayerCollisions();
        this.checkPlayerEnemyCollisions();
        this.checkPlayerBossCollisions();
        this.checkPlayerPowerUpCollisions();
    }

    // Player bullets hitting enemies
    checkPlayerBulletEnemyCollisions() {
        const bullets = this.game.playerBullets;
        const enemies = this.game.enemies;

        for (let i = bullets.length - 1; i >= 0; i--) {
            const bullet = bullets[i];

            for (let j = enemies.length - 1; j >= 0; j--) {
                const enemy = enemies[j];

                if (this.checkBulletEntityCollision(bullet, enemy)) {
                    // Bullet hit enemy
                    bullet.active = false;
                    enemy.takeDamage(1);

                    // Create hit particles
                    this.game.particles.createHitEffect(bullet.x, bullet.y);

                    if (enemy.health <= 0) {
                        this.game.handleEnemyDeath(enemy);
                    }

                    break;
                }
            }
        }
    }

    // Player bullets hitting boss
    checkPlayerBulletBossCollisions() {
        if (!this.game.boss || !this.game.boss.active) return;

        const bullets = this.game.playerBullets;
        const boss = this.game.boss;

        for (let i = bullets.length - 1; i >= 0; i--) {
            const bullet = bullets[i];

            if (this.checkBulletEntityCollision(bullet, boss)) {
                bullet.active = false;
                boss.takeDamage(1);

                this.game.particles.createHitEffect(bullet.x, bullet.y);
                this.game.audio.play('hit');

                if (boss.health <= 0) {
                    this.game.handleBossDeath(boss);
                }
            }
        }
    }

    // Enemy bullets hitting player
    checkEnemyBulletPlayerCollisions() {
        const bullets = this.game.enemyBullets;
        const player = this.game.player;

        if (player.invincible) return;

        for (let i = bullets.length - 1; i >= 0; i--) {
            const bullet = bullets[i];

            if (this.checkBulletEntityCollision(bullet, player)) {
                bullet.active = false;
                this.game.handlePlayerHit();
                break;
            }
        }
    }

    // Player colliding with enemies
    checkPlayerEnemyCollisions() {
        const player = this.game.player;
        const enemies = this.game.enemies;

        if (player.invincible) return;

        for (const enemy of enemies) {
            if (this.checkEntityCollision(player, enemy)) {
                enemy.health = 0;
                this.game.handleEnemyDeath(enemy);
                this.game.handlePlayerHit();
                break;
            }
        }
    }

    // Player colliding with boss
    checkPlayerBossCollisions() {
        if (!this.game.boss || !this.game.boss.active) return;

        const player = this.game.player;
        const boss = this.game.boss;

        if (player.invincible) return;

        if (this.checkEntityCollision(player, boss)) {
            this.game.handlePlayerHit();
        }
    }

    // Player collecting power-ups
    checkPlayerPowerUpCollisions() {
        const player = this.game.player;
        const powerUps = this.game.powerUps;

        for (let i = powerUps.length - 1; i >= 0; i--) {
            const powerUp = powerUps[i];

            if (this.checkEntityCollision(player, powerUp)) {
                this.game.handlePowerUpCollect(powerUp);
                powerUp.active = false;
            }
        }
    }

    // Check collision between bullet and entity
    checkBulletEntityCollision(bullet, entity) {
        const bulletRect = {
            x: bullet.x - bullet.width / 2,
            y: bullet.y - bullet.height / 2,
            width: bullet.width,
            height: bullet.height
        };

        const entityRect = {
            x: entity.x - entity.width / 2,
            y: entity.y - entity.height / 2,
            width: entity.width,
            height: entity.height
        };

        return rectCollision(bulletRect, entityRect);
    }

    // Check collision between two entities
    checkEntityCollision(entity1, entity2) {
        const rect1 = {
            x: entity1.x - entity1.width / 2,
            y: entity1.y - entity1.height / 2,
            width: entity1.width,
            height: entity1.height
        };

        const rect2 = {
            x: entity2.x - entity2.width / 2,
            y: entity2.y - entity2.height / 2,
            width: entity2.width,
            height: entity2.height
        };

        return rectCollision(rect1, rect2);
    }
}
