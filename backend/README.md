# Backend - Cyberdeck

Python / FastAPI backend, based on the GDD (sections 4.1 and 4.2).

| File | Content |
|------|---------|
| `main.py` | REST API + WebSocket, timer watch every second |
| `engine.py` | Game engine: phases, timer (`ends_at`), pause / resume, modules 1 to 4, hints |
| `config.py` | Settings (timer, target weight, answers, hints in French and English, MQTT topics) |
| `hardware.py` | MQTT client (reconnects automatically, scale, button, joystick, LEDs) and USB key watcher |
| `tests/` | Unit tests of the game engine and of the MQTT messages (pytest) |

## Status

- Playable from start to finish: home → hub → modules 1 to 4 → ethical choice → endings → Hopper screen; defeat when the 20 minutes run out.
- Home button during a game: the game is paused (timer frozen, progress kept), then CONTINUER or NOUVELLE PARTIE.
- Lucy's message: each repaired module reveals a fragment, sent in `fragments` (`{"fr": [...], "en": [...]}`) of the game state; texts in `config.py` (`MESSAGE_FRAGMENTS`).
- Hints: light → precise → answer, 2 answers per game, in French or English (`?lang=en`).
- To do: database and autosave (#16, #54), module 5 (#15), admin PIN (#21).

## Run

```
pip install -r requirements.txt
uvicorn main:app --reload     # API docs: http://localhost:8000/docs
pytest
```

Without the ESP32, send weights with `POST /api/game/weight` `{"poids": 12.0, "stable": true}` (same name as on MQTT).

## MQTT contract with the board

| Topic | Direction | Payload | QoS |
|-------|-----------|---------|-----|
| `cyberdeck/module2/poids` | board → backend | `{"poids": 12.3, "stable": true}`, every 0.2 to 0.5 s | 0 |
| `cyberdeck/bouton` | board → backend | `{"appui": true}` on each press | 1 |
| `cyberdeck/joystick` | board → backend | `{"direction": "haut"}` (`haut`, `bas`, `gauche`, `droite`) | 1 |
| `cyberdeck/feedback` | backend → board | `{"action": "succes"}`, `{"action": "defaite"}`, `{"action": "jauge", "valeur": 2}` | 1 |

The backend is tolerant for a first firmware: a bare number (`12.3`) is read as a stable weight,
`"stable"` is optional, NaN readings are dropped, and a second identical button / joystick event
within 0.15 s is ignored (bounce). The screens get the button and joystick as a WebSocket event
`{"event": "input", "data": {"type": "joystick", "direction": "haut"}}`.

## Hardware test checklist

1. **Broker reachable by the board.** By default Mosquitto 2 only listens on the computer itself.
   On the Raspberry Pi, `pi/setup.sh` installs `pi/mosquitto-cyberdeck.conf`. On a PC, start it with
   `mosquitto -c pi/mosquitto-cyberdeck.conf -v` and allow port 1883 in the firewall.
   The board and the computer must be on the same Wi-Fi; the board uses the computer's IP (`ipconfig` / `hostname -I`).
2. **See what the board sends**, without the backend: `mosquitto_sub -v -t "cyberdeck/#"`.
3. **Start the backend**, then open `GET /api/admin/hardware` (or http://localhost:8000/docs):
   `mqtt.connecte`, the last weight and its age (`silencieuse: true` = no reading for 5 s),
   the message counters (`illisibles` > 0 = wrong payload format) and the USB keys seen.
4. **LEDs and buzzer:** `POST /api/admin/leds` sends green, gauge 0 to 4, red, one per second.
5. **Calibrate module 2:** weigh the right beads, then set the target without changing the code:
   `CYBERDECK_TARGET_WEIGHT_G=13.5` (also `CYBERDECK_WEIGHT_TOLERANCE_G`, `CYBERDECK_STABLE_SECONDS`,
   `CYBERDECK_MQTT_HOST`, `CYBERDECK_MQTT_PORT`). On the Pi, add an `Environment=` line to the service.
   On Windows: `set CYBERDECK_TARGET_WEIGHT_G=13.5` in the backend window before `uvicorn`.
6. **USB keys (module 3):** plug the key, it must appear in `/api/admin/hardware` under its volume label.
   On the Pi this needs the desktop session (automatic mount in `/media/<user>/`).
7. **Full game** with the board, then close the simulator window: it also publishes 0 g on the scale topic.
