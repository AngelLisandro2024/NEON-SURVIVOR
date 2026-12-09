
/* =====================================================
   NEON SURVIVOR
   Enemy Controller
   Version 1.0
===================================================== */

export class Enemy {

    constructor(x, y, options = {}) {

        // Position
        this.x = x;
        this.y = y;

        // Enemy types
        const enemyTypes = {

            scout: {
                radius: 13,
                speed: 125,
                health: 35,
                damage: 8,
                color: "#ff2e93"
            },

            basic: {
                radius: 18,
                speed: 85,
                health: 70,
                damage: 12,
                color: "#ff526f"
            },

            tank: {
                radius: 25,
                speed: 45,
                health: 180,
                damage: 22,
                color: "#a855f7"
            }

        };

        // Select enemy type
        this.type = enemyTypes[options.type]
            ? options.type
            : "basic";

        const stats = enemyTypes[this.type];

        // Attributes
        this.radius = options.radius ?? stats.radius;
        this.speed = options.speed ?? stats.speed;

        this.maxHealth = options.health ?? stats.health;
        this.health = this.maxHealth;

        this.damage = options.damage ?? stats.damage;

        this.color = options.color ?? stats.color;

        // Animation
        this.angle = 0;
        this.elapsedTime = 0;
        this.hitFlash = 0;

        // State
        this.isDead = false;

        // Visual settings
        this.glow = 20;
        this.animationSpeed = 3;

    }


    /* =================================================
       1. ENEMY UPDATE
    ================================================= */

    update(deltaTime, player) {

        if (this.isDead || !player) {
            return;
        }

        this.elapsedTime += deltaTime;

        this.hitFlash = Math.max(
            0,
            this.hitFlash - deltaTime * 5
        );

        // Calculate direction to player
        const dx = player.x - this.x;
        const dy = player.y - this.y;

        const distance = Math.sqrt(
            dx * dx + dy * dy
        );

        if (distance < 0.001) {
            return;
        }

        // Calculate rotation
        this.angle = Math.atan2(dy, dx);

        // Keep distance from player
        const minimumDistance =
            this.radius + player.radius + 2;

        if (distance > minimumDistance) {

            const directionX = dx / distance;
            const directionY = dy / distance;

            // Move towards player
            this.x +=
                directionX * this.speed * deltaTime;

            this.y +=
                directionY * this.speed * deltaTime;

        }

    }


    /* =================================================
       2. RECEIVE DAMAGE
    ================================================= */

    takeDamage(amount) {

        if (this.isDead) {
            return false;
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            return false;
        }

        this.health = Math.max(
            0,
            this.health - amount
        );

        this.hitFlash = 1;

        if (this.health <= 0) {

            this.isDead = true;

            return true;

        }

        return false;

    }


    /* =================================================
       3. HEALTH INFORMATION
    ================================================= */

    getHealthPercentage() {

        return this.maxHealth > 0
            ? this.health / this.maxHealth
            : 0;

    }


    /* =================================================
       4. ENEMY RENDERING
    ================================================= */

    draw(ctx) {

        if (this.isDead) {
            return;
        }

        const pulse = Math.sin(
            this.elapsedTime * this.animationSpeed
        ) * 2;

        const radius = this.radius + pulse;

        ctx.save();

        ctx.translate(this.x, this.y);

        ctx.rotate(this.angle);


        // Outer energy field
        ctx.beginPath();

        ctx.arc(
            0,
            0,
            radius + 8,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle = `${this.color}55`;
        ctx.lineWidth = 2;

        ctx.stroke();


        // Enemy glow
        ctx.shadowColor = this.color;
        ctx.shadowBlur = this.glow;


        // Enemy body
        ctx.beginPath();

        if (this.type === "tank") {

            // Heavy enemy shape
            for (let i = 0; i < 8; i++) {

                const angle =
                    (Math.PI * 2 * i) / 8;

                const x =
                    Math.cos(angle) * radius;

                const y =
                    Math.sin(angle) * radius;

                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }

            }

            ctx.closePath();

        } else if (this.type === "scout") {

            // Fast enemy shape
            ctx.moveTo(radius + 5, 0);

            ctx.lineTo(-radius, -radius * 0.8);

            ctx.lineTo(-radius * 0.5, 0);

            ctx.lineTo(-radius, radius * 0.8);

            ctx.closePath();

        } else {

            // Standard enemy shape
            ctx.arc(
                0,
                0,
                radius,
                0,
                Math.PI * 2
            );

        }


        ctx.fillStyle = this.hitFlash > 0
            ? "#ffffff"
            : this.color;

        ctx.fill();


        // Inner core
        ctx.shadowBlur = 0;

        ctx.beginPath();

        ctx.arc(
            0,
            0,
            radius * 0.35,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#ffffff";

        ctx.fill();


        // Direction indicator
        ctx.beginPath();

        ctx.moveTo(radius * 0.45, -4);

        ctx.lineTo(radius + 7, 0);

        ctx.lineTo(radius * 0.45, 4);

        ctx.closePath();

        ctx.fillStyle = "#ffffff";

        ctx.fill();


        ctx.restore();


        // Health bar
        this.drawHealthBar(ctx);

    }


    /* =================================================
       5. HEALTH BAR
    ================================================= */

    drawHealthBar(ctx) {

        if (this.health >= this.maxHealth) {
            return;
        }

        const barWidth = this.radius * 2.2;
        const barHeight = 4;

        const percentage = this.getHealthPercentage();

        const x = this.x - barWidth / 2;
        const y = this.y - this.radius - 13;

        ctx.save();

        // Background
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";

        ctx.fillRect(
            x,
            y,
            barWidth,
            barHeight
        );


        // Health
        ctx.fillStyle = "#ff526f";

        ctx.fillRect(
            x,
            y,
            barWidth * percentage,
            barHeight
        );


        ctx.restore();

    }

}
