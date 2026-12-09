
/* =====================================================
   NEON SURVIVOR
   Input Management System
   Version 2.0
===================================================== */

export class Input {

    constructor() {

        // =================================================
        // 1. INPUT STATE
        // =================================================

        this.enabled = false;

        this.keys = new Set();

        this.touchDirections = new Set();

        this.touchActions = new Set();

        this.justPressed = new Set();

        this.justReleased = new Set();


        // =================================================
        // 2. KEY MAPPING
        // =================================================

        this.keyMapping = {

            up: ["KeyW", "ArrowUp"],

            down: ["KeyS", "ArrowDown"],

            left: ["KeyA", "ArrowLeft"],

            right: ["KeyD", "ArrowRight"],

            action: ["Space"]

        };


        // =================================================
        // 3. EVENT HANDLERS
        // =================================================

        this.handleKeyDown =
            this.handleKeyDown.bind(this);

        this.handleKeyUp =
            this.handleKeyUp.bind(this);

        this.handleTouchStart =
            this.handleTouchStart.bind(this);

        this.handleTouchEnd =
            this.handleTouchEnd.bind(this);

        this.handleTouchActionStart =
            this.handleTouchActionStart.bind(this);

        this.handleTouchActionEnd =
            this.handleTouchActionEnd.bind(this);

        this.handleBlur =
            this.handleBlur.bind(this);

        this.handleVisibilityChange =
            this.handleVisibilityChange.bind(this);


        // =================================================
        // 4. REGISTER EVENTS
        // =================================================

        this.registerEvents();

        console.log(
            "[NEON SURVIVOR] Input system initialized."
        );

    }


    /* =====================================================
       5. EVENT REGISTRATION
    ===================================================== */

    registerEvents() {

        // Keyboard
        window.addEventListener(
            "keydown",
            this.handleKeyDown
        );

        window.addEventListener(
            "keyup",
            this.handleKeyUp
        );


        // Mobile movement
        window.addEventListener(
            "neon:touch-start",
            this.handleTouchStart
        );

        window.addEventListener(
            "neon:touch-end",
            this.handleTouchEnd
        );


        // Mobile action button
        window.addEventListener(
            "neon:touch-action-start",
            this.handleTouchActionStart
        );

        window.addEventListener(
            "neon:touch-action-end",
            this.handleTouchActionEnd
        );


        // Focus management
        window.addEventListener(
            "blur",
            this.handleBlur
        );

        document.addEventListener(
            "visibilitychange",
            this.handleVisibilityChange
        );

    }


    /* =====================================================
       6. ENABLE / DISABLE INPUT
    ===================================================== */

    setEnabled(enabled) {

        this.enabled = Boolean(enabled);

        if (!this.enabled) {
            this.releaseAll();
        }

    }


    /* =====================================================
       7. KEYBOARD DOWN
    ===================================================== */

    handleKeyDown(event) {

        if (!this.enabled) {
            return;
        }

        const validKeys = Object.values(
            this.keyMapping
        ).flat();

        if (!validKeys.includes(event.code)) {
            return;
        }

        // Prevent browser scrolling
        event.preventDefault();

        // Register only the first press
        if (!this.keys.has(event.code)) {

            this.keys.add(event.code);

            this.justPressed.add(event.code);

        }

    }


    /* =====================================================
       8. KEYBOARD UP
    ===================================================== */

    handleKeyUp(event) {

        if (this.keys.delete(event.code)) {

            this.justReleased.add(event.code);

        }

    }


    /* =====================================================
       9. TOUCH MOVEMENT START
    ===================================================== */

    handleTouchStart(event) {

        if (!this.enabled) {
            return;
        }

        const direction = event.detail?.direction;

        const validDirections = [
            "up",
            "down",
            "left",
            "right"
        ];

        if (!validDirections.includes(direction)) {
            return;
        }

        if (!this.touchDirections.has(direction)) {

            this.touchDirections.add(direction);

            this.justPressed.add(
                `touch:${direction}`
            );

        }

    }


    /* =====================================================
       10. TOUCH MOVEMENT END
    ===================================================== */

    handleTouchEnd(event) {

        const direction = event.detail?.direction;

        if (!direction) {
            return;
        }

        if (this.touchDirections.delete(direction)) {

            this.justReleased.add(
                `touch:${direction}`
            );

        }

    }


