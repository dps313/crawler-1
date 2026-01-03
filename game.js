/**
 * DUNGEON CRAWLER GAME - Educational Implementation
 * Learn how to build a roguelike dungeon crawler!
 *
 * Key Concepts Covered:
 * 1. Procedural dungeon generation
 * 2. Game loop and rendering
 * 3. Entity system (player, enemies, projectiles)
 * 4. Collision detection
 * 5. Room-based level design
 * 6. AI behavior patterns
 */

// ============================================================================
// GAME CONFIGURATION
// ============================================================================

const CONFIG = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600,
    TILE_SIZE: 40,
    PLAYER_SPEED: 3,
    PLAYER_SIZE: 20,
    ENEMY_SPEED: 1.5,
    ENEMY_SIZE: 18,
    BULLET_SPEED: 6,
    BULLET_SIZE: 6,
    DOOR_SIZE: 60,
    WALL_THICKNESS: 20
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get random integer between min and max (inclusive)
 */
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Calculate distance between two points
 */
function distance(x1, y1, x2, y2) {
    return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

/**
 * Check if two rectangles overlap (AABB collision detection)
 */
function rectCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

/**
 * Check if two circles overlap
 */
function circleCollision(circle1, circle2) {
    const dist = distance(circle1.x, circle1.y, circle2.x, circle2.y);
    return dist < circle1.radius + circle2.radius;
}

// ============================================================================
// PROCEDURAL DUNGEON GENERATION
// ============================================================================

/**
 * Room class - represents a single room in the dungeon
 * In games like Isaac/Gungeon, dungeons are made of connected rooms
 */
class Room {
    constructor(x, y) {
        this.gridX = x;  // Position in dungeon grid
        this.gridY = y;
        this.doors = {   // Which sides have doors
            north: false,
            south: false,
            east: false,
            west: false
        };
        this.cleared = false;  // Has player defeated all enemies?
        this.visited = false;
        this.enemies = [];
        this.isStart = false;
    }

    /**
     * Generate enemies for this room
     * Difficulty increases with distance from start
     */
    generateEnemies(startRoom = false) {
        if (startRoom) {
            this.cleared = true;
            return;
        }

        const enemyCount = randomInt(3, 6);
        const padding = 100;

        for (let i = 0; i < enemyCount; i++) {
            this.enemies.push({
                x: randomInt(padding, CONFIG.CANVAS_WIDTH - padding),
                y: randomInt(padding, CONFIG.CANVAS_HEIGHT - padding),
                health: 3,
                type: randomInt(0, 1) === 0 ? 'chaser' : 'shooter',
                shootCooldown: 0
            });
        }
    }
}

/**
 * Dungeon Generator - Creates a procedurally generated dungeon
 * Uses a simple branching algorithm to create connected rooms
 */
class DungeonGenerator {
    constructor(roomCount = 8) {
        this.roomCount = roomCount;
        this.rooms = [];
        this.grid = {};  // Store rooms by grid position
    }

    /**
     * Generate dungeon using depth-first approach
     */
    generate() {
        // Start with a central room
        const startRoom = new Room(0, 0);
        startRoom.isStart = true;
        this.rooms.push(startRoom);
        this.grid['0,0'] = startRoom;

        // Generate connected rooms
        let roomsToExpand = [startRoom];

        while (this.rooms.length < this.roomCount && roomsToExpand.length > 0) {
            const currentRoom = roomsToExpand.shift();
            const directions = this.shuffleArray([
                { dx: 0, dy: -1, door: 'north', opposite: 'south' },
                { dx: 0, dy: 1, door: 'south', opposite: 'north' },
                { dx: 1, dy: 0, door: 'east', opposite: 'west' },
                { dx: -1, dy: 0, door: 'west', opposite: 'east' }
            ]);

            for (const dir of directions) {
                if (this.rooms.length >= this.roomCount) break;

                const newX = currentRoom.gridX + dir.dx;
                const newY = currentRoom.gridY + dir.dy;
                const key = `${newX},${newY}`;

                // Only create room if spot is empty
                if (!this.grid[key]) {
                    const newRoom = new Room(newX, newY);

                    // Connect rooms with doors
                    currentRoom.doors[dir.door] = true;
                    newRoom.doors[dir.opposite] = true;

                    this.rooms.push(newRoom);
                    this.grid[key] = newRoom;
                    roomsToExpand.push(newRoom);
                }
            }
        }

        // Generate enemies for each room
        this.rooms.forEach(room => {
            room.generateEnemies(room.isStart);
        });

        return this.rooms[0];  // Return start room
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}

// ============================================================================
// GAME ENTITIES
// ============================================================================

/**
 * Player class - the character controlled by the player
 */
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = CONFIG.PLAYER_SIZE;
        this.height = CONFIG.PLAYER_SIZE;
        this.speed = CONFIG.PLAYER_SPEED;
        this.health = 100;
        this.maxHealth = 100;
    }

    update(keys) {
        // Store old position for collision resolution
        const oldX = this.x;
        const oldY = this.y;

        // WASD movement
        if (keys['w'] || keys['W']) this.y -= this.speed;
        if (keys['s'] || keys['S']) this.y += this.speed;
        if (keys['a'] || keys['A']) this.x -= this.speed;
        if (keys['d'] || keys['D']) this.x += this.speed;

        // Keep player in bounds
        const margin = CONFIG.WALL_THICKNESS + 5;
        this.x = Math.max(margin, Math.min(CONFIG.CANVAS_WIDTH - margin - this.width, this.x));
        this.y = Math.max(margin, Math.min(CONFIG.CANVAS_HEIGHT - margin - this.height, this.y));

        return { oldX, oldY };
    }

    draw(ctx) {
        // Draw player as a blue square with a directional indicator
        ctx.fillStyle = '#3498db';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Draw face/direction indicator
        ctx.fillStyle = '#2980b9';
        ctx.fillRect(this.x + 5, this.y + 5, 4, 4);
        ctx.fillRect(this.x + 11, this.y + 5, 4, 4);
    }

    takeDamage(amount) {
        this.health = Math.max(0, this.health - amount);
        return this.health <= 0;
    }

    getCenter() {
        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };
    }
}

