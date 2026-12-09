
/* =====================================================
   NEON SURVIVOR
   Player Controller
   Version 2.0
===================================================== */

export class Player {

    constructor(width, height, input) {

        // =================================================
        // 1. ARENA DIMENSIONS
        // =================================================

        this.width = width;
        this.height = height;

        this.margin = 28;


        // =================================================
        // 2. INPUT SYSTEM
        // =================================================

        if (
            !input ||
            typeof input.getMovementVector !== "function"
        ) {
            throw new Error(
                "[NEON SURVIVOR] Player requires a valid Input instance."
            );
        }

        this.input = input;


        // =================================================
        // 3. PLAYER POSITION
        // =================================================

        this.x = width / 2;
        this.y = height / 2;


        // =================================================
        // 4. PLAYER ATTRIBUTES
        // =================================================

        this.radius = 17;

        this.speed = 300;

        this.angle = 0;

        this.maxHealth = 100;

        this.health = this.maxHealth;


        // =================================================
        // 5. ANIMATION
        // =================================================

        this.elapsedTime = 0;

        this.isMoving = false;

        this.movementIntensity = 0;


        console.log(
            "[NEON SURVIVOR] Player initialized."
        );

    }


    /* =====================================================
       1. PLAYER UPDATE
    ===================================================== */

    update(deltaTime) {

        if (
            !Number.isFinite(deltaTime) ||
            deltaTime <= 0
        ) {
            return;
        }

        // Update animation timer
        this.elapsedTime += deltaTime;


        // Get movement from centralized Input system
        const movement = this.input.getMovementVector();

        const dx = movement.x;
        const dy = movement.y;


        // Check movement
        this.isMoving = dx !== 0 || dy !== 0;

        // Smooth movement intensity
        const targetIntensity = this.isMoving ? 1 : 0;

        this.movementIntensity += (
            targetIntensity - this.movementIntensity
        ) * Math.min(1, deltaTime * 10);


        // Stop here if player is idle
        if (!this.isMoving) {
            return;
        }


        // Apply movement
        this.x += dx * this.speed * deltaTime;

        this.y += dy * this.speed * deltaTime;


        // Rotate towards movement direction
        this.angle = Math.atan2(
            dy,
            dx
        ) + Math.PI / 2;


        // Keep player inside arena
        this.applyBoundaries();

    }


    /* =====================================================
       2. ARENA BOUNDARIES
    ===================================================== */

    applyBoundaries() {

        const minX =
            this.margin + this.radius + 10;

        const maxX =
            this.width - this.margin - this.radius - 10;

        const minY =
            this.margin + this.radius + 10;

        const maxY =
            this.height - this.margin - this.radius - 10;


        this.x = Math.max(
            minX,
            Math.min(maxX, this.x)
        );


        this.y = Math.max(
            minY,
            Math.min(maxY, this.y)
        );

    }


    /* =====================================================
       3. RESET PLAYER
    ===================================================== */

    reset() {

        this.x = this.width / 2;

        this.y = this.height / 2;

        this.angle = 0;

        this.elapsedTime = 0;

        this.isMoving = false;

        this.movementIntensity = 0;

        this.health = this.maxHealth;

        // Clear previous input states
        this.input.releaseAll();

    }


    /* =====================================================
       4. RECEIVE DAMAGE
    ===================================================== */

    takeDamage(amount) {

        if (
            !Number.isFinite(amount) ||
            amount <= 0
        ) {
            return false;
        }

        this.health = Math.max(
            0,
            this.health - amount
        );

        return this.health <= 0;

    }


    /* =====================================================
       5. HEAL PLAYER
    ===================================================== */

    heal(amount) {

        if (
            !Number.isFinite(amount) ||
            amount <= 0
        ) {
            return;
        }

        this.health = Math.min(
            this.maxHealth,
            this.health + amount
        );

    }


    /* =====================================================
       6. PLAYER RENDERING
    ===================================================== */

    draw(ctx) {

        const pulse = Math.sin(
            this.elapsedTime * 4
        ) * 2;

        // Movement animation
        const movementEffect =
            this.movementIntensity * 2;

        ctx.save();

        ctx.translate(
            this.x,
            this.y
        );

        ctx.rotate(this.angle);


        // ================================================
        // OUTER ENERGY CIRCLE
        // ================================================

        ctx.beginPath();

        ctx.arc(
            0,
            0,
            this.radius + 9 + pulse + movementEffect,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle =
            "rgba(0, 245, 255, 0.4)";

        ctx.lineWidth = 2;

        ctx.stroke();


        // ================================================
        // PLAYER SHADOW / GLOW
        // ================================================

        ctx.shadowColor = "#00f5ff";

        ctx.shadowBlur = 25;


        // ================================================
        // PLAYER BODY
        // ================================================

        ctx.beginPath();

        ctx.moveTo(
            0,
            -this.radius
        );

        ctx.lineTo(
            this.radius,
            0
        );

        ctx.lineTo(
            0,
            this.radius
        );

        ctx.lineTo(
            -this.radius,
            0
        );

        ctx.closePath();


        // Energy gradient
        const gradient = ctx.createLinearGradient(
            -this.radius,
            -this.radius,
            this.radius,
            this.radius
        );

        gradient.addColorStop(
            0,
            "#00f5ff"
        );

        gradient.addColorStop(
            1,
            "#276aff"
        );


        ctx.fillStyle = gradient;

        ctx.fill();


        // ================================================
        // INTERNAL ENERGY CORE
        // ================================================

        ctx.shadowBlur = 0;

        ctx.beginPath();

        ctx.arc(
            0,
            0,
            4,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#ffffff";

        ctx.fill();


        // Restore canvas state
        ctx.restore();

    }


    /* =====================================================
       7. PLAYER INFORMATION
    ===================================================== */

    getInformation() {

        return {

            x: this.x,

            y: this.y,

            radius: this.radius,

            speed: this.speed,

            angle: this.angle,

            health: this.health,

            maxHealth: this.maxHealth,

            isMoving: this.isMoving

        };

    }

}
