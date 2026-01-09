# Space Shooter

A classic arcade-style space shooter game built with vanilla JavaScript and HTML5 Canvas.

## Play the Game

Simply open `index.html` in a web browser to play. No build process or dependencies required!

## Controls

| Action | Keyboard | Mouse |
|--------|----------|-------|
| Move | WASD or Arrow Keys | Move cursor |
| Shoot | Spacebar | Left Click |
| Pause | P or Escape | - |
| Start/Restart | Spacebar | Click |

## Features

- **Multiple Enemy Types**: Scout, Fighter, Tank, and Swarm enemies with unique behaviors
- **Boss Battles**: Every 5 waves, face a challenging boss with multiple attack patterns
- **Power-ups**: Collect upgrades that drop from destroyed enemies
  - Weapon Upgrade (magenta) - Increases firepower
  - Shield (green) - Absorbs one hit
  - Speed Boost (yellow) - Temporary speed increase
  - Health (red) - Restores one life
- **Progressive Difficulty**: Waves get harder with more and tougher enemies
- **High Score**: Your best score is saved locally
- **Procedural Sound Effects**: All sounds generated using Web Audio API

## Game Mechanics

### Weapon Levels
1. Single shot
2. Double shot
3. Triple spread
4. Rapid triple spread

### Enemy Types
- **Scout** (orange): Fast, weak, straight movement
- **Fighter** (magenta): Medium stats, zigzag pattern, shoots back
- **Tank** (yellow): Slow, high HP, shoots frequently
- **Swarm** (green): Small, appears in groups

### Boss Attacks
The boss has three attack phases that cycle every few seconds:
1. Spread shot - 5 bullets in a fan pattern
2. Circular burst - 12 bullets in all directions
3. Aimed triple shot - 3 bullets targeted at the player

## Technical Details

- Pure vanilla JavaScript (ES6 modules)
- HTML5 Canvas for rendering
- Web Audio API for procedural sound effects
- No external dependencies or build process
- Responsive glow effects using canvas shadows

## Browser Support

Works in all modern browsers that support:
- ES6 Modules
- HTML5 Canvas
- Web Audio API

Tested in Chrome, Firefox, Safari, and Edge.

## Project Structure

```
space-shooter/
├── index.html          # Main HTML file
├── css/
│   └── style.css       # Game styling
├── js/
│   ├── main.js         # Entry point
│   ├── game.js         # Game engine
│   ├── player.js       # Player ship
│   ├── enemy.js        # Enemy types
│   ├── boss.js         # Boss enemy
│   ├── bullet.js       # Projectiles
│   ├── powerup.js      # Power-ups
│   ├── particles.js    # Visual effects
│   ├── audio.js        # Sound effects
│   ├── ui.js           # HUD and menus
│   ├── input.js        # Input handling
│   ├── collision.js    # Collision detection
│   └── utils.js        # Constants and helpers
└── README.md
```

## License

MIT License - Feel free to use, modify, and distribute.
