
/* =====================================================
   NEON SURVIVOR
   Main Application Controller
   Version 1.0
===================================================== */


/* =====================================================
   0. IMPORT GAME ENGINE
===================================================== */

import { Game } from "./game/Game.js";


/* =====================================================
   1. DOM ELEMENTS
===================================================== */

const elements = {
    menuScreen: document.getElementById("menu-screen"),
    gameScreen: document.getElementById("game-screen"),

    playButton: document.getElementById("menu-play-btn"),
    howToButton: document.getElementById("menu-howto-btn"),
    settingsButton: document.getElementById("menu-settings-btn"),

    instructionsDialog: document.getElementById("instructions-dialog"),
    settingsDialog: document.getElementById("settings-dialog"),

    pauseButton: document.getElementById("pause-btn"),
    pauseOverlay: document.getElementById("pause-overlay"),
    resumeButton: document.getElementById("resume-btn"),
    exitButton: document.getElementById("exit-btn"),

    restartButton: document.getElementById("restart-btn"),
    gameOverMenuButton: document.getElementById("gameover-menu-btn"),

    soundToggle: document.getElementById("sound-toggle"),
    musicToggle: document.getElementById("music-toggle"),
    particlesToggle: document.getElementById("particles-toggle"),

    touchControls: document.getElementById("touch-controls"),
    touchActionButton: document.getElementById("touch-action-btn")
};


/* =====================================================
   2. VALIDATE DOM ELEMENTS
===================================================== */

for (const [name, element] of Object.entries(elements)) {

    if (!element) {
        throw new Error(
            `[NEON SURVIVOR] Required DOM element not found: ${name}`
        );
    }

}


/* =====================================================
   3. APPLICATION STATE
===================================================== */

const AppState = {
    currentScreen: "menu",
    isPaused: false,
    isPlaying: false
};


/* =====================================================
   4. INITIALIZE GAME ENGINE
===================================================== */

const gameEngine = new Game();


/* =====================================================
   5. SCREEN NAVIGATION
===================================================== */

