
/* =====================================================
   NEON SURVIVOR
   World Environment System
   Version 1.0
===================================================== */

export class World {

    constructor(width, height) {

        // =================================================
        // 1. WORLD DIMENSIONS
        // =================================================

        this.width = width;
        this.height = height;

        this.margin = 28;

        this.elapsedTime = 0;

        // =================================================
        // 2. VISUAL CONFIGURATION
        // =================================================

        this.colors = {
            cyan: "#00f5ff",
            blue: "#387aff",
            purple: "#a855f7",
            pink: "#ff2e93",

            grid: "rgba(0, 245, 255, 0.045)",
            structure: "rgba(0, 245, 255, 0.12)",
            muted: "rgba(130, 160, 190, 0.35)"
        };

        // =================================================
        // 3. ENVIRONMENT OBJECTS
        // =================================================

        this.decorations = [];

        this.energyNodes = [];

        this.createDecorations();

        this.createEnergyNodes();

        console.log(
            "[NEON SURVIVOR] World environment initialized."
        );

    }


    /* =====================================================
       1. CREATE DECORATIONS
    ===================================================== */

    createDecorations() {

        const margin = this.margin;

        // Corner structures
        const corners = [

            {
                x: margin + 45,
                y: margin + 100,
                direction: 1
            },

            {
                x: this.width - margin - 45,
                y: margin + 100,
                direction: -1
            },

            {
                x: margin + 45,
                y: this.height - margin - 55,
                direction: 1
            },

            {
                x: this.width - margin - 45,
                y: this.height - margin - 55,
                direction: -1
            }

        ];

        this.decorations = corners.map((corner, index) => ({

            ...corner,

            id: `structure-${index + 1}`,

            width: 75,

            height: 34,

            color: index % 2 === 0
                ? this.colors.cyan
                : this.colors.purple

        }));

    }


    /* =====================================================
       2. CREATE ENERGY NODES
    ===================================================== */

    createEnergyNodes() {

        const positions = [

            {
                x: this.width * 0.25,
                y: this.margin + 5
            },

            {
                x: this.width * 0.75,
                y: this.margin + 5
            },

            {
                x: this.width * 0.25,
                y: this.height - this.margin - 5
            },

            {
                x: this.width * 0.75,
                y: this.height - this.margin - 5
            }

        ];

        this.energyNodes = positions.map((position, index) => ({

            x: position.x,

            y: position.y,

            radius: 5,

            phase: index * Math.PI / 2,

            color: index % 2 === 0
                ? this.colors.cyan
                : this.colors.purple

        }));

    }


    /* =====================================================
       3. UPDATE WORLD
    ===================================================== */

    update(deltaTime) {

        if (!Number.isFinite(deltaTime) || deltaTime <= 0) {
            return;
        }

        this.elapsedTime += deltaTime;

    }


    /* =====================================================
       4. MAIN WORLD RENDER
    ===================================================== */

    draw(ctx) {

        ctx.save();

        this.drawFloorDetails(ctx);

        this.drawEnergyRails(ctx);

        this.drawCornerStructures(ctx);

        this.drawEnergyNodes(ctx);

        this.drawSectorMarkers(ctx);

        this.drawCenterDecoration(ctx);

        ctx.restore();

    }


    /* =====================================================
       5. FLOOR DETAILS
    ===================================================== */

    drawFloorDetails(ctx) {

        ctx.save();

        // Subtle floor grid
        ctx.strokeStyle = this.colors.grid;

        ctx.lineWidth = 1;

        const gridSize = 32;

        for (
            let x = this.margin + gridSize;
            x < this.width - this.margin;
            x += gridSize
        ) {

            ctx.beginPath();

            ctx.moveTo(x, this.margin + 12);

            ctx.lineTo(
                x,
                this.height - this.margin - 12
            );

            ctx.stroke();

        }

        // Floor reference lines
        for (
            let y = this.margin + gridSize;
            y < this.height - this.margin;
            y += gridSize
        ) {

            ctx.beginPath();

            ctx.moveTo(this.margin + 12, y);

            ctx.lineTo(
                this.width - this.margin - 12,
                y
            );

            ctx.stroke();

        }

        ctx.restore();

    }


    /* =====================================================
       6. ENERGY RAILS
    ===================================================== */

    drawEnergyRails(ctx) {

        ctx.save();

        const margin = this.margin + 15;

        const railOffset = 7;

        const pulse = (
            Math.sin(this.elapsedTime * 2) + 1
        ) / 2;

        ctx.lineWidth = 2;

        ctx.shadowColor = this.colors.cyan;

        ctx.shadowBlur = 5 + pulse * 8;

        ctx.strokeStyle =
            `rgba(0, 245, 255, ${0.12 + pulse * 0.12})`;

        // Upper rail
        ctx.beginPath();

        ctx.moveTo(
            margin + railOffset,
            margin
        );

        ctx.lineTo(
            this.width - margin - railOffset,
            margin
        );

        ctx.stroke();


        // Lower rail
        ctx.beginPath();

        ctx.moveTo(
            margin + railOffset,
            this.height - margin
        );

        ctx.lineTo(
            this.width - margin - railOffset,
            this.height - margin
        );

        ctx.stroke();


        ctx.restore();

    }


