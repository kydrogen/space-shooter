// Input Manager - Handles keyboard and mouse input
export class InputManager {
    constructor(canvas) {
        this.canvas = canvas;

        // Keyboard state
        this.keys = {
            up: false,
            down: false,
            left: false,
            right: false,
            shoot: false,
            pause: false
        };

        // Mouse state
        this.mouse = {
            x: 0,
            y: 0,
            clicked: false,
            isDown: false
        };

        // Track if using mouse for movement
        this.usingMouse = false;

        // Pause key released flag (for toggle behavior)
        this.pauseReleased = true;

        this.setupEventListeners();
    }

    setupEventListeners() {
        // Keyboard events
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));
        window.addEventListener('keyup', (e) => this.handleKeyUp(e));

        // Mouse events
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('mouseleave', () => this.handleMouseLeave());

        // Prevent context menu on right click
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    handleKeyDown(e) {
        // Prevent default for game keys
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyP', 'Escape'].includes(e.code)) {
            e.preventDefault();
        }

        // Switch to keyboard mode
        this.usingMouse = false;

        switch (e.code) {
            case 'ArrowUp':
            case 'KeyW':
                this.keys.up = true;
                break;
            case 'ArrowDown':
            case 'KeyS':
                this.keys.down = true;
                break;
            case 'ArrowLeft':
            case 'KeyA':
                this.keys.left = true;
                break;
            case 'ArrowRight':
            case 'KeyD':
                this.keys.right = true;
                break;
            case 'Space':
                this.keys.shoot = true;
                break;
            case 'KeyP':
            case 'Escape':
                if (this.pauseReleased) {
                    this.keys.pause = true;
                    this.pauseReleased = false;
                }
                break;
        }
    }

    handleKeyUp(e) {
        switch (e.code) {
            case 'ArrowUp':
            case 'KeyW':
                this.keys.up = false;
                break;
            case 'ArrowDown':
            case 'KeyS':
                this.keys.down = false;
                break;
            case 'ArrowLeft':
            case 'KeyA':
                this.keys.left = false;
                break;
            case 'ArrowRight':
            case 'KeyD':
                this.keys.right = false;
                break;
            case 'Space':
                this.keys.shoot = false;
                break;
            case 'KeyP':
            case 'Escape':
                this.pauseReleased = true;
                break;
        }
    }

    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = e.clientX - rect.left;
        this.mouse.y = e.clientY - rect.top;
        this.usingMouse = true;
    }

    handleMouseDown(e) {
        if (e.button === 0) { // Left click
            this.mouse.clicked = true;
            this.mouse.isDown = true;
        }
    }

    handleMouseUp(e) {
        if (e.button === 0) {
            this.mouse.isDown = false;
        }
    }

    handleMouseLeave() {
        this.mouse.isDown = false;
        this.usingMouse = false;
    }

    // Get movement direction from keyboard
    getKeyboardDirection() {
        let dx = 0;
        let dy = 0;

        if (this.keys.up) dy -= 1;
        if (this.keys.down) dy += 1;
        if (this.keys.left) dx -= 1;
        if (this.keys.right) dx += 1;

        // Normalize diagonal movement
        if (dx !== 0 && dy !== 0) {
            const len = Math.sqrt(dx * dx + dy * dy);
            dx /= len;
            dy /= len;
        }

        return { dx, dy };
    }

    // Get mouse position for movement
    getMousePosition() {
        return { x: this.mouse.x, y: this.mouse.y };
    }

    // Check if shooting
    isShooting() {
        return this.keys.shoot || this.mouse.isDown;
    }

    // Check if start/action pressed (for menus)
    isActionPressed() {
        return this.keys.shoot || this.mouse.clicked;
    }

    // Check and consume pause toggle
    isPausePressed() {
        if (this.keys.pause) {
            this.keys.pause = false;
            return true;
        }
        return false;
    }

    // Reset click state (call once per frame)
    resetClickState() {
        this.mouse.clicked = false;
    }

    // Check if using mouse for movement
    isUsingMouse() {
        return this.usingMouse;
    }
}