function showScreen(screenName) {

    const isGameScreen = screenName === "game";

    elements.menuScreen.hidden = isGameScreen;
    elements.gameScreen.hidden = !isGameScreen;

    AppState.currentScreen = screenName;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* =====================================================
   6. GAME EVENTS
===================================================== */

function emitGameEvent(eventName, detail = null) {

    window.dispatchEvent(
        new CustomEvent(`neon:${eventName}`, {
            detail
        })
    );

}


/* =====================================================
   7. START GAME
===================================================== */

function startGame() {

    if (AppState.currentScreen === "game" && AppState.isPlaying) {
        return;
    }

    AppState.isPlaying = true;
    AppState.isPaused = false;

    elements.pauseOverlay.hidden = true;

    // Show touch controls only on touch-oriented devices
    elements.touchControls.hidden =
        !window.matchMedia("(pointer: coarse)").matches;

    showScreen("game");

    emitGameEvent("start");

    console.log("[NEON SURVIVOR] Starting game...");

}


/* =====================================================
   8. PAUSE GAME
===================================================== */

function pauseGame() {

    if (!AppState.isPlaying || AppState.isPaused) {
        return;
    }

    AppState.isPaused = true;

    elements.pauseOverlay.hidden = false;

    emitGameEvent("pause");

    console.log("[NEON SURVIVOR] Game paused.");

}


/* =====================================================
   9. RESUME GAME
===================================================== */

function resumeGame() {

    if (!AppState.isPlaying || !AppState.isPaused) {
        return;
    }

    AppState.isPaused = false;

    elements.pauseOverlay.hidden = true;

    emitGameEvent("resume");

    console.log("[NEON SURVIVOR] Game resumed.");

}


/* =====================================================
   10. EXIT GAME
===================================================== */

function exitGame() {

    AppState.isPlaying = false;
    AppState.isPaused = false;

    elements.pauseOverlay.hidden = true;
    elements.touchControls.hidden = true;

    showScreen("menu");

    emitGameEvent("stop");

    console.log("[NEON SURVIVOR] Returning to menu.");

}


/* =====================================================
   11. RESTART GAME
===================================================== */

function restartGame() {

    AppState.isPlaying = true;
    AppState.isPaused = false;

    elements.pauseOverlay.hidden = true;

    showScreen("game");

    emitGameEvent("restart");

    console.log("[NEON SURVIVOR] Restarting game.");

}


/* =====================================================
   12. DIALOG MANAGEMENT
===================================================== */

function openDialog(dialog) {

    if (!dialog || dialog.open) {
        return;
    }

    if (typeof dialog.showModal === "function") {

        dialog.showModal();

    } else {

        dialog.setAttribute("open", "");

    }

}


function closeDialog(dialog) {

    if (!dialog || !dialog.open) {
        return;
    }

    if (typeof dialog.close === "function") {

        dialog.close();

    } else {

        dialog.removeAttribute("open");

    }

}


/* =====================================================
   13. DIALOG EVENTS
===================================================== */

elements.howToButton.addEventListener("click", () => {

    openDialog(elements.instructionsDialog);

});


elements.settingsButton.addEventListener("click", () => {

    openDialog(elements.settingsDialog);

});


document.querySelectorAll("[data-close-dialog]").forEach(button => {

    button.addEventListener("click", () => {

        const dialogId = button.dataset.closeDialog;

        const dialog = document.getElementById(dialogId);

        closeDialog(dialog);

    });

});


document.querySelectorAll("dialog").forEach(dialog => {

    dialog.addEventListener("click", event => {

        if (event.target === dialog) {
            closeDialog(dialog);
        }

    });

});


/* =====================================================
   14. SETTINGS STORAGE
===================================================== */

const SETTINGS_KEY = "neonSurvivorSettings";

const defaultSettings = {
    sound: true,
    music: true,
    particles: true
};


function loadSettings() {

    try {

        const savedSettings = localStorage.getItem(SETTINGS_KEY);

        if (!savedSettings) {

            return { ...defaultSettings };

        }

        const parsedSettings = JSON.parse(savedSettings);

        return {
            ...defaultSettings,
            ...parsedSettings
        };

    } catch (error) {

        console.error(
            "[NEON SURVIVOR] Could not load settings:",
            error
        );

        return { ...defaultSettings };

    }

}


/* =====================================================
   15. SAVE SETTINGS
===================================================== */

function saveSettings() {

    const settings = {

        sound: elements.soundToggle.checked,

        music: elements.musicToggle.checked,

        particles: elements.particlesToggle.checked

    };

    try {

        localStorage.setItem(
            SETTINGS_KEY,
            JSON.stringify(settings)
        );

    } catch (error) {

        console.error(
            "[NEON SURVIVOR] Could not save settings:",
            error
        );

    }

    emitGameEvent("settings-change");

    console.log("[NEON SURVIVOR] Settings updated.");

}


/* =====================================================
   16. INITIALIZE SETTINGS
===================================================== */

function initializeSettings() {

    const settings = loadSettings();

    elements.soundToggle.checked = settings.sound;

    elements.musicToggle.checked = settings.music;

    elements.particlesToggle.checked = settings.particles;

    elements.soundToggle.addEventListener(
        "change",
        saveSettings
    );

    elements.musicToggle.addEventListener(
        "change",
        saveSettings
    );

    elements.particlesToggle.addEventListener(
        "change",
        saveSettings
    );

}


/* =====================================================
   17. TOUCH CONTROLS
===================================================== */

document.querySelectorAll("[data-direction]").forEach(button => {

    const direction = button.dataset.direction;

    button.addEventListener("pointerdown", event => {

        event.preventDefault();

        button.setPointerCapture(event.pointerId);

        emitGameEvent("touch-start", {
            direction
        });

    });

    const releaseDirection = event => {

        event.preventDefault();

        emitGameEvent("touch-end", {
            direction
        });

    };

    button.addEventListener("pointerup", releaseDirection);

    button.addEventListener("pointercancel", releaseDirection);

    button.addEventListener("lostpointercapture", releaseDirection);

});


/* =====================================================
   18. TOUCH ACTION BUTTON
===================================================== */

elements.touchActionButton.addEventListener("pointerdown", event => {

    event.preventDefault();

    emitGameEvent("touch-action-start");

});


elements.touchActionButton.addEventListener("pointerup", event => {

    event.preventDefault();

    emitGameEvent("touch-action-end");

});


elements.touchActionButton.addEventListener("pointercancel", () => {

    emitGameEvent("touch-action-end");

});


elements.touchActionButton.addEventListener("lostpointercapture", () => {

    emitGameEvent("touch-action-end");

});


/* =====================================================
   19. KEYBOARD PAUSE CONTROL
===================================================== */

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        if (AppState.isPlaying && !AppState.isPaused) {

            pauseGame();

        } else if (AppState.isPlaying && AppState.isPaused) {

            resumeGame();

        }

    }

});


/* =====================================================
   20. BUTTON EVENT LISTENERS
===================================================== */

elements.playButton.addEventListener("click", startGame);

elements.pauseButton.addEventListener("click", pauseGame);

elements.resumeButton.addEventListener("click", resumeGame);

elements.exitButton.addEventListener("click", exitGame);

elements.restartButton.addEventListener("click", restartGame);

elements.gameOverMenuButton.addEventListener("click", exitGame);


/* =====================================================
   21. APPLICATION INITIALIZATION
===================================================== */

function initializeApplication() {

    initializeSettings();

    showScreen("menu");

    elements.pauseOverlay.hidden = true;

    elements.touchControls.hidden = true;

    console.log("--------------------------------");

    console.log(" NEON SURVIVOR");

    console.log(" Application initialized.");

    console.log(" Game engine initialized.");

    console.log(" System status: ONLINE");

    console.log("--------------------------------");

}


/* =====================================================
   22. START APPLICATION
===================================================== */

initializeApplication();


/* =====================================================
   END OF MAIN APPLICATION
===================================================== */
