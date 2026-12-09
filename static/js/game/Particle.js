
/* =====================================================
   NEON SURVIVOR
   Particle Effects System
   Version 1.0
===================================================== */

export class Particle {

    constructor(x, y, options = {}) {

        // =================================================
        // 1. POSITION
        // =================================================

        this.x = x;
        this.y = y;

        this.previousX = x;
        this.previousY = y;


        // =================================================
        // 2. MOVEMENT
        // =================================================

        const angle = options.angle ?? Math.random() * Math.PI * 2;

        const speed = options.speed ?? 100;

        this.vx = options.vx ?? Math.cos(angle) * speed;
        this.vy = options.vy ?? Math.sin(angle) * speed;

        this.gravity = options.gravity ?? 0;

        this.friction = options.friction ?? 0.8;


        // =================================================
        // 3. APPEARANCE
        // =================================================

        this.size = options.size ?? 4;

        this.initialSize = this.size;

        this.color = options.color ?? "#00f5ff";

        this.glow = options.glow ?? 12;

        this.shape = options.shape ?? "circle";


        // =================================================
        // 4. LIFETIME
        // =================================================

        this.maxLife = options.life ?? 0.7;

        this.life = this.maxLife;

        this.alpha = 1;

        this.fade = options.fade !== false;

        this.shrink = options.shrink !== false;


        // =================================================
        // 5. ROTATION
        // =================================================

        this.rotation = options.rotation ?? 0;

        this.rotationSpeed = options.rotationSpeed ?? 0;

        this.length = options.length ?? 12;


        // =================================================
        // 6. PARTICLE STATE
        // =================================================

        this.active = true;

    }


    /* =================================================
       1. UPDATE PARTICLE
    ================================================= */

    update(deltaTime) {

        if (!this.active) {
            return false;
        }

        // Prevent invalid time values
        if (!Number.isFinite(deltaTime) || deltaTime <= 0) {
            return this.active;
        }

        // Save previous position
        this.previousX = this.x;
        this.previousY = this.y;


        // Apply gravity
        this.vy += this.gravity * deltaTime;


        // Apply movement
        this.x += this.vx * deltaTime;

        this.y += this.vy * deltaTime;


        // Apply friction
        const frictionFactor = Math.exp(
            Math.max(0, this.friction) * -deltaTime
        );

        this.vx *= frictionFactor;
        this.vy *= frictionFactor;


        // Apply rotation
        this.rotation += this.rotationSpeed * deltaTime;


        // Update lifetime
        this.life -= deltaTime;


        // Calculate remaining lifetime
        const lifePercentage = Math.max(
            0,
            this.life / this.maxLife
        );


        // Update opacity
        this.alpha = this.fade
            ? lifePercentage
            : 1;


        // Shrink particle
        if (this.shrink) {

            this.size = this.initialSize * lifePercentage;

        }


        // Destroy expired particles
        if (this.life <= 0) {

            this.destroy();

            return false;

        }

        return true;

    }


    /* =================================================
       2. DESTROY PARTICLE
    ================================================= */

    destroy() {

        this.active = false;

        this.alpha = 0;

        this.size = 0;

    }


    /* =================================================
       3. DRAW PARTICLE
    ================================================= */

    draw(ctx) {

        if (!this.active || this.alpha <= 0) {
            return;
        }

        ctx.save();

        ctx.translate(this.x, this.y);

        ctx.rotate(this.rotation);

        ctx.globalAlpha = this.alpha;

        ctx.shadowColor = this.color;

        ctx.shadowBlur = this.glow;

        ctx.fillStyle = this.color;

        ctx.strokeStyle = this.color;


        // ================================================
        // CIRCLE
        // ================================================

        if (this.shape === "circle") {

            ctx.beginPath();

            ctx.arc(
                0,
                0,
                Math.max(0, this.size),
                0,
                Math.PI * 2
            );

            ctx.fill();

        }


        // ================================================
        // SQUARE
        // ================================================

        else if (this.shape === "square") {

            ctx.fillRect(
                -this.size,
                -this.size,
                this.size * 2,
                this.size * 2
            );

        }


        // ================================================
        // SPARK
        // ================================================

        else if (this.shape === "spark") {

            const halfLength = this.length / 2;

            ctx.lineWidth = Math.max(1, this.size);

            ctx.lineCap = "round";

            ctx.beginPath();

            ctx.moveTo(
                -halfLength,
                0
            );

            ctx.lineTo(
                halfLength,
                0
            );

            ctx.stroke();

        }


        // ================================================
        // RING
        // ================================================

        else if (this.shape === "ring") {

            ctx.beginPath();

            ctx.arc(
                0,
                0,
                Math.max(0, this.size),
                0,
                Math.PI * 2
            );

            ctx.lineWidth = Math.max(
                1,
                this.size * 0.2
            );

            ctx.stroke();

        }


        ctx.restore();

    }


    /* =================================================
       4. GET PARTICLE INFORMATION
    ================================================= */

    getInformation() {

        return {

            x: this.x,

            y: this.y,

            vx: this.vx,

            vy: this.vy,

            size: this.size,

            color: this.color,

            alpha: this.alpha,

            life: this.life,

            active: this.active

        };

    }

}
