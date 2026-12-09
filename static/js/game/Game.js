
/* =====================================================
   NEON SURVIVOR
   Integrated Game Engine
   Version 2.1
===================================================== */

import { Player } from "./Player.js";
import { Enemy } from "./Enemy.js";
import { Projectile } from "./Projectile.js";
import { Particle } from "./Particle.js";
import { Input } from "./Input.js";
import { Collision } from "./Collision.js";
import { World } from "./World.js";


export class Game {

    constructor() {

        // =================================================
        // 1. CANVAS
        // =================================================

        this.canvas = document.getElementById("game-canvas");

        if (!this.canvas) {
            throw new Error(
                "[NEON SURVIVOR] Canvas not found."
            );
        }

        this.ctx = this.canvas.getContext("2d", {
            alpha: false
        });

        if (!this.ctx) {
            throw new Error(
                "[NEON SURVIVOR] Canvas 2D unavailable."
            );
        }

        this.width = this.canvas.width;
        this.height = this.canvas.height;


        // =================================================
        // 2. GAME STATE
        // =================================================

        this.isRunning = false;
        this.isPaused = false;
        this.isGameOver = false;

        this.animationFrameId = null;
        this.lastFrameTime = 0;

        this.elapsedTime = 0;
        this.deltaTime = 0;

        this.fps = 0;
        this.frameCounter = 0;
        this.fpsTimer = 0;


        // =================================================
        // 3. GAME STATISTICS
        // =================================================

        this.score = 0;
        this.kills = 0;
        this.wave = 1;

        this.waveDuration = 25;


        // =================================================
        // 4. INPUT SYSTEM
        // =================================================

        this.input = new Input();

        this.input.setEnabled(false);


        // =================================================
        // 5. PLAYER
        // =================================================

        this.player = new Player(
            this.width,
            this.height,
            this.input
        );


        // =================================================
        // 6. WORLD
        // =================================================

        this.world = new World(
            this.width,
            this.height
        );


        // =================================================
        // 7. GAME ENTITIES
        // =================================================

        this.enemies = [];

        this.projectiles = [];

        this.particles = [];

        this.ambientParticles = [];


        // =================================================
        // 8. GAME SETTINGS
        // =================================================

        this.settings = {

            particles: true,

            sound: true,

            music: true

        };


        // =================================================
        // 9. COMBAT CONFIGURATION
        // =================================================

        this.fireCooldown = 0;

        this.fireInterval = 0.22;

        this.projectileSpeed = 650;

        this.projectileDamage = 25;

        this.spawnTimer = 1;

        this.maxEnemies = 28;

        this.maxParticles = 500;

        this.maxProjectiles = 100;


        // =================================================
        // 10. UI ELEMENTS
        // =================================================

        this.ui = {

            wave: document.getElementById("wave-value"),

            score: document.getElementById("score-value"),

            kills: document.getElementById("kills-value"),

            health: document.getElementById("health-value"),

            healthFill: document.getElementById("health-fill"),

            pauseOverlay: document.getElementById("pause-overlay"),

            gameOverOverlay: document.getElementById("gameover-overlay"),

            finalScore: document.getElementById("final-score"),

            finalWave: document.getElementById("final-wave"),

            touchControls: document.getElementById("touch-controls")

        };


        // =================================================
        // 11. INITIALIZATION
        // =================================================

        this.createAmbientParticles();

        this.loadSettings();

        this.registerEvents();

        this.updateHUD();


        console.log("--------------------------------");
        console.log(" NEON SURVIVOR ENGINE");
        console.log(" Player: INITIALIZED");
        console.log(" Input: INITIALIZED");
        console.log(" World: INITIALIZED");
        console.log(" Enemies: READY");
        console.log(" Projectiles: READY");
        console.log(" Particles: READY");
        console.log(" Collisions: READY");
        console.log("--------------------------------");

    }


    /* =====================================================
       12. EVENT REGISTRATION
    ===================================================== */

    registerEvents() {

        window.addEventListener(
            "neon:start",
            () => this.handleStart()
        );

        window.addEventListener(
            "neon:restart",
            () => this.handleRestart()
        );

        window.addEventListener(
            "neon:pause",
            () => this.pause()
        );

        window.addEventListener(
            "neon:resume",
            () => this.resume()
        );

        window.addEventListener(
            "neon:stop",
            () => this.stop()
        );

        window.addEventListener(
            "neon:settings-change",
            () => this.loadSettings()
        );

    }