    /* =====================================================
       7. CORNER STRUCTURES
    ===================================================== */

    drawCornerStructures(ctx) {

        ctx.save();

        for (const structure of this.decorations) {

            const x = structure.x;
            const y = structure.y;

            const width = structure.width;
            const height = structure.height;

            ctx.strokeStyle = `${structure.color}55`;

            ctx.lineWidth = 2;

            ctx.shadowColor = structure.color;

            ctx.shadowBlur = 10;

            // Main frame
            ctx.strokeRect(
                x,
                y,
                width,
                height
            );

            ctx.shadowBlur = 0;

            // Interior panels
            for (let i = 0; i < 3; i++) {

                const panelX = x + 10 + i * 21;

                ctx.fillStyle = `${structure.color}20`;

                ctx.fillRect(
                    panelX,
                    y + 7,
                    12,
                    height - 14
                );

            }

            // Directional marker
            ctx.beginPath();

            ctx.moveTo(
                x + (structure.direction > 0 ? width : 0),
                y + height / 2
            );

            ctx.lineTo(
                x + (structure.direction > 0 ? width + 10 : -10),
                y + height / 2
            );

            ctx.strokeStyle = structure.color;

            ctx.stroke();

        }

        ctx.restore();

    }


    /* =====================================================
       8. ENERGY NODES
    ===================================================== */

    drawEnergyNodes(ctx) {

        ctx.save();

        for (const node of this.energyNodes) {

            const pulse = Math.sin(
                this.elapsedTime * 3 + node.phase
            );

            const radius = node.radius + pulse * 1.5;

            const glow = 8 + Math.abs(pulse) * 8;

            ctx.shadowColor = node.color;

            ctx.shadowBlur = glow;

            ctx.fillStyle = node.color;

            ctx.beginPath();

            ctx.arc(
                node.x,
                node.y,
                Math.max(1, radius),
                0,
                Math.PI * 2
            );

            ctx.fill();

            // Outer ring
            ctx.shadowBlur = 0;

            ctx.strokeStyle = `${node.color}80`;

            ctx.lineWidth = 1;

            ctx.beginPath();

            ctx.arc(
                node.x,
                node.y,
                radius + 7,
                0,
                Math.PI * 2
            );

            ctx.stroke();

        }

        ctx.restore();

    }


    /* =====================================================
       9. SECTOR MARKERS
    ===================================================== */

    drawSectorMarkers(ctx) {

        ctx.save();

        ctx.font = "9px monospace";

        ctx.fillStyle = this.colors.muted;

        ctx.textAlign = "center";

        const markers = [

            {
                x: this.width * 0.25,
                y: this.height * 0.22,
                text: "A-01"
            },

            {
                x: this.width * 0.75,
                y: this.height * 0.22,
                text: "A-02"
            },

            {
                x: this.width * 0.25,
                y: this.height * 0.82,
                text: "B-01"
            },

            {
                x: this.width * 0.75,
                y: this.height * 0.82,
                text: "B-02"
            }

        ];

        for (const marker of markers) {

            ctx.fillText(
                marker.text,
                marker.x,
                marker.y
            );

        }

        ctx.restore();

    }


    /* =====================================================
       10. CENTER DECORATION
    ===================================================== */

    drawCenterDecoration(ctx) {

        ctx.save();

        const centerX = this.width / 2;
        const centerY = this.height / 2;

        const pulse = Math.sin(
            this.elapsedTime * 1.5
        );

        const size = 65 + pulse * 3;

        ctx.strokeStyle = "rgba(0, 245, 255, 0.07)";

        ctx.lineWidth = 1;

        // Decorative central circle
        ctx.beginPath();

        ctx.arc(
            centerX,
            centerY,
            size,
            0,
            Math.PI * 2
        );

        ctx.stroke();

        // Secondary circle
        ctx.beginPath();

        ctx.arc(
            centerX,
            centerY,
            size + 12,
            0,
            Math.PI * 2
        );

        ctx.stroke();

        // Small cardinal indicators
        const positions = [

            [centerX, centerY - size - 8],

            [centerX + size + 8, centerY],

            [centerX, centerY + size + 8],

            [centerX - size - 8, centerY]

        ];

        ctx.fillStyle = "rgba(0, 245, 255, 0.15)";

        for (const [x, y] of positions) {

            ctx.fillRect(
                x - 3,
                y - 3,
                6,
                6
            );

        }

        ctx.restore();

    }


    /* =====================================================
       11. RESET WORLD
    ===================================================== */

    reset() {

        this.elapsedTime = 0;

        this.createDecorations();

        this.createEnergyNodes();

    }


    /* =====================================================
       12. WORLD INFORMATION
    ===================================================== */

    getInformation() {

        return {

            width: this.width,

            height: this.height,

            elapsedTime: this.elapsedTime,

            decorationCount: this.decorations.length,

            energyNodeCount: this.energyNodes.length

        };

    }

}
