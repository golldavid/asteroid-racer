/**
 * ASTEROID RACER - Space-themed browser game
 * 
 * A 2D arcade-style game where players pilot a spaceship to:
 * - Collect red energy cores for points
 * - Avoid or destroy gray asteroids with laser cannon
 * - Survive as long as possible with 3-strike system
 * 
 * Controls:
 * - Left/Right Arrow Keys: Move spaceship
 * - Spacebar: Shoot laser cannon
 * 
 * Game Over Conditions:
 * - Miss 3 energy cores
 * - Hit by 3 asteroids
 * 
 * Goal:
 * - Survive as long as possible.
 */

// ====================================================================
// CANVAS AND GAME INITIALIZATION
// ====================================================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

canvas.width = 500;
canvas.height = 600;

// ====================================================================
// GAME OBJECTS AND STATE
// ====================================================================

// Spaceship configuration
let spaceship = {
    width: 100,          // Visual width of triangle spaceship
    height: 30,          // Visual height of triangle spaceship
    speed: 20,           // Movement speed in pixels per frame
    x: canvas.width / 2 - 100 / 2,  // Centered horizontally
    y: canvas.height - 30 - 20       // Positioned near bottom with margin
};

// Game objects arrays
let objects = [];        // Falling asteroids and energy cores
let explosions = [];     // Orange explosions from laser hits
let shipHitEffects = []; // Orange lightning effects from asteroid hits
let energyCollectEffects = []; // Green sparkle effects from energy collection
let missEffects = [];    // Red "MISSED!" text effects
let lasers = [];         // Green laser projectiles

// Game state variables
let score = 0;                    // Energy cores collected
let misses = 0;                   // Energy cores missed (max 3)
let asteroidHits = 0;             // Asteroid collisions with ship (max 3)
let asteroidsDestroyed = 0;       // Asteroids destroyed by lasers
let objectSpeed = 5;              // Speed of falling objects
let maxObjectSpeed = 13;          // Maximum falling speed
let increaseSpeedThreshold = 10;  // Increase speed every X cores collected
let percentageAsteroids = 0.2;    // 20% chance to spawn asteroid vs energy core
let gameState = 'playing';        // Current game state: 'playing' or 'gameOver'

// ====================================================================
// INPUT HANDLING
// ====================================================================

// Key state tracking for smooth movement
let keys = {
    left: false,   // Left arrow key
    right: false,  // Right arrow key
    space: false   // Spacebar for laser shooting
};

// ====================================================================
// OBJECT SPAWNING
// ====================================================================

/**
 * Spawns a new falling object (asteroid or energy core)
 * Randomly determines type based on percentageAsteroids
 */
function spawnObject() {
    // Random X position with margin for larger asteroids
    const x = Math.random() * (canvas.width - 40) + 20;
    
    // Determine object type: asteroid (20%) or energy core (80%)
    const isAsteroid = Math.random() < percentageAsteroids;
    
    // Set size based on type: asteroids are 3x larger than energy cores
    const radius = isAsteroid ? 30 : 10;

    // Add new object to game world
    objects.push({ 
        x: x, 
        y: 0, 
        radius: radius, 
        isAsteroid: isAsteroid 
    });
}

// ====================================================================
// RENDERING FUNCTIONS
// ====================================================================

/**
 * Draws the space-themed background with gradient and stars
 */
function drawSpaceBackground() {
    // Create deep space gradient from dark blue to black
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#001122');   // Dark blue at top
    gradient.addColorStop(0.5, '#000511'); // Darker blue in middle
    gradient.addColorStop(1, '#000000');   // Black at bottom
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw distant stars with varying sizes
    ctx.fillStyle = 'white';
    for (let i = 0; i < 50; i++) {
        // Pseudo-random but consistent positions using modulo
        const x = (i * 73) % canvas.width;
        const y = (i * 67) % canvas.height;
        const size = (i % 3) + 1; // Stars of different sizes (1-3)
        
        ctx.beginPath();
        ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Add brighter accent stars
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let i = 0; i < 20; i++) {
        const x = (i * 97) % canvas.width;
        const y = (i * 83) % canvas.height;
        
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
    }
}

/**
 * Draws the player's spaceship as an upward-facing triangle with engine flames
 */