    /* =====================================================
       13. SETTINGS
    ===================================================== */

    loadSettings() {

        try {

            const saved = localStorage.getItem(
                "neonSurvivorSettings"
            );

            if (saved) {

                const settings = JSON.parse(saved);

                this.settings.particles =
                    settings.particles !== false;

                this.settings.sound =
                    settings.sound !== false;

                this.settings.music =
                    settings.music !== false;

            }

            if (!this.settings.particles) {

                this.particles.length = 0;

            }

        } catch (error) {

            console.error(
                "[NEON SURVIVOR] Settings error:",
                error
            );

        }

    }


    /* =====================================================
       14. CREATE AMBIENT PARTICLES
    ===================================================== */

    createAmbientParticles() {

        this.ambientParticles = [];

        for (let i = 0; i < 85; i++) {

            this.ambientParticles.push({

                x: Math.random() * this.width,

                y: Math.random() * this.height,

                radius: Math.random() * 2 + 0.5,

                alpha: Math.random() * 0.45 + 0.1,

                speed: Math.random() * 12 + 5,

                phase: Math.random() * Math.PI * 2

            });

        }

    }


    /* =====================================================
       15. RESET GAME
    ===================================================== */

    reset() {

        this.elapsedTime = 0;

        this.deltaTime = 0;

        this.fps = 0;

        this.frameCounter = 0;

        this.fpsTimer = 0;


        // Reset statistics
        this.score = 0;

        this.kills = 0;

        this.wave = 1;


        // Reset player
        this.player.reset();


        // Reset game state
        this.isPaused = false;

        this.isGameOver = false;


        // Reset combat
        this.fireCooldown = 0;

        this.spawnTimer = 1;


        // Clear entities
        this.enemies = [];

        this.projectiles = [];

        this.particles = [];


        // Reset environment
        this.world.reset();

        this.createAmbientParticles();


        // Reset input
        this.input.releaseAll();


        // Reload settings
        this.loadSettings();


        // Hide overlays
        if (this.ui.gameOverOverlay) {

            this.ui.gameOverOverlay.hidden = true;

        }

        if (this.ui.pauseOverlay) {

            this.ui.pauseOverlay.hidden = true;

        }


        // Refresh interface
        this.updateHUD();


        console.log(
            "[NEON SURVIVOR] Game reset."
        );

    }


    /* =====================================================
       16. GAME INITIALIZATION
    ===================================================== */

    handleStart() {

        this.reset();

        this.start();

    }


    handleRestart() {

        this.stop();

        this.reset();

        this.start();

    }


    /* =====================================================
       17. START ENGINE
    ===================================================== */

    start() {

        if (this.isRunning) {
            return;
        }

        this.isRunning = true;

        this.isPaused = false;

        this.isGameOver = false;

        this.lastFrameTime = 0;

        this.input.setEnabled(true);

        this.animationFrameId = requestAnimationFrame(
            this.gameLoop.bind(this)
        );


        console.log(
            "[NEON SURVIVOR] Game started."
        );

    }


    /* =====================================================
       18. PAUSE GAME
    ===================================================== */

    pause() {

        if (!this.isRunning || this.isPaused) {
            return;
        }

        this.isPaused = true;

        this.input.setEnabled(false);

        this.stopAnimationFrame();


        console.log(
            "[NEON SURVIVOR] Game paused."
        );

    }


    /* =====================================================
       19. RESUME GAME
    ===================================================== */

    resume() {

        if (!this.isRunning || !this.isPaused) {
            return;
        }

        this.isPaused = false;

        this.lastFrameTime = 0;

        this.input.setEnabled(true);

        this.animationFrameId = requestAnimationFrame(
            this.gameLoop.bind(this)
        );


        console.log(
            "[NEON SURVIVOR] Game resumed."
        );

    }


    /* =====================================================
       20. STOP GAME
    ===================================================== */

    stop() {

        this.isRunning = false;

        this.isPaused = false;

        this.input.setEnabled(false);

        this.player.reset();

        this.stopAnimationFrame();


        if (this.ui.gameOverOverlay) {

            this.ui.gameOverOverlay.hidden = true;

        }


        console.log(
            "[NEON SURVIVOR] Game stopped."
        );

    }


    /* =====================================================
       21. CANCEL ANIMATION FRAME
    ===================================================== */

