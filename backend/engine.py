"""Game engine: state machine, timer, puzzle validation and hints.

Independent from FastAPI and MQTT so it can be unit tested: the API, the MQTT client
and the USB watcher call these methods, then broadcast full_state().

TODO:
- save the game in the database (current_game) to survive a backend restart (#54)
"""

import time
import unicodedata
from enum import Enum
from typing import Callable

import config

Clock = Callable[[], float]


class Phase(str, Enum):
    # Values match the phase names used by the frontend (frontend/src/types/game.ts)
    HOME = "ACCUEIL"
    HUB = "HUB"  # main screen: timer + state of the 5 modules
    MODULE_1 = "MODULE_1"  # controls: color sequence on the Xbox controller
    MODULE_2 = "MODULE_2"  # sensors: right weight on the scale (ESP32)
    MODULE_3 = "MODULE_3"  # data: USB keys + coded message
    MODULE_4 = "MODULE_4"  # system: component cards + final password
    MODULE_5 = "MODULE_5"  # TODO: puzzle still to define in the GDD
    CHOICE = "CHOIX"
    END_FREE = "FIN_LIBRE"
    END_CLOSED = "FIN_FERMEE"
    END_DEFEAT = "FIN_DEFAITE"
    HOPPER = "HOPPER"


MODULES = (Phase.MODULE_1, Phase.MODULE_2, Phase.MODULE_3, Phase.MODULE_4, Phase.MODULE_5)
PLAYING = (Phase.HUB, *MODULES)
ENDINGS = (Phase.END_FREE, Phase.END_CLOSED, Phase.END_DEFEAT)


class InvalidTransition(Exception):
    pass


class NoAnswersLeft(Exception):
    pass


class Timer:
    """The timer is an end time (ends_at), not a counter."""

    def __init__(self, duration: float, clock: Clock) -> None:
        self.duration = duration
        self.clock = clock
        self.ends_at: float | None = None
        self.frozen: float | None = None

    def start(self) -> None:
        self.ends_at = self.clock() + self.duration
        self.frozen = None

    def stop(self) -> None:
        self.frozen = self.remaining()
        self.ends_at = None

    def resume(self) -> None:
        """Restarts a stopped timer from the time it had left."""
        if self.frozen is not None:
            self.ends_at = self.clock() + self.frozen
            self.frozen = None

    def remaining(self) -> float:
        if self.frozen is not None:
            return self.frozen
        if self.ends_at is None:
            return self.duration
        return max(0.0, self.ends_at - self.clock())

    def expired(self) -> bool:
        return self.ends_at is not None and self.clock() >= self.ends_at


class WeightValidator:
    """Module 2: the weight must stay within tolerance and stable for a minimum time."""

    def __init__(self, target: float, tolerance: float, stable_seconds: float) -> None:
        self.target = target
        self.tolerance = tolerance
        self.stable_seconds = stable_seconds
        self.correct_since: float | None = None

    def measure(self, grams: float, stable: bool, now: float) -> bool:
        if not stable or abs(grams - self.target) > self.tolerance:
            self.correct_since = None
            return False
        if self.correct_since is None:
            self.correct_since = now
        return now - self.correct_since >= self.stable_seconds


class Hints:
    """Per module: light hint (1), precise hint (2), then the answer (3), limited per game.

    texts: {language: {module: [light, precise, answer]}}
    """

    def __init__(self, texts: dict[str, dict[int, list[str]]], max_answers: int) -> None:
        self.texts = texts
        self.max_answers = max_answers
        self.reset()

    def reset(self) -> None:
        self.levels: dict[int, int] = {}
        self.answers_used = 0

    def answers_left(self) -> int:
        return self.max_answers - self.answers_used

    def next(self, module: int, lang: str = config.DEFAULT_LANGUAGE) -> dict:
        current = self.levels.get(module, 0)
        level = min(current + 1, 3)
        if level == 3 and current < 3:
            if self.answers_left() == 0:
                raise NoAnswersLeft
            self.answers_used += 1
        self.levels[module] = level
        return {
            "level": level,
            "text": self.texts.get(lang, self.texts[config.DEFAULT_LANGUAGE])[module][level - 1],
            "answers_left": self.answers_left(),
        }


def check_message(value: str, expected: str = config.DECODED_MESSAGE) -> bool:
    """Module 3: ignores case, spaces, punctuation and accents ("sous l'écran" == "SOUSLECRAN")."""
    def normalize(text: str) -> str:
        text = unicodedata.normalize("NFKD", text)
        return "".join(c for c in text if c.isalnum()).upper()
    return normalize(value) == normalize(expected)


def check_password(value: str, password: str = config.PASSWORD) -> bool:
    """Module 4: ignores case and spaces."""
    return "".join(value.split()).upper() == password.upper()


