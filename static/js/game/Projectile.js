
/* =====================================================
   NEON SURVIVOR
   Projectile Controller
   Version 1.0
===================================================== */

export class Projectile {

    constructor(x, y, angle, options = {}) {

        // ================================================
        // 1. POSITION
        // ================================================

        this.x = x;
        this.y = y;

        this.previousX = x;
        this.previousY = y;

        this.angle = angle;


        // ================================================
        // 2. PROJECTILE ATTRIBUTES
        // ================================================

        this.speed = options.speed ?? 650;

        this.damage = options.damage ?? 25;

        this.radius = options.radius ?? 5;

        this.color = options.color ?? "#00f5ff";

        this.glow = options.glow ?? 18;

        this.owner = options.owner ?? "player";


        // ================================================
        // 3. LIFETIME
        // ================================================

        this.maxLifetime = options.lifetime ?? 2;

        this.lifetime = this.maxLifetime;

        this.active = true;


        // ================================================
        // 4. PROJECTILE MOVEMENT
        // ================================================

        this.velocityX = Math.cos(angle) * this.speed;

        this.velocityY = Math.sin(angle) * this.speed;


        // ================================================
        // 5. VISUAL EFFECTS
        // ================================================

        this.animationTime = 0;

        this.trailLength = options.trailLength ?? 22;

        this.impact = false;

    }


    /* =================================================
       1. PROJECTILE UPDATE
    ================================================= */

    update(deltaTime) {

        if (!this.active) {
            return false;
        }

        // Save previous position
        this.previousX = this.x;
        this.previousY = this.y;


        // Update position
        this.x += this.velocityX * deltaTime;

        this.y += this.velocityY * deltaTime;


        // Update lifetime
        this.lifetime -= deltaTime;

        this.animationTime += deltaTime;


        // Remove expired projectile
        if (this.lifetime <= 0) {

            this.destroy();

            return false;

        }

        return true;

    }


    /* =================================================
       2. DESTROY PROJECTILE
    ================================================= */

    destroy() {

        this.active = false;

    }


    /* =================================================
       3. CHECK ARENA BOUNDARIES
    ================================================= */

    isOutOfBounds(width, height, margin = 80) {

        return (
            this.x < -margin ||
            this.x > width + margin ||
            this.y < -margin ||
            this.y > height + margin
        );

    }


    /* =================================================
       4. CHECK PROJECTILE COLLISION RADIUS
    ================================================= */

    getCollisionRadius() {

        return this.radius;

    }


    /* =================================================
       5. PROJECTILE RENDERING
    ================================================= */

    draw(ctx) {

        if (!this.active) {
            return;
        }

        ctx.save();


        // ================================================
        // Projectile opacity
        // ================================================

        const lifePercentage = Math.max(
            0,
            this.lifetime / this.maxLifetime
        );

        ctx.globalAlpha = Math.min(
            1,
            lifePercentage * 1.5
        );


        // ================================================
        // Projectile trail
        // ================================================

        const gradient = ctx.createLinearGradient(
            this.previousX,
            this.previousY,
            this.x,
            this.y
        );

        gradient.addColorStop(
            0,
            "rgba(0, 245, 255, 0)"
        );

        gradient.addColorStop(
            0.5,
            this.color
        );

        gradient.addColorStop(
            1,
            "#ffffff"
        );


        ctx.beginPath();

        ctx.moveTo(
            this.previousX,
            this.previousY
        );

        ctx.lineTo(
            this.x,
            this.y
        );

        ctx.strokeStyle = gradient;

        ctx.lineWidth = this.radius * 1.5;

        ctx.lineCap = "round";

        ctx.shadowColor = this.color;

        ctx.shadowBlur = this.glow;

        ctx.stroke();


        // ================================================
        // Projectile energy core
        // ================================================

        ctx.shadowBlur = this.glow;

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = this.color;

        ctx.fill();


        // ================================================
        // Inner light
        // ================================================

        ctx.shadowBlur = 0;

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.radius * 0.4,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#ffffff";

        ctx.fill();


        ctx.restore();

    }


    /* =================================================
       6. PROJECTILE INFORMATION
    ================================================= */

    getInformation() {

        return {

            x: this.x,

            y: this.y,

            angle: this.angle,

            damage: this.damage,

            speed: this.speed,

            owner: this.owner,

            active: this.active,

            lifetime: this.lifetime

        };

    }

}