function drawSpaceship() {
    // Draw main spaceship body as blue triangle
    ctx.fillStyle = '#4A90E2';
    ctx.beginPath();
    
    // Triangle pointing upward (nose at top, base at bottom)
    ctx.moveTo(spaceship.x + spaceship.width / 2, spaceship.y);           // Top point
    ctx.lineTo(spaceship.x, spaceship.y + spaceship.height);              // Bottom left
    ctx.lineTo(spaceship.x + spaceship.width, spaceship.y + spaceship.height); // Bottom right
    ctx.closePath();
    ctx.fill();
    
    // Add silver outline for definition
    ctx.strokeStyle = '#87CEEB';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw engine flames at the back (bottom) with varying heights
    ctx.fillStyle = '#FF6B35'; // Orange flame color
    
    // Left engine flame
    ctx.beginPath();
    ctx.moveTo(spaceship.x + 20, spaceship.y + spaceship.height);
    ctx.lineTo(spaceship.x + 25, spaceship.y + spaceship.height + 12);
    ctx.lineTo(spaceship.x + 30, spaceship.y + spaceship.height);
    ctx.fill();
    
    // Left-center engine flame (taller)
    ctx.beginPath();
    ctx.moveTo(spaceship.x + 35, spaceship.y + spaceship.height);
    ctx.lineTo(spaceship.x + 40, spaceship.y + spaceship.height + 15);
    ctx.lineTo(spaceship.x + 45, spaceship.y + spaceship.height);
    ctx.fill();
    
    // Right-center engine flame (taller)
    ctx.beginPath();
    ctx.moveTo(spaceship.x + 50, spaceship.y + spaceship.height);
    ctx.lineTo(spaceship.x + 55, spaceship.y + spaceship.height + 15);
    ctx.lineTo(spaceship.x + 60, spaceship.y + spaceship.height);
    ctx.fill();
    
    // Right engine flame
    ctx.beginPath();
    ctx.moveTo(spaceship.x + 65, spaceship.y + spaceship.height);
    ctx.lineTo(spaceship.x + 70, spaceship.y + spaceship.height + 12);
    ctx.lineTo(spaceship.x + 75, spaceship.y + spaceship.height);
    ctx.fill();
    
    // Draw blue laser cannon at the tip of the spaceship
    ctx.fillStyle = '#4A90E2';
    ctx.fillRect(spaceship.x + spaceship.width / 2 - 2, spaceship.y - 5, 4, 8);
}

/**
 * Draws all falling objects (asteroids and energy cores)
 */
function drawObjects() {
    objects.forEach(obj => {
        ctx.beginPath();
        ctx.arc(obj.x, obj.y, obj.radius, 0, Math.PI * 2);
        
        if (obj.isAsteroid) {
            // Gray rocky asteroid with texture
            ctx.fillStyle = '#666666';
            ctx.fill();
            
            // Add texture lines to simulate rocky surface
            ctx.strokeStyle = '#999999';
            ctx.lineWidth = 1;
            ctx.stroke();
        } else {
            // Glowing red energy core
            ctx.fillStyle = '#FF3333';
            ctx.fill();
            
            // Add glow effect for energy cores
            ctx.shadowColor = '#FF3333';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0; // Reset shadow for other elements
        }
    });
}

/**
 * Draws orange explosion effects when lasers destroy asteroids
 */
