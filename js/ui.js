// UI Manager - HUD, Menus, Game Over screen
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS, GameState } from './utils.js';

export class UIManager {
    constructor(game) {
        this.game = game;
        this.blinkTimer = 0;
        this.showText = true;
    }

    update(deltaTime) {
        // Blinking text effect
        this.blinkTimer += deltaTime;
        if (this.blinkTimer >= 500) {
            this.blinkTimer = 0;
            this.showText = !this.showText;
        }
    }

    render(ctx) {
        switch (this.game.state) {
            case GameState.MENU:
                this.renderMenu(ctx);
                break;
            case GameState.PLAYING:
                this.renderHUD(ctx);
                break;
            case GameState.PAUSED:
                this.renderHUD(ctx);
                this.renderPauseOverlay(ctx);
                break;
            case GameState.GAME_OVER:
                this.renderHUD(ctx);
                this.renderGameOver(ctx);
                break;
        }
    }

    renderMenu(ctx) {
        // Darken background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        ctx.save();
        ctx.textAlign = 'center';

        // Title with glow
        ctx.shadowColor = COLORS.UI_ACCENT;
        ctx.shadowBlur = 20;
        ctx.fillStyle = COLORS.UI_ACCENT;
        ctx.font = 'bold 60px Courier New';
        ctx.fillText('SPACE SHOOTER', CANVAS_WIDTH / 2, 180);

        // Subtitle
        ctx.shadowBlur = 10;
        ctx.font = '20px Courier New';
        ctx.fillStyle = COLORS.UI_TEXT;
        ctx.fillText('A Classic Arcade Experience', CANVAS_WIDTH / 2, 220);

        // Instructions
        ctx.shadowBlur = 0;
        ctx.font = '16px Courier New';
        ctx.fillStyle = '#888888';

        const instructions = [
            'CONTROLS:',
            '',
            'WASD / Arrow Keys - Move',
            'Mouse - Move toward cursor',
            'Space / Click - Shoot',
            'P / Escape - Pause',
            '',
            'Collect power-ups to upgrade!',
            'Boss appears every 5 waves'
        ];

        instructions.forEach((line, i) => {
            ctx.fillText(line, CANVAS_WIDTH / 2, 300 + i * 25);
        });

        // Start prompt
        if (this.showText) {
            ctx.shadowColor = COLORS.UI_ACCENT;
            ctx.shadowBlur = 15;
            ctx.fillStyle = COLORS.UI_ACCENT;
            ctx.font = 'bold 24px Courier New';
            ctx.fillText('PRESS SPACE TO START', CANVAS_WIDTH / 2, 550);
        }

        ctx.restore();
    }

    renderHUD(ctx) {
        ctx.save();

        const player = this.game.player;
        const padding = 15;

        // Left side - Score
        ctx.textAlign = 'left';
        ctx.font = 'bold 20px Courier New';
        ctx.fillStyle = COLORS.UI_TEXT;
        ctx.shadowColor = COLORS.UI_ACCENT;
        ctx.shadowBlur = 5;
        ctx.fillText(`SCORE: ${this.game.score}`, padding, 30);

        // Left side - Wave
        ctx.font = '16px Courier New';
        ctx.fillText(`WAVE: ${this.game.wave}`, padding, 55);

        // Right side - Lives (hearts)
        ctx.textAlign = 'right';
        this.renderLives(ctx, CANVAS_WIDTH - padding, 25, player.health, player.maxHealth);

        // Right side - Weapon level
        ctx.font = '16px Courier New';
        ctx.fillStyle = COLORS.POWERUP_WEAPON;
        ctx.shadowColor = COLORS.POWERUP_WEAPON;
        ctx.fillText(`WEAPON: ${'I'.repeat(player.weaponLevel)}`, CANVAS_WIDTH - padding, 55);

        // Shield indicator
        if (player.hasShield) {
            ctx.fillStyle = COLORS.POWERUP_SHIELD;
            ctx.shadowColor = COLORS.POWERUP_SHIELD;
            ctx.fillText('SHIELD ACTIVE', CANVAS_WIDTH - padding, 75);
        }

        // Speed boost indicator
        if (player.speedBoostTimer > 0) {
            ctx.fillStyle = COLORS.POWERUP_SPEED;
            ctx.shadowColor = COLORS.POWERUP_SPEED;
            ctx.fillText('SPEED BOOST', CANVAS_WIDTH - padding, player.hasShield ? 95 : 75);
        }

        ctx.restore();
    }

