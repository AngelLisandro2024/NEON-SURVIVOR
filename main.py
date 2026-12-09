
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates


# =====================================================
# NEON SURVIVOR
# Main Backend
# Version 1.0
# =====================================================


# Directorio principal
BASE_DIR = Path(__file__).resolve().parent

# Directorios del proyecto
TEMPLATES_DIR = BASE_DIR / "templates"
STATIC_DIR = BASE_DIR / "static"


# =====================================================
# INITIALIZE FASTAPI
# =====================================================

app = FastAPI(
    title="NEON SURVIVOR",
    description="Videojuego arcade de supervivencia futurista",
    version="1.0.0",

    # Desactivar telemetría mientras desarrollamos
    telemetry={
        "tracing": False,
        "metrics": False,
        "logs": False
    }
)


# =====================================================
# STATIC FILES
# =====================================================

app.mount(
    "/static",
    StaticFiles(directory=str(STATIC_DIR)),
    name="static"
)


# =====================================================
# HTML TEMPLATES
# =====================================================

templates = Jinja2Templates(
    directory=str(TEMPLATES_DIR)
)


# =====================================================
# HOME PAGE
# =====================================================

@app.get("/")
async def home(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={
            "title": "NEON SURVIVOR"
        }
    )


# =====================================================
# HEALTH CHECK
# =====================================================

@app.get("/health")
async def health():

    return JSONResponse(
        content={
            "status": "online",
            "project": "NEON SURVIVOR",
            "version": "1.0.0"
        }
    )


# =====================================================
# END
# =====================================================