function drawExplosions() {
    explosions.forEach(explosion => {
        // Outer orange explosion circle
        ctx.fillStyle = `rgba(255, 165, 0, ${explosion.opacity})`;
        ctx.beginPath();
        ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner bright white core
        ctx.fillStyle = `rgba(255, 255, 255, ${explosion.opacity * 0.8})`;
        ctx.beginPath();
        ctx.arc(explosion.x, explosion.y, explosion.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
    });
}

/**
 * Draws orange lightning effects when asteroids hit the spaceship
 */
function drawShipHitEffects() {
    shipHitEffects.forEach(effect => {
        // Main orange damage circle
        ctx.fillStyle = `rgba(255, 165, 0, ${effect.opacity})`;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Animated jagged lightning bolts radiating outward
        ctx.strokeStyle = `rgba(255, 200, 100, ${effect.opacity * 0.8})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            // Animate bolt length with sine wave
            const length = effect.radius * (0.8 + Math.sin(effect.frame * 0.3 + i) * 0.3);
            const startX = effect.x + Math.cos(angle) * effect.radius * 0.3;
            const startY = effect.y + Math.sin(angle) * effect.radius * 0.3;
            const endX = effect.x + Math.cos(angle) * length;
            const endY = effect.y + Math.sin(angle) * length;
            
            ctx.moveTo(startX, startY);
            ctx.lineTo(endX, endY);
        }
        ctx.stroke();
        
        // Bright white flash at center
        ctx.fillStyle = `rgba(255, 255, 255, ${effect.opacity * 0.6})`;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius * 0.3, 0, Math.PI * 2);
        ctx.fill();
    });
}

/**
 * Draws blue sparkle effects when energy is collected
 */
function drawEnergyCollectEffects() {
    energyCollectEffects.forEach(effect => {
        // Main blue sparkle burst with multiple layers
        ctx.fillStyle = `rgba(100, 150, 255, ${effect.opacity})`;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius * 0.7, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw animated sparkle lines radiating outward
        ctx.strokeStyle = `rgba(150, 200, 255, ${effect.opacity})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 + effect.frame * 0.1;
            const length = effect.radius * 0.8;
            const x1 = effect.x + Math.cos(angle) * length * 0.3;
            const y1 = effect.y + Math.sin(angle) * length * 0.3;
            const x2 = effect.x + Math.cos(angle) * length;
            const y2 = effect.y + Math.sin(angle) * length;
            
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
        }
        ctx.stroke();
        
        // Bright white sparkle core
        ctx.fillStyle = `rgba(255, 255, 255, ${effect.opacity})`;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius * 0.3, 0, Math.PI * 2);
        ctx.fill();
    });
}

/**
 * Draws red "MISSED!" text when energy cores reach the bottom
 */