class GameEngine:
    def __init__(
        self,
        active_modules: tuple[str, ...] = config.ACTIVE_MODULES,
        clock: Clock = time.time,
    ) -> None:
        self.active_modules = tuple(Phase(m) for m in active_modules)
        self.clock = clock
        self.hints = Hints(config.HINT_TEXTS, config.MAX_ANSWERS)
        self.reset()

    def reset(self) -> None:
        self.phase = Phase.HOME
        self.paused = False  # True when the player went back home in the middle of a game
        self.repaired: list[Phase] = []
        self.timer = Timer(config.TIMER_SECONDS, self.clock)
        self.hints.reset()
        self.weight = WeightValidator(
            config.TARGET_WEIGHT_G, config.WEIGHT_TOLERANCE_G, config.STABLE_SECONDS
        )

    def _require(self, *phases: Phase) -> None:
        if self.phase not in phases:
            raise InvalidTransition(f"not allowed in phase {self.phase.value}")

    def start(self) -> None:
        """LANCER on the home screen: new game, or resume the paused one."""
        self._require(Phase.HOME)
        if self.paused:
            self.timer.resume()
            self.paused = False
        else:
            self.timer.start()
        self.phase = Phase.HUB

    def new_game(self) -> None:
        """NOUVELLE PARTIE on the home screen: drops the paused game and starts again."""
        self._require(Phase.HOME)
        self.reset()
        self.start()

    def go_home(self) -> None:
        """Back to the home screen during a game: the timer is frozen, progress is kept."""
        if self.check_time():
            return
        self._require(*PLAYING)
        self.timer.stop()
        self.paused = True
        self.phase = Phase.HOME

    def open_module(self) -> None:
        """From the hub, enter the next module to repair (fixed order)."""
        if self.check_time():
            return
        self._require(Phase.HUB)
        self.phase = next(m for m in self.active_modules if m not in self.repaired)
        self.weight.correct_since = None  # a reading from before does not count

    def repair_current_module(self) -> None:
        self._require(*MODULES)
        self.repaired.append(self.phase)
        if len(self.repaired) < len(self.active_modules):
            self.phase = Phase.HUB
        else:
            # Last module repaired: the forced update is stopped
            self.timer.stop()
            self.phase = Phase.CHOICE

    def check_time(self) -> bool:
        """Called every second: switches to defeat when the timer has expired."""
        if self.phase in PLAYING and self.timer.expired():
            self.phase = Phase.END_DEFEAT
            return True
        return False

    def on_weight(self, grams: float, stable: bool) -> bool:
        """Scale measurement (from MQTT). Returns True when module 2 has just been repaired."""
        if self.check_time() or self.phase != Phase.MODULE_2:
            return False
        if self.weight.measure(grams, stable, self.clock()):
            self.repair_current_module()
            return True
        return False

    def on_controls_success(self) -> None:
        """Module 1: the frontend reads the Xbox controller (Gamepad API) and reports the full sequence."""
        if self.check_time():
            return
        self._require(Phase.MODULE_1)
        self.repair_current_module()

    def on_message(self, value: str) -> bool:
        """Module 3: the decoded message typed by the player, read from the file on the USB key."""
        if self.check_time():
            return False
        self._require(Phase.MODULE_3)
        if check_message(value):
            self.repair_current_module()
            return True
        return False

    def on_password(self, value: str) -> bool:
        self._require(Phase.MODULE_4)
        if check_password(value):
            self.repair_current_module()
            return True
        return False

    def ask_hint(self, lang: str = config.DEFAULT_LANGUAGE) -> dict:
        self._require(*MODULES)
        return self.hints.next(MODULES.index(self.phase) + 1, lang)

    def choose(self, accept: bool) -> None:
        self._require(Phase.CHOICE)
        self.phase = Phase.END_CLOSED if accept else Phase.END_FREE

    def go_to_hopper(self) -> None:
        self._require(*ENDINGS)
        self.phase = Phase.HOPPER

    def full_state(self) -> dict:
        """State sent to the frontend (REST and WebSocket)."""
        modules = {}
        for i, module in enumerate(MODULES, start=1):
            if module in self.repaired:
                modules[str(i)] = "repaired"
            elif module == self.phase:
                modules[str(i)] = "active"
            else:
                modules[str(i)] = "locked"
        return {
            "phase": self.phase.value,
            "remaining_s": round(self.timer.remaining(), 1),
            "modules": modules,
            "answers_left": self.hints.answers_left(),
            "paused": self.paused,
            # Numbers of the modules in play ("1".."5"), so the screens only show those
            "active_modules": [str(MODULES.index(m) + 1) for m in self.active_modules],
            # Lucy's message: one fragment per repaired module, in repair order. Both languages
            # are sent because the same state is broadcast to every screen.
            "fragments": {
                lang: [texts[MODULES.index(m) + 1] for m in self.repaired]
                for lang, texts in config.MESSAGE_FRAGMENTS.items()
            },
        }
