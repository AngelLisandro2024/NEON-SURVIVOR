
/* =====================================================
   NEON SURVIVOR
   Collision Detection System
   Version 1.0
===================================================== */

export class Collision {

    /* =================================================
       1. DISTANCE BETWEEN TWO POINTS
    ================================================= */

    static distance(a, b) {

        const dx = a.x - b.x;
        const dy = a.y - b.y;

        return Math.sqrt(
            dx * dx + dy * dy
        );

    }


    /* =================================================
       2. SQUARED DISTANCE
    ================================================= */

    static distanceSquared(a, b) {

        const dx = a.x - b.x;
        const dy = a.y - b.y;

        return dx * dx + dy * dy;

    }


    /* =================================================
       3. CIRCLE VS CIRCLE
    ================================================= */

    static circleCircle(a, b) {

        if (!a || !b) {
            return false;
        }

        const radiusA = Math.max(0, a.radius ?? 0);
        const radiusB = Math.max(0, b.radius ?? 0);

        const combinedRadius = radiusA + radiusB;

        return (
            Collision.distanceSquared(a, b) <=
            combinedRadius * combinedRadius
        );

    }


    /* =================================================
       4. POINT VS CIRCLE
    ================================================= */

    static pointCircle(point, circle) {

        if (!point || !circle) {
            return false;
        }

        const dx = point.x - circle.x;
        const dy = point.y - circle.y;

        const radius = Math.max(
            0,
            circle.radius ?? 0
        );

        return (
            dx * dx + dy * dy <= radius * radius
        );

    }


    /* =================================================
       5. CIRCLE VS RECTANGLE
    ================================================= */

    static circleRectangle(circle, rectangle) {

        if (!circle || !rectangle) {
            return false;
        }

        const closestX = Math.max(
            rectangle.x,
            Math.min(
                circle.x,
                rectangle.x + rectangle.width
            )
        );

        const closestY = Math.max(
            rectangle.y,
            Math.min(
                circle.y,
                rectangle.y + rectangle.height
            )
        );

        const dx = circle.x - closestX;
        const dy = circle.y - closestY;

        const radius = Math.max(
            0,
            circle.radius ?? 0
        );

        return (
            dx * dx + dy * dy <= radius * radius
        );

    }


    /* =================================================
       6. RECTANGLE VS RECTANGLE
    ================================================= */

    static rectangleRectangle(a, b) {

        if (!a || !b) {
            return false;
        }

        return (

            a.x < b.x + b.width &&

            a.x + a.width > b.x &&

            a.y < b.y + b.height &&

            a.y + a.height > b.y

        );

    }


    /* =================================================
       7. LINE VS CIRCLE
       Useful for fast projectiles.
    ================================================= */

    static lineCircle(start, end, circle) {

        if (!start || !end || !circle) {
            return false;
        }

        const startX = start.x;
        const startY = start.y;

        const endX = end.x;
        const endY = end.y;

        const centerX = circle.x;
        const centerY = circle.y;

        const radius = Math.max(
            0,
            circle.radius ?? 0
        );

        const dx = endX - startX;
        const dy = endY - startY;

        const lengthSquared = dx * dx + dy * dy;

        let projection = 0;

        if (lengthSquared > 0) {

            projection = (
                (centerX - startX) * dx +
                (centerY - startY) * dy
            ) / lengthSquared;

        }

        // Restrict projection to the segment
        projection = Math.max(
            0,
            Math.min(1, projection)
        );

        // Closest point on the segment
        const closestX = startX + projection * dx;
        const closestY = startY + projection * dy;

        const distanceX = centerX - closestX;
        const distanceY = centerY - closestY;

        return (
            distanceX * distanceX +
            distanceY * distanceY <=
            radius * radius
        );

    }


    /* =================================================
       8. PROJECTILE VS CIRCLE
       Uses previous and current projectile positions.
    ================================================= */

    static projectileCircle(projectile, circle) {

        if (!projectile || !circle) {
            return false;
        }

        if (projectile.active === false) {
            return false;
        }

        const projectileRadius = Math.max(
            0,
            projectile.radius ?? 0
        );

        const targetRadius = Math.max(
            0,
            circle.radius ?? 0
        );

        const combinedRadius =
            projectileRadius + targetRadius;

        return Collision.lineCircle(

            {
                x: projectile.previousX ?? projectile.x,
                y: projectile.previousY ?? projectile.y,
                radius: combinedRadius
            },

            {
                x: projectile.x,
                y: projectile.y
            },

            {
                x: circle.x,
                y: circle.y,
                radius: combinedRadius
            }

        );

    }


    /* =================================================
       9. GET CIRCLE OVERLAP
       Returns collision depth and direction.
    ================================================= */

    static getCircleOverlap(a, b) {

        if (!a || !b) {
            return null;
        }

        const dx = b.x - a.x;
        const dy = b.y - a.y;

        const distance = Math.sqrt(
            dx * dx + dy * dy
        );

        const radiusA = Math.max(0, a.radius ?? 0);
        const radiusB = Math.max(0, b.radius ?? 0);

        const overlap = radiusA + radiusB - distance;

        if (overlap < 0) {
            return null;
        }

        // Avoid division by zero
        let normalX = 1;
        let normalY = 0;

        if (distance > 0.0001) {

            normalX = dx / distance;
            normalY = dy / distance;

        }

        return {

            overlap,
            normalX,
            normalY,
            distance

        };

    }


    /* =================================================
       10. COLLISION VALIDATION
    ================================================= */

    static isValidCircle(circle) {

        return Boolean(
            circle &&
            Number.isFinite(circle.x) &&
            Number.isFinite(circle.y) &&
            Number.isFinite(circle.radius) &&
            circle.radius >= 0
        );

    }

}