    stopAnimationFrame() {

        if (this.animationFrameId !== null) {

            cancelAnimationFrame(
                this.animationFrameId
            );

            this.animationFrameId = null;

        }

    }


    /* =====================================================
       22. MAIN GAME LOOP
    ===================================================== */

    gameLoop(timestamp) {

        if (!this.isRunning || this.isPaused) {
            return;
        }


        if (this.lastFrameTime === 0) {

            this.lastFrameTime = timestamp;

        }


        const frameDifference =
            timestamp - this.lastFrameTime;

        this.lastFrameTime = timestamp;


        // Prevent large time jumps
        this.deltaTime = Math.min(
            frameDifference / 1000,
            0.05
        );


        // Update systems
        this.update(this.deltaTime);


        if (!this.isRunning) {
            return;
        }


        // Render
        this.render(timestamp);


        // FPS
        this.calculateFPS(this.deltaTime);


        // Clear single-frame input states
        this.input.endFrame();


        // Next frame
        this.animationFrameId = requestAnimationFrame(
            this.gameLoop.bind(this)
        );

    }


    /* =====================================================
       23. MAIN UPDATE
    ===================================================== */

    update(deltaTime) {

        this.elapsedTime += deltaTime;


        // Wave progression
        this.updateWave();


        // World
        this.world.update(deltaTime);


        // Player
        this.player.update(deltaTime);


        // Shooting
        this.updateShooting(deltaTime);


        // Enemy management
        this.spawnEnemies(deltaTime);

        this.updateEnemies(deltaTime);


        // Projectile management
        this.updateProjectiles(deltaTime);


        // Collision detection
        this.handleProjectileCollisions();

        this.handlePlayerCollisions();


        // Visual effects
        if (this.settings.particles) {

            this.updateParticles(deltaTime);

            this.updateAmbientParticles(deltaTime);

        }


        // Update interface
        this.updateHUD();


        // Check defeat
        if (this.player.health <= 0) {

            this.endGame();

        }

    }


    /* =====================================================
       24. WAVE PROGRESSION
    ===================================================== */

    updateWave() {

        const currentWave =
            Math.floor(
                this.elapsedTime / 25
            ) + 1;


        if (currentWave !== this.wave) {

            this.wave = currentWave;

            console.log(
                `[NEON SURVIVOR] Wave ${this.wave} started.`
            );

        }

    }


    /* =====================================================
       25. SPAWN ENEMIES
    ===================================================== */

    spawnEnemies(deltaTime) {

        this.spawnTimer += deltaTime;


        const interval = Math.max(
            0.55,
            1.5 - (this.wave - 1) * 0.07
        );


        if (
            this.spawnTimer < interval ||
            this.enemies.length >= this.maxEnemies
        ) {
            return;
        }


        this.spawnTimer = 0;


        const position =
            this.getEnemySpawnPosition();

        const type =
            this.getEnemyType();


        const baseStats = {

            scout: {
                speed: 125,
                health: 35,
                damage: 8
            },

            basic: {
                speed: 85,
                health: 70,
                damage: 12
            },

            tank: {
                speed: 45,
                health: 180,
                damage: 22
            }

        };


        const stats = baseStats[type];


        const speedMultiplier =
            1 + (this.wave - 1) * 0.035;

        const healthMultiplier =
            1 + (this.wave - 1) * 0.12;


        const enemy = new Enemy(
            position.x,
            position.y,
            {

                type,

                speed:
                    stats.speed * speedMultiplier,

                health:
                    Math.round(
                        stats.health * healthMultiplier
                    ),

                damage:
                    Math.round(
                        stats.damage * speedMultiplier
                    )

            }
        );


        enemy.contactCooldown = 0;

        this.enemies.push(enemy);

    }


    /* =====================================================
       26. ENEMY SPAWN POSITION
    ===================================================== */

    getEnemySpawnPosition() {

        const margin = 48;

        const side = Math.floor(
            Math.random() * 4
        );


        switch (side) {

            case 0:

                return {

                    x: margin + Math.random() *
                        (this.width - margin * 2),

                    y: margin

                };


            case 1:

                return {

                    x: this.width - margin,

                    y: margin + Math.random() *
                        (this.height - margin * 2)

                };


            case 2:

                return {

                    x: margin + Math.random() *
                        (this.width - margin * 2),

                    y: this.height - margin

                };


            default:

                return {

                    x: margin,

                    y: margin + Math.random() *
                        (this.height - margin * 2)

                };

        }

    }


