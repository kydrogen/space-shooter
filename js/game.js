// Game Engine - Main game loop and state management
import {
    CANVAS_WIDTH, CANVAS_HEIGHT, COLORS, GameState,
    WAVE, POWERUP, randomInt
} from './utils.js';
import { InputManager } from './input.js';
import { Player } from './player.js';
import { Enemy, createEnemy, getRandomEnemyType } from './enemy.js';
import { Boss } from './boss.js';
import { Bullet, BulletPool } from './bullet.js';
import { PowerUp, getRandomPowerUpType, shouldDropPowerUp } from './powerup.js';
import { ParticleSystem, StarField } from './particles.js';
import { AudioManager } from './audio.js';
import { UIManager } from './ui.js';
import { CollisionManager } from './collision.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        // Set canvas size
        canvas.width = CANVAS_WIDTH;
        canvas.height = CANVAS_HEIGHT;

        // Initialize systems
        this.input = new InputManager(canvas);
        this.audio = new AudioManager();
        this.particles = new ParticleSystem();
        this.starField = new StarField(CANVAS_WIDTH, CANVAS_HEIGHT);
        this.ui = new UIManager(this);
        this.collision = new CollisionManager(this);

        // Bullet pools
        this.playerBulletPool = new BulletPool(200);
        this.enemyBulletPool = new BulletPool(100);

        // Game state
        this.state = GameState.MENU;
        this.score = 0;
        this.highScore = this.loadHighScore();
        this.wave = 1;

        // Entities
        this.player = new Player(this);
        this.enemies = [];
        this.playerBullets = [];
        this.enemyBullets = [];
        this.powerUps = [];
        this.boss = null;

        // Wave management
        this.enemiesRemaining = 0;
        this.enemiesSpawned = 0;
        this.enemiesToSpawn = 0;
        this.spawnTimer = 0;
        this.waveComplete = false;
        this.waveTransition = false;
        this.waveTransitionTimer = 0;
        this.isBossWave = false;

        // Timing
        this.lastTime = 0;
        this.deltaTime = 0;

        // Start game loop
        this.gameLoop = this.gameLoop.bind(this);
        requestAnimationFrame(this.gameLoop);
    }

    gameLoop(currentTime) {
        // Calculate delta time
        this.deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // Cap delta time to prevent huge jumps
        if (this.deltaTime > 100) this.deltaTime = 16.67;

        // Update and render
        this.update(this.deltaTime);
        this.render();

        // Reset input state
        this.input.resetClickState();

        // Continue loop
        requestAnimationFrame(this.gameLoop);
    }

    update(deltaTime) {
        // Always update background
        this.starField.update(deltaTime);

        switch (this.state) {
            case GameState.MENU:
                this.updateMenu(deltaTime);
                break;
            case GameState.PLAYING:
                this.updatePlaying(deltaTime);
                break;
            case GameState.PAUSED:
                this.updatePaused(deltaTime);
                break;
            case GameState.GAME_OVER:
                this.updateGameOver(deltaTime);
                break;
        }

        // Update UI
        this.ui.update(deltaTime);
    }

    updateMenu(deltaTime) {
        if (this.input.isActionPressed()) {
            this.startGame();
        }
    }

    updatePlaying(deltaTime) {
        // Check for pause
        if (this.input.isPausePressed()) {
            this.state = GameState.PAUSED;
            return;
        }

        // Update player
        this.player.update(deltaTime, this.input);

        // Update bullets
        this.updateBullets(deltaTime);

        // Update enemies
        this.updateEnemies(deltaTime);

        // Update boss
        if (this.boss && this.boss.active) {
            this.boss.update(deltaTime);
        }

        // Update power-ups
        this.updatePowerUps(deltaTime);

        // Update particles
        this.particles.update(deltaTime);

        // Check collisions
        this.collision.checkCollisions();

        // Clean up inactive entities
        this.cleanup();

        // Handle wave progression
        this.updateWave(deltaTime);
    }

    updatePaused(deltaTime) {
        if (this.input.isPausePressed()) {
            this.state = GameState.PLAYING;
        }
    }

    updateGameOver(deltaTime) {
        this.particles.update(deltaTime);

        if (this.input.isActionPressed()) {
            this.resetGame();
            this.startGame();
        }
    }

    updateBullets(deltaTime) {
        // Update player bullets
        for (const bullet of this.playerBullets) {
            if (bullet.active) {
                bullet.update();
            }
        }

        // Update enemy bullets
        for (const bullet of this.enemyBullets) {
            if (bullet.active) {
                bullet.update();
            }
        }
    }

    updateEnemies(deltaTime) {
        for (const enemy of this.enemies) {
            if (enemy.active) {
                enemy.update(deltaTime);
            }
        }
    }

    updatePowerUps(deltaTime) {
        for (const powerUp of this.powerUps) {
            if (powerUp.active) {
                powerUp.update(deltaTime);
            }
        }
    }

    updateWave(deltaTime) {
        // Wave transition
        if (this.waveTransition) {
            this.waveTransitionTimer -= deltaTime;
            if (this.waveTransitionTimer <= 0) {
                this.waveTransition = false;
                this.startWave();
            }
            return;
        }

        // Check if boss wave
        if (this.isBossWave) {
            // Boss wave complete when boss is defeated
            if (!this.boss || !this.boss.active) {
                this.waveComplete = true;
            }
        } else {
            // Spawn enemies
            if (this.enemiesSpawned < this.enemiesToSpawn) {
                this.spawnTimer -= deltaTime;
                if (this.spawnTimer <= 0) {
                    this.spawnEnemy();
                    this.spawnTimer = WAVE.SPAWN_DELAY;
                }
            }

            // Check if wave complete
            if (this.enemiesSpawned >= this.enemiesToSpawn && this.enemies.length === 0) {
                this.waveComplete = true;
            }
        }

        // Transition to next wave
        if (this.waveComplete) {
            this.wave++;
            this.waveComplete = false;
            this.waveTransition = true;
            this.waveTransitionTimer = 2000;

            // Check if next wave is boss wave
            this.isBossWave = this.wave % WAVE.BOSS_INTERVAL === 0;

            if (this.isBossWave) {
                this.audio.play('bossWarning');
            }
        }
    }

    startGame() {
        this.audio.init();
        this.state = GameState.PLAYING;
        this.startWave();
    }

    startWave() {
        if (this.isBossWave) {
            // Spawn boss
            this.boss = new Boss(this, this.wave);
            this.enemiesToSpawn = 0;
        } else {
            // Calculate enemies for this wave
            this.enemiesToSpawn = WAVE.ENEMIES_BASE + (this.wave - 1) * WAVE.ENEMIES_INCREMENT;
            this.enemiesSpawned = 0;
            this.spawnTimer = 500; // Initial delay
        }
    }

    spawnEnemy() {
        const type = getRandomEnemyType(this.wave);
        const x = randomInt(50, CANVAS_WIDTH - 50);
        const y = -50;

        // Swarm enemies spawn in groups
        if (type === 'swarm') {
            for (let i = 0; i < 3; i++) {
                const offsetX = (i - 1) * 30;
                const enemy = createEnemy(this, type, x + offsetX, y - i * 20);
                this.enemies.push(enemy);
            }
            this.enemiesSpawned += 3;
        } else {
            const enemy = createEnemy(this, type, x, y);
            this.enemies.push(enemy);
            this.enemiesSpawned++;
        }
    }

    createPlayerBullet(x, y, angle) {
        const bullet = this.playerBulletPool.get(x, y, true, angle);
        this.playerBullets.push(bullet);
        return bullet;
    }

    createEnemyBullet(x, y, angle) {
        const bullet = this.enemyBulletPool.get(x, y, false, angle);
        this.enemyBullets.push(bullet);
        return bullet;
    }

    handlePlayerHit() {
        const isDead = this.player.takeDamage();

        if (isDead) {
            this.gameOver();
        }
    }

    handleEnemyDeath(enemy) {
        // Add score
        this.score += enemy.points;

        // Create explosion
        this.particles.createExplosion(enemy.x, enemy.y, enemy.color);
        this.audio.play('explosion');

        // Maybe drop power-up
        if (shouldDropPowerUp()) {
            this.spawnPowerUp(enemy.x, enemy.y);
        }

        // Remove enemy
        enemy.active = false;
    }

    handleBossDeath(boss) {
        // Add score
        this.score += boss.points;

        // Big explosion
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                const offsetX = (Math.random() - 0.5) * boss.width;
                const offsetY = (Math.random() - 0.5) * boss.height;
                this.particles.createExplosion(
                    boss.x + offsetX,
                    boss.y + offsetY,
                    COLORS.BOSS,
                    20
                );
                this.audio.play('explosion');
            }, i * 200);
        }

        // Drop multiple power-ups
        for (let i = 0; i < 3; i++) {
            const offsetX = (i - 1) * 40;
            this.spawnPowerUp(boss.x + offsetX, boss.y);
        }

        boss.active = false;
        this.boss = null;
    }

    handlePowerUpCollect(powerUp) {
        powerUp.apply(this.player);
        this.particles.createPowerUpEffect(powerUp.x, powerUp.y, powerUp.color);
        this.audio.play('powerUp');
    }

    spawnPowerUp(x, y) {
        const type = getRandomPowerUpType();
        const powerUp = new PowerUp(x, y, type);
        this.powerUps.push(powerUp);
    }

    cleanup() {
        // Remove inactive entities
        this.playerBullets = this.playerBullets.filter(b => b.active);
        this.enemyBullets = this.enemyBullets.filter(b => b.active);
        this.enemies = this.enemies.filter(e => e.active);
        this.powerUps = this.powerUps.filter(p => p.active);
    }

    gameOver() {
        this.state = GameState.GAME_OVER;
        this.audio.play('gameOver');

        // Update high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
        }

        // Create player explosion
        this.particles.createExplosion(this.player.x, this.player.y, COLORS.PLAYER, 30);
    }

    resetGame() {
        // Reset game state
        this.score = 0;
        this.wave = 1;
        this.isBossWave = false;
        this.waveComplete = false;
        this.waveTransition = false;

        // Reset player
        this.player.reset();

        // Clear entities
        this.enemies = [];
        this.playerBullets = [];
        this.enemyBullets = [];
        this.powerUps = [];
        this.boss = null;
        this.playerBulletPool.clear();
        this.enemyBulletPool.clear();
        this.particles.clear();
    }

    render() {
        // Clear canvas
        this.ctx.fillStyle = COLORS.BACKGROUND;
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Render star field
        this.starField.render(this.ctx);

        // Render game entities based on state
        if (this.state !== GameState.MENU) {
            // Render power-ups
            for (const powerUp of this.powerUps) {
                if (powerUp.active) {
                    powerUp.render(this.ctx);
                }
            }

            // Render bullets
            for (const bullet of this.playerBullets) {
                if (bullet.active) {
                    bullet.render(this.ctx);
                }
            }
            for (const bullet of this.enemyBullets) {
                if (bullet.active) {
                    bullet.render(this.ctx);
                }
            }

            // Render enemies
            for (const enemy of this.enemies) {
                if (enemy.active) {
                    enemy.render(this.ctx);
                }
            }

            // Render boss
            if (this.boss && this.boss.active) {
                this.boss.render(this.ctx);
            }

            // Render player
            if (this.state !== GameState.GAME_OVER) {
                this.player.render(this.ctx);
            }

            // Render particles
            this.particles.render(this.ctx);

            // Wave announcement
            if (this.waveTransition) {
                this.ui.renderWaveAnnouncement(this.ctx, this.wave, this.isBossWave);
            }
        }

        // Render UI
        this.ui.render(this.ctx);
    }

    loadHighScore() {
        try {
            const saved = localStorage.getItem('spaceShooterHighScore');
            return saved ? parseInt(saved, 10) : 0;
        } catch (e) {
            return 0;
        }
    }

    saveHighScore() {
        try {
            localStorage.setItem('spaceShooterHighScore', this.highScore.toString());
        } catch (e) {
            // Storage not available
        }
    }
}
