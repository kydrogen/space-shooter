// Main Entry Point
import { Game } from './game.js';

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');

    if (!canvas) {
        console.error('Canvas element not found!');
        return;
    }

    // Create and start the game
    const game = new Game(canvas);

    // Expose game to console for debugging (optional)
    window.game = game;

    console.log('Space Shooter initialized!');
    console.log('Controls: WASD/Arrows to move, Space/Click to shoot, P/Esc to pause');
});