    /* =====================================================
       27. ENEMY TYPE
    ===================================================== */

    getEnemyType() {

        const random = Math.random();


        if (
            this.wave >= 3 &&
            random < 0.15
        ) {

            return "tank";

        }


        if (random < 0.4) {

            return "scout";

        }


        return "basic";

    }


    /* =====================================================
       28. UPDATE ENEMIES
    ===================================================== */

    updateEnemies(deltaTime) {

        for (const enemy of this.enemies) {

            enemy.contactCooldown = Math.max(
                0,
                (enemy.contactCooldown ?? 0) - deltaTime
            );


            enemy.update(
                deltaTime,
                this.player
            );

        }

    }


    /* =====================================================
       29. UPDATE SHOOTING
    ===================================================== */

    updateShooting(deltaTime) {

        this.fireCooldown = Math.max(
            0,
            this.fireCooldown - deltaTime
        );


        if (
            this.input.isActionDown() &&
            this.fireCooldown <= 0
        ) {

            this.fireProjectile();

            this.fireCooldown = this.fireInterval;

        }

    }


    /* =====================================================
       30. FIRE PROJECTILE
    ===================================================== */

    fireProjectile() {

        if (
            this.projectiles.length >= this.maxProjectiles
        ) {
            return;
        }


        const player = this.player;

        // Default direction: player facing
        let angle = player.angle - Math.PI / 2;


        // Find nearest enemy
        let nearestEnemy = null;

        let shortestDistance = Infinity;


        for (const enemy of this.enemies) {

            if (enemy.isDead) {
                continue;
            }

            const distance = Collision.distanceSquared(
                player,
                enemy
            );


            if (distance < shortestDistance) {

                shortestDistance = distance;

                nearestEnemy = enemy;

            }

        }


        // Automatic aiming
        if (nearestEnemy) {

            angle = Math.atan2(
                nearestEnemy.y - player.y,
                nearestEnemy.x - player.x
            );

        }


        // Projectile starting point
        const spawnDistance = player.radius + 7;

        const startX =
            player.x + Math.cos(angle) * spawnDistance;

        const startY =
            player.y + Math.sin(angle) * spawnDistance;


        // Create projectile
        const projectile = new Projectile(
            startX,
            startY,
            angle,
            {

                speed: this.projectileSpeed,

                damage: this.projectileDamage,

                radius: 5,

                color: "#00f5ff",

                lifetime: 2,

                trailLength: 22,

                owner: "player"

            }
        );


        this.projectiles.push(projectile);

    }


    /* =====================================================
       31. UPDATE PROJECTILES
    ===================================================== */

    updateProjectiles(deltaTime) {

        for (const projectile of this.projectiles) {

            projectile.update(deltaTime);


            if (
                projectile.isOutOfBounds(
                    this.width,
                    this.height
                )
            ) {

                projectile.destroy();

            }

        }


        this.projectiles = this.projectiles.filter(
            projectile => projectile.active
        );

    }


    /* =====================================================
       32. PROJECTILE COLLISIONS
    ===================================================== */

    handleProjectileCollisions() {

        for (const projectile of this.projectiles) {

            if (!projectile.active) {
                continue;
            }


            for (const enemy of this.enemies) {

                if (enemy.isDead) {
                    continue;
                }


                const hit = Collision.projectileCircle(
                    projectile,
                    enemy
                );


                if (!hit) {
                    continue;
                }


                // Destroy projectile
                projectile.destroy();


                // Apply damage
                const enemyKilled = enemy.takeDamage(
                    projectile.damage
                );


                // Create impact
                this.spawnImpact(
                    projectile.x,
                    projectile.y,
                    enemy.color
                );


                // Enemy eliminated
                if (enemyKilled) {

                    this.kills++;


                    const multiplier =
                        enemy.type === "tank" ? 3 :
                        enemy.type === "scout" ? 2 : 1;


                    this.score +=
                        100 * multiplier * this.wave;


                    this.spawnExplosion(
                        enemy.x,
                        enemy.y,
                        enemy.color
                    );

                }


                // One projectile can hit one enemy
                break;

            }

        }


        // Remove inactive projectiles
        this.projectiles = this.projectiles.filter(
            projectile => projectile.active
        );


        // Remove defeated enemies
        this.enemies = this.enemies.filter(
            enemy => !enemy.isDead
        );

    }


