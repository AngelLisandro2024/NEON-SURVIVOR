# NEON SURVIVOR

### A Cyberpunk 2D Survival Arcade Game

A futuristic survival experience built with **Python, FastAPI, JavaScript and HTML5 Canvas**.

---

Actualmente cuenta con una primera versión jugable, desplegada en Render y disponible para acceder desde el navegador.

🎮 Prueba el videojuego aquí:
https://neon-survivor-2bwe.onrender.com/

## Screenshots

### Desktop Gameplay

<img width="1280" height="720" alt="Captura de pantalla (1574)" src="https://github.com/user-attachments/assets/26124d41-72ef-43bd-a35d-52f88cd94d07" />


### Mobile Gameplay

<img width="576" height="1208" alt="photo_4958616383088430402_y" src="https://github.com/user-attachments/assets/1e664cfd-b873-46aa-a5ad-8c84596fd31d" />


---

## About the Project

**NEON SURVIVOR** is a 2D cyberpunk-inspired survival arcade game where players must survive increasingly dangerous waves of enemies inside a futuristic arena.

Control your character, fight hostile machines, collect points and try to achieve the highest score possible.

The project combines a Python backend with a browser-based game engine developed using JavaScript and HTML5 Canvas.

It is designed to run directly in a web browser, including on mobile devices.

## Features

- **2D Game Engine:** Custom rendering system using HTML5 Canvas.
- **Player Movement:** WASD, arrow keys and touchscreen controls.
- **Enemy AI:** Different enemy types with independent movement and attributes.
- **Combat System:** Automatic targeting and projectile mechanics.
- **Collision Detection:** Player, enemy and projectile collision systems.
- **Enemy Waves:** Increasing difficulty as the game progresses.
- **Visual Effects:** Neon lighting, particles, explosions and energy effects.
- **Health System:** Player health, damage detection and game-over mechanics.
- **Score System:** Track points and eliminated enemies.
- **Responsive Interface:** Adapted for desktop and mobile screens.
- **Pause and Restart:** Manage gameplay through the interface.

## Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| FastAPI | Web application and API |
| Uvicorn | ASGI server |
| Jinja2 | HTML template rendering |
| HTML5 | Application structure |
| CSS3 | Responsive interface and visual design |
| JavaScript ES6+ | Game logic and application functionality |
| Canvas API | 2D rendering and animations |
| LocalStorage | Browser-side settings persistence |

## Gameplay

The objective is simple: survive as many enemy waves as possible.

### Enemy Types

- **Scout:** Fast enemies with lower health.
- **Basic:** Standard enemies with balanced attributes.
- **Tank:** Heavy enemies with greater health and damage.

### Controls

**Desktop**

| Key | Action |
|---|---|
| W / ↑ | Move up |
| A / ← | Move left |
| S / ↓ | Move down |
| D / → | Move right |
| SPACE | Shoot |
| ESC | Pause or resume |

**Mobile**

- Use the directional buttons to move.
- Press the FIRE button to shoot.
- Use the pause button to stop the game.

## Installation and Setup

### Requirements

- Python 3
- Git
- A modern web browser

### 1. Clone the repository

```bash
git clone https://github.com/AngelLisandro2024/NEON-SURVIVOR.git
```

### 2. Enter the project directory

```bash
cd NEON-SURVIVOR
```

### 3. Create a virtual environment

**Windows:**

```powershell
py -m venv venv
.\venv\Scripts\Activate.ps1
```

**Linux / macOS:**

```bash
python3 -m venv venv
source venv/bin/activate
```

### 4. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 5. Start the development server

```bash
python -m uvicorn main:app --reload
```

### 6. Open the game

Visit:

```text
http://127.0.0.1:8000/
```

The application will be available in your browser.

### Mobile Testing

To access the game from a phone connected to the same Wi-Fi network:

```bash
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Find your computer's local IP address and open the following URL from your mobile browser:

```text
http://YOUR_LOCAL_IP:8000/
```

## Project Structure

```text
NEON-SURVIVOR/
│
├── main.py
├── requirements.txt
├── README.md
│
├── templates/
│   └── index.html
│
├── static/
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │   ├── main.js
│   │   └── game/
│   │       ├── Game.js
│   │       ├── Player.js
│   │       ├── Enemy.js
│   │       ├── Projectile.js
│   │       ├── Particle.js
│   │       ├── Input.js
│   │       ├── Collision.js
│   │       └── World.js
│   │
│   └── assets/
│       ├── images/
│       └── audio/
│
└── docs/
    └── screenshots/
        ├── desktop-gameplay.webp
        └── mobile-gameplay.webp
```

## Project Status

**Current Version: 1.0**

NEON SURVIVOR is a playable version featuring its core gameplay systems, enemy waves, combat mechanics and responsive interface.

### Future Improvements

- Additional maps and environments.
- More enemy types and combat mechanics.
- Sound effects and background music.
- New weapons and player upgrades.
- Improved visual effects and animations.
- Online leaderboards.

## Author

**Angel Fernández**

T.S.U. in Informatics | Computer Engineering Student

Backend & Full-Stack Developer

- GitHub: [@AngelLisandro2024](https://github.com/AngelLisandro2024)
- LinkedIn: [Angel Lisandro](https://www.linkedin.com/in/angel-lisandro-dev/)

---

### NEON SURVIVOR

*Built for Survival. Designed for the Future.*
