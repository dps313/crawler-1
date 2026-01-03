# Dungeon Crawler Tutorial

Welcome! This tutorial will teach you how to build a roguelike dungeon crawler game similar to **Enter the Gungeon** and **The Binding of Isaac**.

## Table of Contents
1. [Getting Started](#getting-started)
2. [Core Concepts](#core-concepts)
3. [Procedural Generation](#procedural-generation)
4. [Game Loop](#game-loop)
5. [Entity System](#entity-system)
6. [Collision Detection](#collision-detection)
7. [AI Behavior](#ai-behavior)
8. [Extending the Game](#extending-the-game)

---

## Getting Started

### Running the Game

Simply open `index.html` in a web browser. No build process or server required!

### Controls
- **WASD** - Move your character
- **Arrow Keys** - Shoot in direction
- **R** - Restart game

---

## Core Concepts

### 1. The Game Loop

Every game runs on a **game loop** - a cycle that repeats 60 times per second (60 FPS):

```javascript
gameLoop() {
    this.update();  // Update game logic
    this.draw();    // Render graphics
    requestAnimationFrame(() => this.gameLoop());  // Repeat
}
```

**Why this matters:** This pattern separates game logic from rendering, making your code clean and maintainable.

### 2. Canvas Rendering

We use HTML5 Canvas for 2D graphics:

```javascript
const ctx = canvas.getContext('2d');

// Draw a rectangle
ctx.fillStyle = '#3498db';
ctx.fillRect(x, y, width, height);

// Draw a circle
ctx.beginPath();
ctx.arc(x, y, radius, 0, Math.PI * 2);
ctx.fill();
```

### 3. Input Handling

Track keyboard state with an object:

```javascript
this.keys = {};

window.addEventListener('keydown', (e) => {
    this.keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    this.keys[e.key] = false;
});

// Later, check if key is pressed:
if (this.keys['w']) {
    player.y -= speed;
}
```

---

## Procedural Generation

### How Dungeons Are Generated

The game creates a random dungeon each time using a **procedural generation** algorithm:

#### Step 1: Grid-Based Rooms

```javascript
class Room {
    constructor(x, y) {
        this.gridX = x;  // Position in dungeon grid
        this.gridY = y;
        this.doors = { north: false, south: false, east: false, west: false };
        this.enemies = [];
    }
}
```

#### Step 2: Branching Algorithm

```javascript
// Start with one room at (0, 0)
const startRoom = new Room(0, 0);

// Expand in random directions
const directions = [
    { dx: 0, dy: -1, door: 'north' },  // Up
    { dx: 0, dy: 1, door: 'south' },   // Down
    { dx: 1, dy: 0, door: 'east' },    // Right
    { dx: -1, dy: 0, door: 'west' }    // Left
];

// Create new rooms until we hit the target count
while (rooms.length < roomCount) {
    // Pick a random direction
    // Create a new room if that spot is empty
    // Connect with doors
}
```

#### Step 3: Enemy Placement

```javascript
generateEnemies() {
    const enemyCount = randomInt(3, 6);
    for (let i = 0; i < enemyCount; i++) {
        this.enemies.push({
            x: randomInt(padding, width - padding),
            y: randomInt(padding, height - padding),
            health: 3,
            type: randomInt(0, 1) === 0 ? 'chaser' : 'shooter'
        });
    }
}
```

**Key Insight:** Procedural generation makes every playthrough unique! Games like Isaac and Gungeon use similar techniques but much more complex.

---

## Entity System

### What is an Entity?

An **entity** is any game object: player, enemy, bullet, item, etc.

Each entity needs:
1. **State** (position, health, etc.)
2. **Update logic** (movement, behavior)
3. **Rendering** (how to draw it)

### Example: The Player

```javascript
class Player {
    // State
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.health = 100;
        this.speed = 3;
    }

    // Update logic
    update(keys) {
        if (keys['w']) this.y -= this.speed;
        if (keys['s']) this.y += this.speed;
        if (keys['a']) this.x -= this.speed;
        if (keys['d']) this.x += this.speed;
    }

    // Rendering
    draw(ctx) {
        ctx.fillStyle = '#3498db';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}
```

### Example: Bullets

```javascript
class Bullet {
    constructor(x, y, dx, dy) {
        this.x = x;
        this.y = y;
        this.dx = dx;  // Direction X
        this.dy = dy;  // Direction Y
        this.speed = 6;
    }

    update() {
        this.x += this.dx * this.speed;
        this.y += this.dy * this.speed;

        // Mark for removal if out of bounds
        if (this.x < 0 || this.x > 800) this.dead = true;
    }
}
```

**Managing Entities:**

```javascript
// Store all bullets in an array
this.bullets = [];

// Update all bullets
this.bullets.forEach(bullet => bullet.update());

// Remove dead bullets
this.bullets = this.bullets.filter(b => !b.dead);
```

---

## Collision Detection

### AABB (Axis-Aligned Bounding Box)

For rectangles (player, walls):

```javascript
function rectCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}
```

### Circle Collision

For circular objects (bullets, enemies):

```javascript
function circleCollision(circle1, circle2) {
    const dx = circle2.x - circle1.x;
    const dy = circle2.y - circle1.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < circle1.radius + circle2.radius;
}
```

### Collision Response

```javascript
// Check each bullet against each enemy
this.bullets.forEach(bullet => {
    this.enemies.forEach(enemy => {
        if (circleCollision(bullet, enemy)) {
            enemy.health--;
            bullet.dead = true;
        }
    });
});
```

**Performance Tip:** For larger games, use spatial partitioning (quadtrees, grid-based lookups) to avoid checking every object against every other object.

---

## AI Behavior

### Enemy Type 1: Chaser

Simple but effective - always moves toward the player:

```javascript
function updateChaser(enemy, player) {
    // Calculate direction to player
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Normalize and move
    if (distance > 0) {
        enemy.x += (dx / distance) * enemy.speed;
        enemy.y += (dy / distance) * enemy.speed;
    }
}
```

### Enemy Type 2: Shooter

More complex - maintains distance and shoots:

```javascript
function updateShooter(enemy, player) {
    const optimalDistance = 200;
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Stay at optimal range
    if (distance > optimalDistance + 50) {
        // Move closer
        enemy.x += (dx / distance) * enemy.speed;
        enemy.y += (dy / distance) * enemy.speed;
    } else if (distance < optimalDistance - 50) {
        // Back away
        enemy.x -= (dx / distance) * enemy.speed;
        enemy.y -= (dy / distance) * enemy.speed;
    }

    // Shoot periodically
    if (enemy.shootCooldown <= 0) {
        const angle = Math.atan2(dy, dx);
        bullets.push(new Bullet(
            enemy.x,
            enemy.y,
            Math.cos(angle),
            Math.sin(angle)
        ));
        enemy.shootCooldown = 90;  // Wait 90 frames
    }
    enemy.shootCooldown--;
}
```

**AI Design Principles:**
1. **Simple behaviors create emergent complexity** - Two AI types create interesting combat
2. **Give enemies clear roles** - Melee vs ranged, tank vs glass cannon
3. **Use cooldowns** to control difficulty

---

## Room-Based Design

### Why Rooms?

Games like Isaac and Gungeon use rooms because they:
1. **Control difficulty** - Clear one room before moving to next
2. **Create pacing** - Combat → exploration → combat rhythm
3. **Make generation easier** - Simpler than open world
4. **Enable rewards** - Clear room → unlock doors → get items

### Room Transitions

```javascript
checkRoomTransition() {
    // Only allow transition if room is cleared
    if (!this.currentRoom.cleared) return;

    const center = this.player.getCenter();

    // Check if player is at a door
    if (this.currentRoom.doors.north && center.y < 20) {
        this.transitionRoom(0, -1);  // Move to room above
    }
    // ... check other doors
}

transitionRoom(dx, dy) {
    // Find the new room
    const newRoom = this.dungeon.grid[`${x},${y}`];

    // Teleport player to opposite side
    if (dx === 1) this.player.x = 30;  // Came from left
    if (dx === -1) this.player.x = 750; // Came from right

    this.currentRoom = newRoom;
}
```

### Door Mechanics

Doors change color based on room state:
- **Red** - Room not cleared (locked)
- **Green** - Room cleared (unlocked)

```javascript
// Draw door
if (this.currentRoom.cleared) {
    ctx.fillStyle = '#27ae60';  // Green
} else {
    ctx.fillStyle = '#e74c3c';  // Red
}
ctx.fillRect(doorX, doorY, doorWidth, doorHeight);
```

---

## Extending the Game

### Ideas for Learning More

#### 1. Add Power-Ups
```javascript
class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;  // 'speed', 'damage', 'health'
    }

    apply(player) {
        if (this.type === 'speed') player.speed += 1;
        if (this.type === 'health') player.health += 20;
    }
}
```

#### 2. Add Different Weapons
```javascript
class Weapon {
    constructor(name, damage, fireRate, bulletSpeed) {
        this.name = name;
        this.damage = damage;
        this.fireRate = fireRate;
        this.bulletSpeed = bulletSpeed;
    }
}

// Shotgun - shoots multiple bullets
shoot() {
    for (let i = -1; i <= 1; i++) {
        const angle = baseAngle + (i * 0.2);
        bullets.push(new Bullet(x, y, Math.cos(angle), Math.sin(angle)));
    }
}
```

#### 3. Add Boss Rooms
```javascript
class Boss {
    constructor() {
        this.health = 100;
        this.phase = 1;
        this.attackPattern = 'circle';
    }

    update() {
        if (this.health < 50) this.phase = 2;

        if (this.phase === 1) {
            this.circleAttack();
        } else {
            this.spiralAttack();
        }
    }
}
```

#### 4. Add Particle Effects
```javascript
class Particle {
    constructor(x, y, dx, dy, color, lifetime) {
        this.x = x;
        this.y = y;
        this.dx = dx;
        this.dy = dy;
        this.color = color;
        this.lifetime = lifetime;
        this.age = 0;
    }

    update() {
        this.x += this.dx;
        this.y += this.dy;
        this.age++;
        return this.age < this.lifetime;
    }

    draw(ctx) {
        const alpha = 1 - (this.age / this.lifetime);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = alpha;
        ctx.fillRect(this.x, this.y, 3, 3);
        ctx.globalAlpha = 1;
    }
}

// Create explosion when enemy dies
for (let i = 0; i < 20; i++) {
    const angle = (Math.PI * 2 * i) / 20;
    particles.push(new Particle(
        enemy.x, enemy.y,
        Math.cos(angle) * 2,
        Math.sin(angle) * 2,
        '#e74c3c',
        30
    ));
}
```

#### 5. Add Minimap
```javascript
drawMinimap() {
    const mapSize = 150;
    const roomSize = 15;
    const startX = 10;
    const startY = 10;

    this.dungeon.rooms.forEach(room => {
        const x = startX + room.gridX * roomSize + mapSize / 2;
        const y = startY + room.gridY * roomSize + mapSize / 2;

        // Draw room
        if (room.visited) {
            ctx.fillStyle = room.cleared ? '#27ae60' : '#e74c3c';
        } else {
            ctx.fillStyle = '#34495e';
        }
        ctx.fillRect(x, y, roomSize - 2, roomSize - 2);

        // Draw current room indicator
        if (room === this.currentRoom) {
            ctx.strokeStyle = '#f1c40f';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, roomSize - 2, roomSize - 2);
        }
    });
}
```

---

## Key Takeaways

### Game Development Patterns You Learned

1. **Game Loop** - Update → Draw → Repeat
2. **Entity Component System** - Objects with state, update, and draw methods
3. **Procedural Generation** - Algorithms that create random but structured content
4. **Collision Detection** - AABB and circle collision
5. **AI Behavior** - Simple rules create complex emergent gameplay
6. **Room-Based Design** - Clear areas, unlock progression
7. **Input Handling** - Tracking keyboard state
8. **Canvas Rendering** - 2D graphics with HTML5

### What Makes Roguelikes Special

- **Procedural generation** - Different every time
- **Permadeath** - Lose everything when you die
- **Room clearing** - Action-focused gameplay
- **Item synergies** - Power-ups combine in interesting ways
- **Skill-based** - Learn patterns, improve over time

### Next Steps

1. **Experiment** - Change values, break things, see what happens
2. **Add features** - Try the extensions above
3. **Study other games** - Play Isaac, Gungeon, Nuclear Throne
4. **Learn more**:
   - Sprite animation
   - Sound effects
   - Particle systems
   - Better procedural generation (BSP trees, cellular automata)
   - State machines for complex AI
   - Item systems and inventories

---

## Resources for Further Learning

### Game Development
- [Game Programming Patterns](https://gameprogrammingpatterns.com/) - Essential design patterns
- [Red Blob Games](https://www.redblobgames.com/) - Interactive tutorials on algorithms
- [YouTube: Brackeys](https://www.youtube.com/user/Brackeys) - Game dev tutorials

### Procedural Generation
- [Procedural Generation in Game Design](https://www.reddit.com/r/proceduralgeneration/)
- [RogueBasin](http://www.roguebasin.com/) - Roguelike development wiki

### JavaScript Game Dev
- [MDN Canvas Tutorial](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial)
- [HTML5 Game Development](https://developer.mozilla.org/en-US/docs/Games)

---

**Have fun building and learning!** The best way to learn game development is to build games. Start small, iterate, and don't be afraid to experiment.
