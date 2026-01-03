# Dungeon Crawler - Learn Game Development

An educational roguelike dungeon crawler game inspired by **Enter the Gungeon** and **The Binding of Isaac**. Built with vanilla JavaScript and HTML5 Canvas to teach core game development concepts.

![Game Type](https://img.shields.io/badge/Game-Roguelike%20Dungeon%20Crawler-orange)
![Technology](https://img.shields.io/badge/Tech-HTML5%20Canvas%20%2B%20JavaScript-blue)
![Learning](https://img.shields.io/badge/Purpose-Educational-green)

## Features

- **Procedural Dungeon Generation** - Every playthrough is unique
- **Room-Based Gameplay** - Clear enemies to unlock doors
- **Two Enemy AI Types** - Melee chasers and ranged shooters
- **Smooth Controls** - WASD movement + arrow key shooting
- **Collision Detection** - AABB and circle-based collision
- **Health System** - Take damage from enemies and projectiles
- **Fully Commented Code** - Learn from every line

## Quick Start

1. Clone this repository
2. Open `index.html` in your web browser
3. Start playing and learning!

No build process, no dependencies, no installation required.

## Controls

| Key | Action |
|-----|--------|
| **WASD** | Move character |
| **Arrow Keys** | Shoot in direction |
| **R** | Restart game |

## What You'll Learn

This project teaches fundamental game development concepts:

### Core Game Development
- ✅ **Game Loop** - Update logic 60 times per second
- ✅ **Entity System** - Player, enemies, bullets
- ✅ **Input Handling** - Keyboard controls
- ✅ **Canvas Rendering** - 2D graphics with HTML5
- ✅ **Collision Detection** - AABB and circle collision algorithms

### Procedural Generation
- ✅ **Dungeon Generation** - Room-based level creation
- ✅ **Graph Traversal** - Connected room systems
- ✅ **Random Placement** - Enemy spawning

### AI & Behavior
- ✅ **Chaser AI** - Enemies that pursue the player
- ✅ **Shooter AI** - Ranged enemies with positioning
- ✅ **Cooldown Systems** - Attack rate limiting

### Game Design
- ✅ **Room Clearing** - Complete areas before progressing
- ✅ **Door Mechanics** - Lock/unlock based on room state
- ✅ **Player Feedback** - Visual indicators for game state

## Project Structure

```
crawler-1/
├── index.html      # Game container and UI
├── game.js         # All game logic (heavily commented)
├── TUTORIAL.md     # Comprehensive learning guide
└── README.md       # This file
```

## Learning Path

1. **Start Here**: Read through `TUTORIAL.md` for detailed explanations
2. **Play the Game**: Open `index.html` and try it out
3. **Read the Code**: Open `game.js` - every section is documented
4. **Experiment**: Modify values, add features, break things!
5. **Extend**: Try the ideas in the "Extending the Game" section

## Code Walkthrough

### Main Game Loop
```javascript
gameLoop() {
    this.update();  // Update all game logic
    this.draw();    // Render everything
    requestAnimationFrame(() => this.gameLoop());
}
```

### Procedural Generation
```javascript
class DungeonGenerator {
    generate() {
        // Create start room
        // Branch out in random directions
        // Connect rooms with doors
        // Populate with enemies
    }
}
```

### AI Behavior
```javascript
// Chaser: Always moves toward player
// Shooter: Maintains distance and fires projectiles
```

## Extending the Game

Want to keep learning? Try adding:

- **Power-ups** - Speed boosts, damage increases, health pickups
- **Different Weapons** - Shotgun (spread), laser (continuous), rocket (explosive)
- **Boss Fights** - Multi-phase encounters with unique patterns
- **Items & Inventory** - Collectibles that modify gameplay
- **Minimap** - Show dungeon layout
- **Particle Effects** - Explosions, hit effects, muzzle flash
- **Sound Effects** - Shooting, damage, door opening
- **Sprite Graphics** - Replace colored rectangles with images
- **More Enemy Types** - Tanks, snipers, swarmers
- **Room Hazards** - Spikes, pits, turrets

See `TUTORIAL.md` for code examples of each extension!

## Educational Goals

This project demonstrates that game development is:
- **Accessible** - No fancy engines required
- **Mathematical** - Vectors, collision, trigonometry in action
- **Creative** - Infinite possibilities for extension
- **Iterative** - Start simple, add complexity gradually

## Technologies Used

- **HTML5 Canvas** - 2D rendering
- **Vanilla JavaScript** - No frameworks or libraries
- **CSS3** - Basic styling
- **RequestAnimationFrame** - Smooth 60 FPS animation

## Inspiration

This game is inspired by:
- [Enter the Gungeon](https://enterthegungeon.com/)
- [The Binding of Isaac](https://bindingofisaac.com/)
- [Nuclear Throne](https://nuclearthrone.com/)

## Resources

- [TUTORIAL.md](TUTORIAL.md) - Complete learning guide
- [Game Programming Patterns](https://gameprogrammingpatterns.com/)
- [Red Blob Games](https://www.redblobgames.com/) - Interactive algorithm tutorials
- [MDN Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)

## License

MIT - Feel free to use this for learning, teaching, or as a base for your own projects!

## Contributing

This is an educational project! If you:
- Find bugs
- Have ideas for better teaching examples
- Want to add more tutorial content

Feel free to open an issue or submit a pull request.

---

**Happy Learning!** The best way to learn game development is to build games. Start experimenting, break things, and have fun!