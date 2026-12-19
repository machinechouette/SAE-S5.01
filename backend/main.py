"""Backend entry point: REST API and WebSocket for the frontend.

Run: uvicorn main:app --reload, then open http://localhost:8000/docs

Hardware test: GET /api/admin/hardware shows the MQTT link, the last weight and the USB keys,
POST /api/admin/leds plays every LED order once (checklist in README.md).

TODO: admin PIN on the /api/admin routes
"""
from pathlib import Path
from fastapi.staticfiles import StaticFiles

import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import AliasChoices, BaseModel, Field

from engine import GameEngine, InvalidTransition, NoAnswersLeft, Phase

import config
from hardware import MqttClient, UsbWatcher

game = GameEngine()
screens: set[WebSocket] = set()
usb_watcher = UsbWatcher()
usb_key: dict | None = None  # key shown on the module 3 screen: the last one plugged in

def on_mqtt_weight(grams: float, stable: bool):
    # On insère l'action dans la boucle asynchrone pour mettre à jour le jeu et déclencher le broadcast WebSocket
    asyncio.create_task(handle_weight(grams, stable))

def on_mqtt_input(event: dict):
    # Push button / joystick: forwarded as is, the screens decide what it does
    asyncio.create_task(send_all({"event": "input", "data": event}))


mqtt_client = MqttClient(on_mqtt_weight, on_mqtt_input)


async def send_all(message: dict):
    for ws in list(screens):
        try:
            await ws.send_json(message)
        except Exception:
            screens.discard(ws)


async def broadcast():
    """Send the full game state to every connected screen."""
    await send_all({"event": "state", "data": game.full_state()})


def notify_hardware(phase_before: Phase, repaired_before: int):
    """Drive the LEDs after a change: green on repair, red on defeat, gauge = repaired modules."""
    repaired = len(game.repaired)
    if repaired > repaired_before:
        mqtt_client.publish_feedback("succes")
    if repaired != repaired_before:
        mqtt_client.publish_feedback("jauge", repaired)
    if game.phase == Phase.END_DEFEAT and phase_before != Phase.END_DEFEAT:
        mqtt_client.publish_feedback("defaite")


async def watch_timer():
    # Every second: check for defeat and refresh the timer on the screens
    while True:
        if game.check_time():
            mqtt_client.publish_feedback("defaite")
        await broadcast()
        await asyncio.sleep(1)


async def watch_usb():
    # Every second: look for plugged / unplugged keys and push the current one to the screens
    global usb_key
    known: dict[str, dict] = {}
    while True:
        try:
            keys = {k["label"]: k for k in await asyncio.to_thread(usb_watcher.scan)}
        except Exception as e:
            print(f"USB scan failed: {e}")
            keys = known
        new = [label for label in keys if label not in known]
        if new:
            current = keys[new[-1]]
        elif usb_key and usb_key["label"] in keys:
            current = keys[usb_key["label"]]  # same key, files may have changed
        else:
            current = next(iter(keys.values()), None)
        known = keys
        if current != usb_key:
            usb_key = current
            await send_all({"event": "usb", "data": usb_key})
        await asyncio.sleep(config.USB_SCAN_SECONDS)


@asynccontextmanager
async def lifespan(app: FastAPI):
    tasks = [asyncio.create_task(watch_timer()), asyncio.create_task(watch_usb())]
    mqtt_client.connect()
    yield
    for task in tasks:
        task.cancel()
    mqtt_client.disconnect()


app = FastAPI(title="Cyberdeck - Backend", lifespan=lifespan)


class Weight(BaseModel):
    # Same name as on MQTT ("poids"); "grams" is still accepted for older scripts
    poids: float = Field(validation_alias=AliasChoices("poids", "grams"))
    stable: bool = True


class Message(BaseModel):
    value: str


class Password(BaseModel):
    value: str


class Choice(BaseModel):
    accept: bool