    /* =====================================================
       33. PLAYER COLLISIONS
    ===================================================== */

    handlePlayerCollisions() {

        for (const enemy of this.enemies) {

            if (
                enemy.isDead ||
                enemy.contactCooldown > 0
            ) {
                continue;
            }


            // The enemy stops slightly outside the
            // exact circle overlap. Include a small
            // contact tolerance for damage detection.

            const contactDistance =
                this.player.radius + enemy.radius + 3;


            const distanceSquared =
                Collision.distanceSquared(
                    this.player,
                    enemy
                );


            if (
                distanceSquared <=
                contactDistance * contactDistance
            ) {

                // Apply player damage
                const defeated = this.player.takeDamage(
                    enemy.damage
                );


                enemy.contactCooldown = 0.8;


                // Push player away
                const dx =
                    enemy.x - this.player.x;

                const dy =
                    enemy.y - this.player.y;

                const distance = Math.hypot(dx, dy);


                if (distance > 0.001) {

                    this.player.x -=
                        (dx / distance) * 16;

                    this.player.y -=
                        (dy / distance) * 16;

                    this.player.applyBoundaries();

                }


                // Impact effect
                this.spawnImpact(
                    this.player.x,
                    this.player.y,
                    "#ff526f"
                );


                this.updateHUD();


                if (defeated) {

                    this.endGame();

                    return;

                }

            }

        }

    }


    /* =====================================================
       34. UPDATE PARTICLES
    ===================================================== */

    updateParticles(deltaTime) {

        for (const particle of this.particles) {

            particle.update(deltaTime);

        }


        this.particles = this.particles.filter(
            particle => particle.active
        );

    }


    /* =====================================================
       35. UPDATE AMBIENT PARTICLES
    ===================================================== */

    updateAmbientParticles(deltaTime) {

        for (const particle of this.ambientParticles) {

            particle.y -=
                particle.speed * deltaTime;


            particle.alpha =
                0.2 +
                Math.abs(
                    Math.sin(
                        this.elapsedTime * 1.5 +
                        particle.phase
                    )
                ) * 0.35;


            if (particle.y < 0) {

                particle.y = this.height;

                particle.x =
                    Math.random() * this.width;

            }

        }

    }


    /* =====================================================
       36. SPAWN IMPACT
    ===================================================== */

    spawnImpact(x, y, color) {

        if (!this.settings.particles) {
            return;
        }


        for (let i = 0; i < 6; i++) {

            const angle =
                Math.random() * Math.PI * 2;


            const particle = new Particle(
                x,
                y,
                {

                    angle,

                    speed: 110 + Math.random() * 150,

                    size: 2 + Math.random() * 2,

                    color,

                    life: 0.25 + Math.random() * 0.3,

                    glow: 12,

                    friction: 2.5,

                    shape: "spark"

                }
            );


            this.addParticle(particle);

        }

    }


    /* =====================================================
       37. SPAWN EXPLOSION
    ===================================================== */

    spawnExplosion(x, y, color) {

        if (!this.settings.particles) {
            return;
        }


        // Expanding energy ring
        this.addParticle(
            new Particle(
                x,
                y,
                {

                    size: 25,

                    color,

                    life: 0.4,

                    glow: 20,

                    shape: "ring",

                    shrink: true,

                    friction: 0

                }
            )
        );


        // Explosion sparks
        for (let i = 0; i < 18; i++) {

            const angle =
                Math.random() * Math.PI * 2;

            const speed =
                90 + Math.random() * 220;


            const particle = new Particle(
                x,
                y,
                {

                    angle,

                    speed,

                    size: 2 + Math.random() * 3,

                    color,

                    life: 0.35 + Math.random() * 0.55,

                    glow: 15,

                    friction: 2,

                    gravity: 10,

                    shape: Math.random() > 0.5
                        ? "spark"
                        : "circle"

                }
            );


            this.addParticle(particle);

        }

    }


    /* =====================================================
       38. ADD PARTICLE
    ===================================================== */

    addParticle(particle) {

        if (
            this.particles.length >= this.maxParticles
        ) {

            this.particles.shift();

        }


        this.particles.push(particle);

    }


    /* =====================================================
       39. UPDATE HUD
    ===================================================== */