    renderLives(ctx, x, y, current, max) {
        const heartSize = 15;
        const spacing = 5;

        for (let i = 0; i < max; i++) {
            const hx = x - (max - i) * (heartSize + spacing);

            ctx.save();
            ctx.translate(hx, y);

            if (i < current) {
                // Filled heart
                ctx.fillStyle = '#ff4444';
                ctx.shadowColor = '#ff4444';
                ctx.shadowBlur = 10;
            } else {
                // Empty heart
                ctx.fillStyle = '#444444';
                ctx.shadowBlur = 0;
            }

            // Draw heart shape
            ctx.beginPath();
            ctx.moveTo(0, heartSize * 0.3);
            ctx.bezierCurveTo(-heartSize / 2, -heartSize * 0.3, -heartSize, heartSize * 0.3, 0, heartSize);
            ctx.bezierCurveTo(heartSize, heartSize * 0.3, heartSize / 2, -heartSize * 0.3, 0, heartSize * 0.3);
            ctx.fill();

            ctx.restore();
        }
    }

    renderPauseOverlay(ctx) {
        // Darken background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        ctx.save();
        ctx.textAlign = 'center';

        // Pause text
        ctx.shadowColor = COLORS.UI_ACCENT;
        ctx.shadowBlur = 20;
        ctx.fillStyle = COLORS.UI_ACCENT;
        ctx.font = 'bold 48px Courier New';
        ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 30);

        // Resume instruction
        if (this.showText) {
            ctx.font = '20px Courier New';
            ctx.fillStyle = COLORS.UI_TEXT;
            ctx.shadowBlur = 10;
            ctx.fillText('Press P or ESC to resume', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
        }

        ctx.restore();
    }

    renderGameOver(ctx) {
        // Darken background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        ctx.save();
        ctx.textAlign = 'center';

        // Game Over text
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 20;
        ctx.fillStyle = '#ff4444';
        ctx.font = 'bold 56px Courier New';
        ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 80);

        // Stats
        ctx.shadowBlur = 10;
        ctx.fillStyle = COLORS.UI_TEXT;
        ctx.font = '24px Courier New';
        ctx.fillText(`Final Score: ${this.game.score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
        ctx.fillText(`Wave Reached: ${this.game.wave}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 15);

        // High score (if applicable)
        if (this.game.score >= this.game.highScore) {
            ctx.shadowColor = COLORS.POWERUP_SPEED;
            ctx.fillStyle = COLORS.POWERUP_SPEED;
            ctx.fillText('NEW HIGH SCORE!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 60);
        }

        // Restart prompt
        if (this.showText) {
            ctx.shadowColor = COLORS.UI_ACCENT;
            ctx.fillStyle = COLORS.UI_ACCENT;
            ctx.font = 'bold 20px Courier New';
            ctx.fillText('PRESS SPACE TO PLAY AGAIN', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 120);
        }

        ctx.restore();
    }

    // Wave announcement
    renderWaveAnnouncement(ctx, wave, isBoss) {
        ctx.save();
        ctx.textAlign = 'center';

        if (isBoss) {
            ctx.shadowColor = '#ff0000';
            ctx.shadowBlur = 30;
            ctx.fillStyle = '#ff4444';
            ctx.font = 'bold 48px Courier New';
            ctx.fillText('WARNING!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 30);
            ctx.font = 'bold 32px Courier New';
            ctx.fillText('BOSS APPROACHING', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
        } else {
            ctx.shadowColor = COLORS.UI_ACCENT;
            ctx.shadowBlur = 20;
            ctx.fillStyle = COLORS.UI_ACCENT;
            ctx.font = 'bold 36px Courier New';
            ctx.fillText(`WAVE ${wave}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        }

        ctx.restore();
    }
}