async def run(action):
    phase_before, repaired_before = game.phase, len(game.repaired)
    try:
        action()
    except InvalidTransition as e:
        raise HTTPException(409, str(e))
    notify_hardware(phase_before, repaired_before)
    await broadcast()
    return game.full_state()


async def handle_weight(grams: float, stable: bool):
    # Live reading for the module 2 screen (the target is not sent: the player has to find it)
    await send_all({"event": "weight", "data": {"poids": grams, "stable": stable}})
    return await run(lambda: game.on_weight(grams, stable))


@app.post("/api/game/start")
async def start():
    return await run(game.start)


@app.post("/api/game/new")
async def new_game():
    # NOUVELLE PARTIE on the home screen, when a game was paused
    return await run(game.new_game)


@app.post("/api/game/home")
async def home():
    # Back to the home screen: the game is paused and can be resumed with /api/game/start
    return await run(game.go_home)


@app.get("/api/game/state")
def state():
    return game.full_state()


@app.post("/api/game/module")
async def open_module():
    return await run(game.open_module)


@app.post("/api/game/weight")
async def weight(body: Weight):
    # Software-only mode and testing without the Arduino; MQTT goes through handle_weight too
    return await handle_weight(body.poids, body.stable)


@app.post("/api/game/controls")
async def controls():
    # Module 1: sent by the frontend once the whole color sequence is reproduced on the controller
    return await run(game.on_controls_success)


@app.post("/api/game/message")
async def message(body: Message):
    # Module 3: the decoded message typed by the player
    return await run(lambda: game.on_message(body.value))


@app.post("/api/game/password")
async def password(body: Password):
    return await run(lambda: game.on_password(body.value))


@app.post("/api/game/hint")
async def hint(lang: str = config.DEFAULT_LANGUAGE):
    try:
        result = game.ask_hint(lang if lang in config.LANGUAGES else config.DEFAULT_LANGUAGE)
    except InvalidTransition as e:
        raise HTTPException(409, str(e))
    except NoAnswersLeft:
        raise HTTPException(403, "no answers left")
    await broadcast()
    return result


@app.post("/api/game/choice")
async def choice(body: Choice):
    return await run(lambda: game.choose(body.accept))


@app.post("/api/game/hopper")
async def hopper():
    return await run(game.go_to_hopper)


@app.get("/api/admin/hardware")
async def hardware_status():
    # Diagnosis for the hardware test: is the board talking, which keys are seen
    keys = await asyncio.to_thread(usb_watcher.scan)
    return {
        "mqtt": mqtt_client.status(),
        "usb": [{"label": k["label"], "fichiers": [f["nom"] for f in k["fichiers"]]} for k in keys],
        "module_2": {"cible_g": config.TARGET_WEIGHT_G, "tolerance_g": config.WEIGHT_TOLERANCE_G,
                     "stable_s": config.STABLE_SECONDS},
    }


@app.post("/api/admin/leds")
async def leds_test():
    # Sends every feedback order, one per second: green, gauge 0 to 4, red, then gauge back
    if not mqtt_client.connected:
        raise HTTPException(503, "MQTT not connected")
    orders = [("succes", None)] + [("jauge", n) for n in range(5)] + [("defaite", None)]
    for kind, value in orders:
        mqtt_client.publish_feedback(kind, value)
        await asyncio.sleep(1)
    mqtt_client.publish_feedback("jauge", len(game.repaired))
    return {"envoyes": len(orders) + 1}


@app.post("/api/admin/reset")
async def reset():
    return await run(game.reset)


@app.websocket("/ws")
async def live(ws: WebSocket):
    await ws.accept()
    screens.add(ws)
    await ws.send_json({"event": "state", "data": game.full_state()})
    await ws.send_json({"event": "usb", "data": usb_key})
    try:
        while True:
            await ws.receive_text()  # screens only listen, this just detects the disconnect
    except WebSocketDisconnect:
        screens.discard(ws)

FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"
if FRONTEND_DIST.is_dir():
    app.mount("/", StaticFiles(directory=FRONTEND_DIST, html=True), name="frontend")