/**
 * Bullet class - projectiles fired by player and enemies
 */
class Bullet {
    constructor(x, y, dx, dy, isPlayerBullet = true) {
        this.x = x;
        this.y = y;
        this.dx = dx;
        this.dy = dy;
        this.radius = CONFIG.BULLET_SIZE;
        this.speed = CONFIG.BULLET_SPEED;
        this.isPlayerBullet = isPlayerBullet;
        this.dead = false;
    }

    update() {
        this.x += this.dx * this.speed;
        this.y += this.dy * this.speed;

        // Remove if out of bounds
        if (this.x < 0 || this.x > CONFIG.CANVAS_WIDTH ||
            this.y < 0 || this.y > CONFIG.CANVAS_HEIGHT) {
            this.dead = true;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.isPlayerBullet ? '#f1c40f' : '#e74c3c';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ============================================================================
// ENEMY AI
// ============================================================================

/**
 * Update enemy behavior
 * Two types: chasers (melee) and shooters (ranged)
 */
function updateEnemy(enemy, player, bullets) {
    const center = player.getCenter();
    const dx = center.x - enemy.x;
    const dy = center.y - enemy.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (enemy.type === 'chaser') {
        // Chaser enemies move toward the player
        if (dist > 0) {
            enemy.x += (dx / dist) * CONFIG.ENEMY_SPEED;
            enemy.y += (dy / dist) * CONFIG.ENEMY_SPEED;
        }
    } else if (enemy.type === 'shooter') {
        // Shooter enemies keep distance and shoot
        const optimalDistance = 200;

        if (dist > 0) {
            if (dist > optimalDistance + 50) {
                // Too far, move closer
                enemy.x += (dx / dist) * CONFIG.ENEMY_SPEED * 0.7;
                enemy.y += (dy / dist) * CONFIG.ENEMY_SPEED * 0.7;
            } else if (dist < optimalDistance - 50) {
                // Too close, back away
                enemy.x -= (dx / dist) * CONFIG.ENEMY_SPEED * 0.7;
                enemy.y -= (dy / dist) * CONFIG.ENEMY_SPEED * 0.7;
            }
        }

        // Shoot at player
        if (enemy.shootCooldown <= 0 && dist < 300) {
            const angle = Math.atan2(dy, dx);
            bullets.push(new Bullet(
                enemy.x,
                enemy.y,
                Math.cos(angle),
                Math.sin(angle),
                false
            ));
            enemy.shootCooldown = 90;  // Cooldown frames
        }
        enemy.shootCooldown--;
    }
}

function drawEnemy(ctx, enemy) {
    // Different colors for different enemy types
    ctx.fillStyle = enemy.type === 'chaser' ? '#e74c3c' : '#9b59b6';
    ctx.fillRect(
        enemy.x - CONFIG.ENEMY_SIZE / 2,
        enemy.y - CONFIG.ENEMY_SIZE / 2,
        CONFIG.ENEMY_SIZE,
        CONFIG.ENEMY_SIZE
    );

    // Draw health bar
    const barWidth = CONFIG.ENEMY_SIZE;
    const barHeight = 3;
    const healthPercent = enemy.health / 3;

    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(enemy.x - barWidth / 2, enemy.y - CONFIG.ENEMY_SIZE / 2 - 8, barWidth, barHeight);
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(enemy.x - barWidth / 2, enemy.y - CONFIG.ENEMY_SIZE / 2 - 8, barWidth * healthPercent, barHeight);
}

// ============================================================================
// GAME CLASS - Main game controller
// ============================================================================

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // Input tracking
        this.keys = {};
        this.lastArrowKey = null;

        // Game state
        this.player = new Player(400, 300);
        this.bullets = [];
        this.currentRoom = null;
        this.dungeon = null;

        // UI references
        this.healthDisplay = document.getElementById('health');
        this.roomDisplay = document.getElementById('room');
        this.enemiesDisplay = document.getElementById('enemies');

        this.setupInput();
        this.restart();
    }

    setupInput() {
        // Keyboard input
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;

            // Arrow keys for shooting
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
                this.lastArrowKey = e.key;
                this.shoot();
            }

            // Restart
            if (e.key === 'r' || e.key === 'R') {
                this.restart();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
    }

    restart() {
        this.player = new Player(400, 300);
        this.bullets = [];

        // Generate new dungeon
        const generator = new DungeonGenerator(10);
        this.currentRoom = generator.generate();
        this.dungeon = generator;
        this.currentRoom.visited = true;
    }

    shoot() {
        if (!this.lastArrowKey) return;

        const center = this.player.getCenter();
        let dx = 0, dy = 0;

        switch (this.lastArrowKey) {
            case 'ArrowUp': dy = -1; break;
            case 'ArrowDown': dy = 1; break;
            case 'ArrowLeft': dx = -1; break;
            case 'ArrowRight': dx = 1; break;
        }

        this.bullets.push(new Bullet(center.x, center.y, dx, dy, true));
    }

    checkRoomTransition() {
        const center = this.player.getCenter();
        const doorSize = CONFIG.DOOR_SIZE;
        const wallThickness = CONFIG.WALL_THICKNESS;

        // Only allow transition if room is cleared
        if (!this.currentRoom.cleared) return;

        // Check each door
        if (this.currentRoom.doors.north && center.y < wallThickness) {
            this.transitionRoom(0, -1);
        } else if (this.currentRoom.doors.south && center.y > CONFIG.CANVAS_HEIGHT - wallThickness) {
            this.transitionRoom(0, 1);
        } else if (this.currentRoom.doors.west && center.x < wallThickness) {
            this.transitionRoom(-1, 0);
        } else if (this.currentRoom.doors.east && center.x > CONFIG.CANVAS_WIDTH - wallThickness) {
            this.transitionRoom(1, 0);
        }
    }

    transitionRoom(dx, dy) {
        const newX = this.currentRoom.gridX + dx;
        const newY = this.currentRoom.gridY + dy;
        const key = `${newX},${newY}`;
        const newRoom = this.dungeon.grid[key];

        if (newRoom) {
            this.currentRoom = newRoom;
            this.currentRoom.visited = true;

            // Position player at opposite door
            if (dx === 1) this.player.x = 30;
            if (dx === -1) this.player.x = CONFIG.CANVAS_WIDTH - 50;
            if (dy === 1) this.player.y = 30;
            if (dy === -1) this.player.y = CONFIG.CANVAS_HEIGHT - 50;

            // Clear bullets
            this.bullets = [];
        }
    }

    update() {
        // Update player
        this.player.update(this.keys);

        // Update bullets
        this.bullets.forEach(bullet => bullet.update());
        this.bullets = this.bullets.filter(b => !b.dead);

        // Update enemies
        this.currentRoom.enemies.forEach(enemy => {
            updateEnemy(enemy, this.player, this.bullets);
        });

        // Collision detection - bullets vs enemies
        this.bullets.forEach(bullet => {
            if (!bullet.isPlayerBullet) return;

            this.currentRoom.enemies.forEach(enemy => {
                const enemyCircle = {
                    x: enemy.x,
                    y: enemy.y,
                    radius: CONFIG.ENEMY_SIZE / 2
                };
                const bulletCircle = {
                    x: bullet.x,
                    y: bullet.y,
                    radius: bullet.radius
                };

                if (circleCollision(enemyCircle, bulletCircle)) {
                    enemy.health--;
                    bullet.dead = true;
                }
            });
        });

        // Remove dead enemies
        this.currentRoom.enemies = this.currentRoom.enemies.filter(e => e.health > 0);

        // Check if room is cleared
        if (this.currentRoom.enemies.length === 0 && !this.currentRoom.cleared) {
            this.currentRoom.cleared = true;
        }

        // Collision detection - enemy bullets vs player
        this.bullets.forEach(bullet => {
            if (bullet.isPlayerBullet) return;

            const playerRect = {
                x: this.player.x,
                y: this.player.y,
                width: this.player.width,
                height: this.player.height
            };
            const bulletCircle = {
                x: bullet.x,
                y: bullet.y,
                radius: bullet.radius
            };

            // Simple circle-rect collision
            const closestX = Math.max(playerRect.x, Math.min(bullet.x, playerRect.x + playerRect.width));
            const closestY = Math.max(playerRect.y, Math.min(bullet.y, playerRect.y + playerRect.height));
            const dist = distance(bullet.x, bullet.y, closestX, closestY);

            if (dist < bullet.radius) {
                this.player.takeDamage(10);
                bullet.dead = true;
            }
        });

        // Collision - enemies touching player
        this.currentRoom.enemies.forEach(enemy => {
            if (enemy.type === 'chaser') {
                const dist = distance(
                    this.player.x + this.player.width / 2,
                    this.player.y + this.player.height / 2,
                    enemy.x,
                    enemy.y
                );
                if (dist < CONFIG.ENEMY_SIZE) {
                    this.player.takeDamage(0.5);
                }
            }
        });

        // Check room transitions
        this.checkRoomTransition();

        // Update UI
        this.updateUI();
    }

    updateUI() {
        this.healthDisplay.textContent = Math.max(0, Math.floor(this.player.health));
        this.enemiesDisplay.textContent = this.currentRoom.enemies.length;

        // Count visited rooms
        const visitedCount = this.dungeon.rooms.filter(r => r.visited).length;
        this.roomDisplay.textContent = visitedCount;
    }

    draw() {
        // Clear screen
        this.ctx.fillStyle = '#0f0f1e';
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        // Draw floor pattern
        this.drawFloor();

        // Draw walls and doors
        this.drawWalls();

        // Draw enemies
        this.currentRoom.enemies.forEach(enemy => {
            drawEnemy(this.ctx, enemy);
        });

        // Draw bullets
        this.bullets.forEach(bullet => bullet.draw(this.ctx));

        // Draw player
        this.player.draw(this.ctx);

        // Draw room cleared indicator
        if (this.currentRoom.cleared && this.currentRoom.enemies.length === 0) {
            this.ctx.fillStyle = 'rgba(46, 204, 113, 0.3)';
            this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

            this.ctx.fillStyle = '#27ae60';
            this.ctx.font = 'bold 24px monospace';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('ROOM CLEARED!', CONFIG.CANVAS_WIDTH / 2, 50);
        }

        // Game over
        if (this.player.health <= 0) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

            this.ctx.fillStyle = '#e74c3c';
            this.ctx.font = 'bold 48px monospace';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('GAME OVER', CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2);

            this.ctx.fillStyle = '#ecf0f1';
            this.ctx.font = '20px monospace';
            this.ctx.fillText('Press R to restart', CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 40);
        }
    }