function drawMissEffects() {
    missEffects.forEach(effect => {
        // Draw red fading text for missed energy cores
        ctx.fillStyle = `rgba(255, 50, 50, ${effect.opacity})`;
        ctx.font = `${effect.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText('MISSED!', effect.x, effect.y);
        ctx.textAlign = 'start';
    });
}

// ============ UPDATE FUNCTIONS ============

/**
 * Updates spaceship position based on keyboard input
 */
/**
 * Updates spaceship position based on keyboard input
 */
function updateSpaceship() {
    if (gameState === 'playing') {
        // Move left if left arrow is pressed and spaceship is not at left edge
        if (keys.left && spaceship.x > 0) {
            spaceship.x -= spaceship.speed;
        }
        // Move right if right arrow is pressed and spaceship is not at right edge
        if (keys.right && spaceship.x < canvas.width - spaceship.width) {
            spaceship.x += spaceship.speed;
        }
    }
}

/**
 * Updates falling objects positions and handles objects that reach the bottom
 */
/**
 * Updates falling objects positions and handles objects that reach the bottom
 */
function updateObjects() {
    for (let i = objects.length - 1; i >= 0; i--) {
        // Move object downward at current speed
        objects[i].y += objectSpeed;
        
        // Remove objects that reach the bottom of the screen
        if (objects[i].y > canvas.height) {
            const obj = objects[i];
            
            // Only count as miss if it's an energy core (not an asteroid)
            // Missing asteroids is good - no penalty!
            if (!obj.isAsteroid) {
                misses++;
                
                // Create miss effect for energy cores
                missEffects.push({
                    x: obj.x,
                    y: canvas.height - 50,
                    opacity: 1.0,
                    size: 16
                });
            }
            
            objects.splice(i, 1);
        }
    }
}

/**
 * Updates laser positions and handles laser-asteroid collisions
 */
/**
 * Updates laser positions and handles laser-asteroid collisions
 */
function updateLasers() {
    for (let i = lasers.length - 1; i >= 0; i--) {
        const laser = lasers[i];
        laser.y -= 10; // Move laser upward
        
        // Remove laser if it goes off screen top
        if (laser.y < 0) {
            lasers.splice(i, 1);
            continue;
        }
        
        // Check collision with asteroids (only destroy asteroids, not energy cores)
        for (let j = objects.length - 1; j >= 0; j--) {
            const object = objects[j];
            if (object.isAsteroid &&
                laser.x < object.x + object.radius &&
                laser.x + laser.width > object.x - object.radius &&
                laser.y < object.y + object.radius &&
                laser.y + laser.height > object.y - object.radius) {
                
                // Create explosion effect at asteroid position
                explosions.push({
                    x: object.x,
                    y: object.y,
                    radius: 5,
                    opacity: 1.0
                });
                
                // Remove both laser and asteroid
                lasers.splice(i, 1);
                objects.splice(j, 1);
                
                // Increase asteroids destroyed counter
                asteroidsDestroyed++;
                break;
            }
        }
    }
}

/**
 * Draws green laser projectiles
 */
function drawLasers() {
    ctx.fillStyle = '#00FF00'; // Bright green color
    for (const laser of lasers) {
        ctx.fillRect(laser.x, laser.y, laser.width, laser.height);
    }
}

/**
 * Updates explosion animations by expanding radius and fading opacity
 */
/**
 * Updates explosion animations by expanding radius and fading opacity
 */
function updateExplosions() {
    for (let i = explosions.length - 1; i >= 0; i--) {
        explosions[i].radius += 2; // Expand explosion
        explosions[i].opacity -= 0.05; // Fade out
        
        // Remove explosion when it becomes invisible
        if (explosions[i].opacity <= 0) {
            explosions.splice(i, 1);
        }
    }
}

/**
 * Updates ship hit effects by expanding and fading them
 */
function updateShipHitEffects() {
    for (let i = shipHitEffects.length - 1; i >= 0; i--) {
        shipHitEffects[i].radius += 3; // Expand effect
        shipHitEffects[i].opacity -= 0.08; // Fade out
        shipHitEffects[i].frame++; // Advance animation frame
        
        // Remove effect when it becomes invisible
        if (shipHitEffects[i].opacity <= 0) {
            shipHitEffects.splice(i, 1);
        }
    }
}

/**
 * Updates energy collection effects by expanding and fading them
 */
function updateEnergyCollectEffects() {
    for (let i = energyCollectEffects.length - 1; i >= 0; i--) {
        energyCollectEffects[i].radius += 1; // Expand effect
        energyCollectEffects[i].opacity -= 0.06; // Fade out
        energyCollectEffects[i].frame++; // Advance animation frame
        
        // Remove effect when it becomes invisible
        if (energyCollectEffects[i].opacity <= 0) {
            energyCollectEffects.splice(i, 1);
        }
    }
}

/**
 * Updates miss effects by fading and floating them upward
 */
function updateMissEffects() {
    for (let i = missEffects.length - 1; i >= 0; i--) {
        missEffects[i].opacity -= 0.02; // Fade out
        missEffects[i].y -= 1; // Float upward
        missEffects[i].size += 0.5; // Grow slightly
        
        // Remove effect when it becomes invisible
        if (missEffects[i].opacity <= 0) {
            missEffects.splice(i, 1);
        }
    }
}

// ============ COLLISION DETECTION ============

/**
 * Detects collisions between spaceship and falling objects
 * Handles both asteroid hits (damage) and energy collection (points)
 */
function detectCollision() {
    for (let i = objects.length - 1; i >= 0; i--) {
        const obj = objects[i];
        
        // Check collision using radius-based detection for better accuracy
        if (obj.y + obj.radius >= spaceship.y && 
            obj.y - obj.radius <= spaceship.y + spaceship.height &&
            obj.x + obj.radius >= spaceship.x && 
            obj.x - obj.radius <= spaceship.x + spaceship.width) {
            
            if (obj.isAsteroid) {
                // Asteroid collision - create orange damage effect
                shipHitEffects.push({
                    x: obj.x,
                    y: obj.y,
                    radius: 8,
                    opacity: 1.0,
                    frame: 0
                });
                
                // Increment asteroid hit counter
                asteroidHits++;
                scoreElement.textContent = score;
            } else {
                // Energy core collected - award points
                score++;
                scoreElement.textContent = score;
                
                // Create blue sparkle collection effect
                energyCollectEffects.push({
                    x: obj.x,
                    y: obj.y,
                    radius: 5,
                    opacity: 1.0,
                    frame: 0
                });

                // Progressive difficulty: increase speed every increaseSpeedThreshold points
                if (score % increaseSpeedThreshold === 0) {
                    objectSpeed = Math.min(objectSpeed + 1, maxObjectSpeed);
                }
            }
            
            // Remove the collected object
            objects.splice(i, 1);
        }
    }
}

// ============ GAME LOGIC ============

/**
 * Updates and displays game status information
 */
/**
 * Updates and displays game status information
 */
function updateScore() {
    ctx.fillStyle = 'white';
    ctx.font = '16px Arial';
    ctx.fillText('Energy Cores Missed: ' + misses + '/3', 10, 25);
    ctx.fillText('Asteroid Hits: ' + asteroidHits + '/3', 10, 45);
}

/**
 * Handles game over conditions and displays end screen
 */
/**
 * Handles game over conditions and displays end screen
 */
function gameOver() {
    // Check for game over conditions (3 strikes system)
    if (misses >= 3 || asteroidHits >= 3) {
        // Draw semi-transparent overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Display game over text
        ctx.fillStyle = 'white';
        ctx.font = '36px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 40);
        
        // Display reason for game over
        ctx.font = '20px Arial';
        if (misses >= 3) {
            ctx.fillText('You missed too many energy cores!', canvas.width / 2, canvas.height / 2);
        } else if (asteroidHits >= 3) {
            ctx.fillText('You were hit by too many asteroids!', canvas.width / 2, canvas.height / 2);
        }

        // Show final statistics
        ctx.font = '20px Arial';
        ctx.fillText('Energy Cores Collected: ' + score, canvas.width / 2, canvas.height / 2 + 40);
        ctx.fillText('Press SPACE to launch new ship', canvas.width / 2, canvas.height / 2 + 80);
        
        ctx.textAlign = 'start';
        return true;
    }
    return false;
}

/**
 * Resets all game variables to initial state for a new game
 */
/**
 * Resets all game variables to initial state for a new game
 */
function resetGame() {
    // Reset all counters and stats
    score = 0;
    misses = 0;
    asteroidHits = 0;
    asteroidsDestroyed = 0;
    objectSpeed = 5;
    
    // Clear all game object arrays
    objects = [];
    explosions = [];
    shipHitEffects = [];
    energyCollectEffects = [];
    missEffects = [];
    lasers = [];
    
    // Reset spaceship position
    spaceship.x = canvas.width / 2 - spaceship.width / 2;
    scoreElement.textContent = score;
}

/**
 * Main game loop - updates and renders all game elements
 */
function update() {
    // Clear the canvas for the new frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (gameState === 'playing') {
        // Update all game systems
        drawSpaceBackground();
        updateSpaceship();
        updateObjects();
        updateLasers();
        updateExplosions();
        updateShipHitEffects();
        updateEnergyCollectEffects();
        updateMissEffects();
        
        // Render all game elements
        drawSpaceship();
        drawObjects();
        drawLasers();
        drawExplosions();
        drawShipHitEffects();
        drawEnergyCollectEffects();
        drawMissEffects();
        
        // Handle game logic
        detectCollision();
        updateScore();
        
        // Check for game over conditions
        if (gameOver()) {
            gameState = 'gameOver';
        }
    } else if (gameState === 'gameOver') {
        // Show game over screen
        drawSpaceBackground();
        gameOver();
    }
    
    // Continue the game loop
    requestAnimationFrame(update);
}

// ============ EVENT HANDLERS ============

/**
 * Handles keyboard input for player controls
 */
document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
        keys.left = true;
    } else if (event.key === 'ArrowRight') {
        keys.right = true;
    } else if (event.key === ' ' && gameState === 'playing') {
        // Fire laser cannon
        keys.space = true;
        lasers.push({
            x: spaceship.x + spaceship.width / 2 - 2, // Center laser on spaceship
            y: spaceship.y - 5,
            width: 4,
            height: 12
        });
    } else if (gameState === 'gameOver' && event.key === ' ') {
        // Restart game
        resetGame();
        gameState = 'playing';
    }
});

/**
 * Handles key release events to stop player movement
 */
document.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft') {
        keys.left = false;
    } else if (event.key === 'ArrowRight') {
        keys.right = false;
    } else if (event.key === ' ') {
        keys.space = false;
    }
});

// ============ GAME INITIALIZATION ============

// Start object spawning at 600ms intervals for challenging gameplay
setInterval(spawnObject, 600);

// Begin the main game loop
update();