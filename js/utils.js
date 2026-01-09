// Game Constants
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

// Game States
export const GameState = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'gameOver'
};

// Player Constants
export const PLAYER = {
    WIDTH: 40,
    HEIGHT: 50,
    SPEED: 5,
    MAX_HEALTH: 3,
    INVINCIBILITY_DURATION: 2000, // ms
    SHOOT_COOLDOWN: 150 // ms
};

// Enemy Types
export const EnemyType = {
    SCOUT: 'scout',
    FIGHTER: 'fighter',
    TANK: 'tank',
    SWARM: 'swarm'
};

// Enemy Stats by Type
export const ENEMY_STATS = {
    [EnemyType.SCOUT]: {
        width: 30,
        height: 30,
        speed: 4,
        health: 1,
        points: 100,
        shootChance: 0
    },
    [EnemyType.FIGHTER]: {
        width: 35,
        height: 40,
        speed: 2.5,
        health: 2,
        points: 200,
        shootChance: 0.01
    },
    [EnemyType.TANK]: {
        width: 50,
        height: 55,
        speed: 1.5,
        health: 5,
        points: 500,
        shootChance: 0.02
    },
    [EnemyType.SWARM]: {
        width: 20,
        height: 20,
        speed: 3,
        health: 1,
        points: 50,
        shootChance: 0
    }
};

// Boss Constants
export const BOSS = {
    WIDTH: 120,
    HEIGHT: 100,
    SPEED: 1,
    BASE_HEALTH: 20,
    HEALTH_PER_WAVE: 5,
    POINTS: 2000,
    SHOOT_COOLDOWN: 800
};

// Bullet Constants
export const BULLET = {
    PLAYER: {
        width: 6,
        height: 15,
        speed: 10,
        color: '#00ffff'
    },
    ENEMY: {
        width: 8,
        height: 8,
        speed: 5,
        color: '#ff4444'
    }
};

// Power-up Types
export const PowerUpType = {
    WEAPON: 'weapon',
    SHIELD: 'shield',
    SPEED: 'speed',
    HEALTH: 'health'
};

// Power-up Constants
export const POWERUP = {
    SIZE: 25,
    SPEED: 2,
    DROP_CHANCE: 0.15,
    DURATION: {
        SPEED: 5000,
        SHIELD: 10000
    }
};

// Weapon Levels
export const WEAPON_LEVELS = {
    1: { bullets: 1, spread: 0, cooldown: 150 },
    2: { bullets: 2, spread: 10, cooldown: 150 },
    3: { bullets: 3, spread: 15, cooldown: 150 },
    4: { bullets: 3, spread: 15, cooldown: 100 }
};

// Wave Configuration
export const WAVE = {
    ENEMIES_BASE: 5,
    ENEMIES_INCREMENT: 2,
    SPAWN_DELAY: 1500,
    BOSS_INTERVAL: 5
};

// Colors
export const COLORS = {
    PLAYER: '#00ffff',
    PLAYER_GLOW: '#00ffff',
    ENEMY_SCOUT: '#ff6600',
    ENEMY_FIGHTER: '#ff00ff',
    ENEMY_TANK: '#ffff00',
    ENEMY_SWARM: '#00ff00',
    BOSS: '#ff0000',
    POWERUP_WEAPON: '#ff00ff',
    POWERUP_SHIELD: '#00ff00',
    POWERUP_SPEED: '#ffff00',
    POWERUP_HEALTH: '#ff6666',
    BACKGROUND: '#0a0a1a',
    STAR: '#ffffff',
    UI_TEXT: '#ffffff',
    UI_ACCENT: '#00ffff'
};

// Particle Constants
export const PARTICLE = {
    EXPLOSION_COUNT: 15,
    TRAIL_COUNT: 2,
    LIFETIME: 500
};

// Utility Functions
export function randomRange(min, max) {
    return Math.random() * (max - min) + min;
}

export function randomInt(min, max) {
    return Math.floor(randomRange(min, max + 1));
}

export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

export function distance(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
}

export function lerp(start, end, t) {
    return start + (end - start) * t;
}

export function rectCollision(r1, r2) {
    return (
        r1.x < r2.x + r2.width &&
        r1.x + r1.width > r2.x &&
        r1.y < r2.y + r2.height &&
        r1.y + r1.height > r2.y
    );
}

export function circleCollision(c1, c2) {
    const dist = distance(c1.x, c1.y, c2.x, c2.y);
    return dist < c1.radius + c2.radius;
}