    drawFloor() {
        // Draw a simple tile pattern
        this.ctx.fillStyle = '#1a1a2e';
        const tileSize = 40;
        for (let x = 0; x < CONFIG.CANVAS_WIDTH; x += tileSize) {
            for (let y = 0; y < CONFIG.CANVAS_HEIGHT; y += tileSize) {
                if ((x / tileSize + y / tileSize) % 2 === 0) {
                    this.ctx.fillRect(x, y, tileSize, tileSize);
                }
            }
        }
    }

    drawWalls() {
        const w = CONFIG.WALL_THICKNESS;
        const doorSize = CONFIG.DOOR_SIZE;
        const doorPos = (CONFIG.CANVAS_WIDTH - doorSize) / 2;

        this.ctx.fillStyle = '#34495e';

        // Top wall
        if (!this.currentRoom.doors.north) {
            this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, w);
        } else {
            this.ctx.fillRect(0, 0, doorPos, w);
            this.ctx.fillRect(doorPos + doorSize, 0, doorPos, w);
            // Draw door indicator
            if (this.currentRoom.cleared) {
                this.ctx.fillStyle = '#27ae60';
            } else {
                this.ctx.fillStyle = '#e74c3c';
            }
            this.ctx.fillRect(doorPos, 0, doorSize, w);
            this.ctx.fillStyle = '#34495e';
        }