    /* =====================================================
       11. TOUCH ACTION START
    ===================================================== */

    handleTouchActionStart() {

        if (!this.enabled) {
            return;
        }

        if (!this.touchActions.has("fire")) {

            this.touchActions.add("fire");

            this.justPressed.add("fire");

        }

    }


    /* =====================================================
       12. TOUCH ACTION END
    ===================================================== */

    handleTouchActionEnd() {

        if (this.touchActions.delete("fire")) {

            this.justReleased.add("fire");

        }

    }


    /* =====================================================
       13. WINDOW BLUR
    ===================================================== */

    handleBlur() {

        this.releaseAll();

    }


    /* =====================================================
       14. DOCUMENT VISIBILITY
    ===================================================== */

    handleVisibilityChange() {

        if (document.hidden) {

            this.releaseAll();

        }

    }


    /* =====================================================
       15. CHECK DIRECTION
    ===================================================== */

    isDirectionDown(direction) {

        if (!this.enabled) {
            return false;
        }

        const mappedKeys = this.keyMapping[direction];

        if (!mappedKeys) {
            return false;
        }

        const keyboardPressed = mappedKeys.some(
            code => this.keys.has(code)
        );

        const touchPressed =
            this.touchDirections.has(direction);

        return keyboardPressed || touchPressed;

    }


    /* =====================================================
       16. GET MOVEMENT VECTOR
    ===================================================== */

    getMovementVector() {

        if (!this.enabled) {

            return {
                x: 0,
                y: 0
            };

        }

        let x = 0;
        let y = 0;


        if (this.isDirectionDown("left")) {
            x -= 1;
        }

        if (this.isDirectionDown("right")) {
            x += 1;
        }

        if (this.isDirectionDown("up")) {
            y -= 1;
        }

        if (this.isDirectionDown("down")) {
            y += 1;
        }


        // Normalize diagonal movement
        const length = Math.hypot(x, y);

        if (length > 0) {

            x /= length;

            y /= length;

        }


        return {
            x,
            y
        };

    }


    /* =====================================================
       17. ACTION INPUT
    ===================================================== */

    isActionDown() {

        if (!this.enabled) {
            return false;
        }

        return (
            this.keys.has("Space") ||
            this.touchActions.has("fire")
        );

    }


    /* =====================================================
       18. CHECK PRESSED STATE
    ===================================================== */

    wasPressed(input) {

        return this.justPressed.has(input);

    }


    /* =====================================================
       19. CHECK RELEASED STATE
    ===================================================== */

    wasReleased(input) {

        return this.justReleased.has(input);

    }


    /* =====================================================
       20. END INPUT FRAME
    ===================================================== */

    endFrame() {

        this.justPressed.clear();

        this.justReleased.clear();

    }


    /* =====================================================
       21. RELEASE ALL INPUTS
    ===================================================== */

    releaseAll() {

        // Release keyboard
        for (const code of this.keys) {

            this.justReleased.add(code);

        }

        this.keys.clear();


        // Release touch directions
        for (const direction of this.touchDirections) {

            this.justReleased.add(
                `touch:${direction}`
            );

        }

        this.touchDirections.clear();


        // Release action button
        if (this.touchActions.has("fire")) {

            this.justReleased.add("fire");

        }

        this.touchActions.clear();

    }


    /* =====================================================
       22. DESTROY INPUT SYSTEM
    ===================================================== */

    destroy() {

        this.setEnabled(false);

        window.removeEventListener(
            "keydown",
            this.handleKeyDown
        );

        window.removeEventListener(
            "keyup",
            this.handleKeyUp
        );

        window.removeEventListener(
            "neon:touch-start",
            this.handleTouchStart
        );

        window.removeEventListener(
            "neon:touch-end",
            this.handleTouchEnd
        );

        window.removeEventListener(
            "neon:touch-action-start",
            this.handleTouchActionStart
        );

        window.removeEventListener(
            "neon:touch-action-end",
            this.handleTouchActionEnd
        );

        window.removeEventListener(
            "blur",
            this.handleBlur
        );

        document.removeEventListener(
            "visibilitychange",
            this.handleVisibilityChange
        );


        console.log(
            "[NEON SURVIVOR] Input system destroyed."
        );

    }

}
