# Backend - Cyberdeck

Python / FastAPI backend, based on the GDD (sections 4.1 and 4.2).

| File | Content |
|------|---------|
| `main.py` | REST API + WebSocket, timer watch every second |
| `engine.py` | Game engine: phases, timer (`ends_at`), pause / resume, modules 1 to 4, hints |
| `config.py` | Settings (timer, target weight, answers, hints in French and English, MQTT topics) |
| `hardware.py` | MQTT client (reconnects automatically) and USB key watcher |
| `tests/` | Unit tests of the game engine (pytest) |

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