    updateHUD() {

        const health = this.player.health;

        const maxHealth = this.player.maxHealth;


        if (this.ui.wave) {

            this.ui.wave.textContent =
                String(this.wave).padStart(2, "0");

        }


        if (this.ui.score) {

            this.ui.score.textContent =
                String(this.score).padStart(6, "0");

        }


        if (this.ui.kills) {

            this.ui.kills.textContent =
                String(this.kills).padStart(3, "0");

        }


        if (this.ui.health) {

            this.ui.health.textContent =
                `${health} / ${maxHealth}`;

        }


        if (this.ui.healthFill) {

            const percentage =
                (health / maxHealth) * 100;


            this.ui.healthFill.style.width =
                `${percentage}%`;


            this.ui.healthFill.style.background =
                percentage <= 30
                    ? "linear-gradient(90deg, #ff2e55, #ff7184)"
                    : "linear-gradient(90deg, #18bc82, #75f5a9)";

        }

    }


    /* =====================================================
       40. GAME OVER
    ===================================================== */

    endGame() {

        if (!this.isRunning || this.isGameOver) {
            return;
        }


        this.isRunning = false;

        this.isPaused = false;

        this.isGameOver = true;


        // Disable controls
        this.input.setEnabled(false);


        // Stop animation
        this.stopAnimationFrame();


        // Display final score
        if (this.ui.finalScore) {

            this.ui.finalScore.textContent =
                String(this.score).padStart(6, "0");

        }


        if (this.ui.finalWave) {

            this.ui.finalWave.textContent =
                String(this.wave).padStart(2, "0");

        }


        // Hide other overlays
        if (this.ui.pauseOverlay) {

            this.ui.pauseOverlay.hidden = true;

        }

        if (this.ui.touchControls) {

            this.ui.touchControls.hidden = true;

        }


        // Show game over
        if (this.ui.gameOverOverlay) {

            this.ui.gameOverOverlay.hidden = false;

        }


        console.log("--------------------------------");

        console.log("[NEON SURVIVOR] GAME OVER");

        console.log("Score:", this.score);

        console.log("Kills:", this.kills);

        console.log("Wave:", this.wave);

        console.log("--------------------------------");

    }


    /* =====================================================
       41. FPS CALCULATION
    ===================================================== */

    calculateFPS(deltaTime) {

        this.frameCounter++;

        this.fpsTimer += deltaTime;


        if (this.fpsTimer >= 1) {

            this.fps = Math.round(
                this.frameCounter / this.fpsTimer
            );

            this.frameCounter = 0;

            this.fpsTimer = 0;

        }

    }


    /* =====================================================
       42. RENDER PIPELINE
    ===================================================== */

    render(timestamp = 0) {

        const ctx = this.ctx;


        // Clear canvas
        ctx.clearRect(
            0,
            0,
            this.width,
            this.height
        );


        // Background
        this.drawBackground();


        // Grid
        this.drawGrid();


        // Arena boundaries
        this.drawArena();


        // World
        this.world.draw(ctx);


        // Ambient particles
        if (this.settings.particles) {

            this.drawParticles();

        }


        // Projectiles
        this.drawProjectiles();


        // Enemies
        this.drawEnemies();


        // Combat effects
        if (this.settings.particles) {

            this.drawEffects();

        }


        // Player
        this.drawPlayer();


        // Information
        this.drawEnvironmentDetails();

    }


    /* =====================================================
       43. BACKGROUND
    ===================================================== */

    drawBackground() {

        const ctx = this.ctx;


        const gradient = ctx.createLinearGradient(
            0,
            0,
            this.width,
            this.height
        );


        gradient.addColorStop(0, "#080e1b");

        gradient.addColorStop(0.5, "#0a1221");

        gradient.addColorStop(1, "#090b18");


        ctx.fillStyle = gradient;

        ctx.fillRect(
            0,
            0,
            this.width,
            this.height
        );


        // Central illumination
        const glow = ctx.createRadialGradient(
            this.width / 2,
            this.height / 2,
            20,
            this.width / 2,
            this.height / 2,
            470
        );


        glow.addColorStop(
            0,
            "rgba(0, 180, 255, 0.10)"
        );

        glow.addColorStop(
            1,
            "rgba(0, 0, 0, 0)"
        );


        ctx.fillStyle = glow;

        ctx.fillRect(
            0,
            0,
            this.width,
            this.height
        );

    }


    /* =====================================================
       44. GRID
    ===================================================== */