        // Bottom wall
        if (!this.currentRoom.doors.south) {
            this.ctx.fillRect(0, CONFIG.CANVAS_HEIGHT - w, CONFIG.CANVAS_WIDTH, w);
        } else {
            this.ctx.fillRect(0, CONFIG.CANVAS_HEIGHT - w, doorPos, w);
            this.ctx.fillRect(doorPos + doorSize, CONFIG.CANVAS_HEIGHT - w, doorPos, w);
            if (this.currentRoom.cleared) {
                this.ctx.fillStyle = '#27ae60';
            } else {
                this.ctx.fillStyle = '#e74c3c';
            }
            this.ctx.fillRect(doorPos, CONFIG.CANVAS_HEIGHT - w, doorSize, w);
            this.ctx.fillStyle = '#34495e';
        }

        const doorPosVertical = (CONFIG.CANVAS_HEIGHT - doorSize) / 2;

        // Left wall
        if (!this.currentRoom.doors.west) {
            this.ctx.fillRect(0, 0, w, CONFIG.CANVAS_HEIGHT);
        } else {
            this.ctx.fillRect(0, 0, w, doorPosVertical);
            this.ctx.fillRect(0, doorPosVertical + doorSize, w, doorPosVertical);
            if (this.currentRoom.cleared) {
                this.ctx.fillStyle = '#27ae60';
            } else {
                this.ctx.fillStyle = '#e74c3c';
            }
            this.ctx.fillRect(0, doorPosVertical, w, doorSize);
            this.ctx.fillStyle = '#34495e';
        }

        // Right wall
        if (!this.currentRoom.doors.east) {
            this.ctx.fillRect(CONFIG.CANVAS_WIDTH - w, 0, w, CONFIG.CANVAS_HEIGHT);
        } else {
            this.ctx.fillRect(CONFIG.CANVAS_WIDTH - w, 0, w, doorPosVertical);
            this.ctx.fillRect(CONFIG.CANVAS_WIDTH - w, doorPosVertical + doorSize, w, doorPosVertical);
            if (this.currentRoom.cleared) {
                this.ctx.fillStyle = '#27ae60';
            } else {
                this.ctx.fillStyle = '#e74c3c';
            }
            this.ctx.fillRect(CONFIG.CANVAS_WIDTH - w, doorPosVertical, w, doorSize);
            this.ctx.fillStyle = '#34495e';
        }
    }

    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }

    start() {
        this.gameLoop();
    }
}

// ============================================================================
// START GAME
// ============================================================================

const game = new Game();
game.start();