    drawGrid() {

        const ctx = this.ctx;

        const gridSize = 64;


        ctx.save();

        ctx.strokeStyle = "rgba(0, 210, 255, 0.055)";

        ctx.lineWidth = 1;


        // Vertical lines
        for (
            let x = 0;
            x <= this.width;
            x += gridSize
        ) {

            ctx.beginPath();

            ctx.moveTo(x, 0);

            ctx.lineTo(x, this.height);

            ctx.stroke();

        }


        // Horizontal lines
        for (
            let y = 0;
            y <= this.height;
            y += gridSize
        ) {

            ctx.beginPath();

            ctx.moveTo(0, y);

            ctx.lineTo(this.width, y);

            ctx.stroke();

        }


        ctx.restore();

    }


    /* =====================================================
       45. ARENA BOUNDARIES
    ===================================================== */

    drawArena() {

        const ctx = this.ctx;

        const margin = 28;


        ctx.save();


        // Outer border
        ctx.strokeStyle =
            "rgba(0, 245, 255, 0.45)";

        ctx.lineWidth = 2;

        ctx.shadowColor = "#00f5ff";

        ctx.shadowBlur = 12;


        ctx.strokeRect(
            margin,
            margin,
            this.width - margin * 2,
            this.height - margin * 2
        );


        // Inner border
        ctx.shadowBlur = 0;

        ctx.strokeStyle =
            "rgba(0, 245, 255, 0.08)";

        ctx.lineWidth = 1;


        ctx.strokeRect(
            margin + 9,
            margin + 9,
            this.width - margin * 2 - 18,
            this.height - margin * 2 - 18
        );


        ctx.restore();

    }


    /* =====================================================
       46. AMBIENT PARTICLES
    ===================================================== */

    drawParticles() {

        const ctx = this.ctx;

        ctx.save();


        for (const particle of this.ambientParticles) {

            ctx.globalAlpha = particle.alpha;

            ctx.fillStyle = "#00eaff";


            ctx.beginPath();

            ctx.arc(
                particle.x,
                particle.y,
                particle.radius,
                0,
                Math.PI * 2
            );

            ctx.fill();

        }


        ctx.restore();

    }


    /* =====================================================
       47. PROJECTILE RENDERING
    ===================================================== */

    drawProjectiles() {

        for (const projectile of this.projectiles) {

            projectile.draw(this.ctx);

        }

    }


    /* =====================================================
       48. ENEMY RENDERING
    ===================================================== */

    drawEnemies() {

        for (const enemy of this.enemies) {

            enemy.draw(this.ctx);

        }

    }


    /* =====================================================
       49. EFFECT RENDERING
    ===================================================== */

    drawEffects() {

        for (const particle of this.particles) {

            particle.draw(this.ctx);

        }

    }


    /* =====================================================
       50. PLAYER RENDERING
    ===================================================== */

    drawPlayer() {

        this.player.draw(this.ctx);

    }


    /* =====================================================
       51. ENVIRONMENT DETAILS
    ===================================================== */

    drawEnvironmentDetails() {

        const ctx = this.ctx;

        ctx.save();

        ctx.globalAlpha = 0.7;

        ctx.font = "11px monospace";

        ctx.textAlign = "left";


        // Sector information
        ctx.fillStyle = "#00dff5";

        ctx.fillText(
            "SECTOR 07 // NEO CITY",
            48,
            55
        );


        ctx.fillStyle = "#76859f";

        ctx.fillText(
            `WAVE ${String(this.wave).padStart(2, "0")} // SURVIVAL ACTIVE`,
            48,
            73
        );


        // Engine information
        ctx.textAlign = "right";

        ctx.fillStyle = "#00dff5";

        ctx.fillText(
            `ENGINE FPS: ${this.fps}`,
            this.width - 48,
            55
        );


        ctx.fillStyle = "#76859f";

        ctx.fillText(
            `TIME: ${Math.floor(this.elapsedTime)}s`,
            this.width - 48,
            73
        );


        ctx.fillStyle = "#ff526f";

        ctx.fillText(
            `HOSTILES: ${this.enemies.length}`,
            this.width - 48,
            this.height - 43
        );


        ctx.restore();

    }


    /* =====================================================
       52. DESTROY ENGINE
    ===================================================== */

    destroy() {

        this.stop();

        this.input.destroy();

        this.enemies = [];

        this.projectiles = [];

        this.particles = [];

        this.ambientParticles = [];


        console.log(
            "[NEON SURVIVOR] Engine destroyed."
        );

    }

}
