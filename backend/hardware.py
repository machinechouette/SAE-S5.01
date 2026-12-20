"""Physical inputs: MQTT link with the ESP32 and USB key detection.

MQTT (topics and payloads in config.py): weight on config.TOPIC_WEIGHT, push button and
joystick on config.TOPIC_BUTTON / TOPIC_JOYSTICK, LEDs and buzzer driven on config.TOPIC_FEEDBACK.
paho runs in its own thread, events go back to the asyncio loop.
"""
import asyncio
import json
import math
import os
import sys
import time
import uuid

import paho.mqtt.client as mqtt
import config


def _json(payload: bytes):
    try:
        return json.loads(payload.decode("utf-8"))
    except (UnicodeDecodeError, ValueError):
        return None


def parse_weight(payload: bytes) -> tuple[float, bool] | None:
    """(grams, stable) from a scale message, None if it is unreadable.

    Accepts {"poids": 12.3, "stable": true}, the older {"grams": ...} and a bare number ("12.3"),
    so a first firmware that only prints the reading still works.
    """
    data = _json(payload)
    if isinstance(data, dict):
        value, stable = data.get("poids", data.get("grams")), data.get("stable", True)
    else:
        value, stable = data, True
    if isinstance(value, bool):
        return None
    try:
        grams = float(value)
    except (TypeError, ValueError):
        return None
    if not math.isfinite(grams):  # NaN / inf when the HX711 is not wired
        return None
    if isinstance(stable, str):
        stable = stable.strip().lower() in ("true", "1", "oui", "yes")
    return grams, bool(stable)


def parse_button(payload: bytes) -> bool:
    """True for a press: {"appui": true} (an empty or "1" payload also counts)."""
    data = _json(payload)
    if isinstance(data, dict):
        return data.get("appui") is True
    return payload.strip() in (b"", b"1", b"true")


def parse_joystick(payload: bytes) -> str | None:
    """Direction from {"direction": "haut"} (or a bare "haut"), None if unknown."""
    data = _json(payload)
    direction = data.get("direction") if isinstance(data, dict) else data
    if not isinstance(direction, str):
        direction = payload.decode("utf-8", errors="replace")
    direction = direction.strip().strip('"').lower()
    return direction if direction in config.JOYSTICK_DIRECTIONS else None


class MqttClient:
    def __init__(self, on_weight, on_input=None, clock=time.monotonic):
        # Unique client id: two clients with the same id disconnect each other on the broker
        self.client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, f"cyberdeck-backend-{uuid.uuid4().hex[:6]}")
        self.on_weight = on_weight
        self.on_input = on_input  # called with {"type": "bouton"} or {"type": "joystick", "direction": ...}
        self.clock = clock
        self.loop: asyncio.AbstractEventLoop | None = None

        # What the admin route and the logs show on the day of the hardware test
        self.connected = False
        self.last_weight: dict | None = None  # {"poids", "stable", "at"}
        self.counts = {"poids": 0, "bouton": 0, "joystick": 0, "illisibles": 0}
        self._last_input: dict[str, float] = {}

        self.client.on_connect = self._on_connect
        self.client.on_disconnect = self._on_disconnect
        self.client.on_message = self._on_message
        # Retry every 1 s, then up to every 10 s, while Mosquitto is not reachable
        self.client.reconnect_delay_set(min_delay=1, max_delay=10)

    def _on_connect(self, client, userdata, flags, reason_code, properties):
        if reason_code.is_failure:
            print(f"Erreur MQTT : {reason_code}")
            return
        self.connected = True
        print(f"MQTT connecté à Mosquitto ({config.MQTT_HOST}:{config.MQTT_PORT})")
        # Subscribed again on every reconnection (the broker forgets them)
        client.subscribe([(config.TOPIC_WEIGHT, 0), (config.TOPIC_BUTTON, 1), (config.TOPIC_JOYSTICK, 1)])

    def _on_disconnect(self, client, userdata, flags, reason_code, properties):
        self.connected = False
        if reason_code.is_failure:
            print("MQTT déconnecté de Mosquitto, nouvelle tentative automatique...")

    def _on_message(self, client, userdata, msg):
        if msg.topic == config.TOPIC_WEIGHT:
            reading = parse_weight(msg.payload)
            if reading is None:
                self._unreadable(msg)
                return
            grams, stable = reading
            if self.counts["poids"] == 0:
                print(f"Premier message de la balance reçu : {grams} g")
            self.counts["poids"] += 1
            self.last_weight = {"poids": grams, "stable": stable, "at": self.clock()}
            self._send(self.on_weight, grams, stable)
        elif msg.topic == config.TOPIC_BUTTON:
            if parse_button(msg.payload):
                self._input("bouton", {"type": "bouton"})
            else:
                self._unreadable(msg)
        elif msg.topic == config.TOPIC_JOYSTICK:
            direction = parse_joystick(msg.payload)
            if direction:
                self._input(f"joystick/{direction}", {"type": "joystick", "direction": direction})
            else:
                self._unreadable(msg)

    def _input(self, key: str, event: dict) -> None:
        # The same event twice within DEBOUNCE_SECONDS is a contact bounce or a QoS 1 resend
        now = self.clock()
        if now - self._last_input.get(key, -math.inf) < config.DEBOUNCE_SECONDS:
            return
        self._last_input[key] = now
        self.counts[event["type"]] += 1
        if self.on_input:
            self._send(self.on_input, event)

    def _unreadable(self, msg) -> None:
        self.counts["illisibles"] += 1
        print(f"Message MQTT illisible sur {msg.topic} : {msg.payload[:80]!r}")

    def _send(self, callback, *args) -> None:
        # paho runs in another thread: hand the event over to the asyncio loop of FastAPI
        if self.loop and self.loop.is_running():
            self.loop.call_soon_threadsafe(callback, *args)

    def status(self) -> dict:
        """Link state for /api/admin/hardware."""
        weight = None
        if self.last_weight:
            age = round(self.clock() - self.last_weight["at"], 1)
            weight = {"poids": self.last_weight["poids"], "stable": self.last_weight["stable"],
                      "il_y_a_s": age, "silencieuse": age > config.WEIGHT_SILENCE_SECONDS}
        return {"connecte": self.connected, "broker": f"{config.MQTT_HOST}:{config.MQTT_PORT}",
                "balance": weight, "messages": dict(self.counts)}

    def connect(self) -> None:
        self.loop = asyncio.get_running_loop()
        # connect_async + loop_start: the backend starts even if Mosquitto is not running yet,
        # and paho keeps retrying in the background (first connection and after a broker restart)
        self.client.connect_async(config.MQTT_HOST, config.MQTT_PORT, 60)
        self.client.loop_start()

    def disconnect(self) -> None:
        self.client.disconnect()
        self.client.loop_stop()

    def publish_feedback(self, kind: str, value: int | None = None) -> None:
        # QoS 1: a LED order must not be lost if the Wi-Fi drops a packet
        message = {"action": kind}
        if value is not None:
            message["valeur"] = value
        self.client.publish(config.TOPIC_FEEDBACK, json.dumps(message), qos=1)


class UsbWatcher:
    """Module 3: finds the plugged USB keys and reads their .txt files (read-only).

    Polled every second by main.py instead of pyudev, so it works the same on the
    Raspberry Pi (/media), macOS (/Volumes) and Windows (removable drive letters).
    Keys are identified by their volume label, never by the port.
    """

    def scan(self) -> list[dict]:
        """Plugged keys, as [{"label": ..., "fichiers": [{"nom": ..., "contenu": ...}]}]."""
        keys = [self._read(label, root) for label, root in self._mount_points()]
        return sorted(keys, key=lambda k: k["label"])

    def _mount_points(self) -> list[tuple[str, str]]:
        found = []
        if os.path.isdir(config.FAKE_USB_DIR):
            for name in os.listdir(config.FAKE_USB_DIR):
                path = os.path.join(config.FAKE_USB_DIR, name)
                if os.path.isdir(path):
                    found.append((name, path))
        if sys.platform == "win32":
            found += self._windows_drives()
        elif sys.platform == "darwin":
            for name in os.listdir("/Volumes"):
                path = os.path.join("/Volumes", name)
                if os.path.realpath(path) != "/":  # skip the system disk
                    found.append((name, path))
        else:
            # Raspberry Pi OS mounts keys on /media/<user>/<label>
            with open("/proc/mounts", encoding="utf-8") as mounts:
                for line in mounts:
                    path = line.split()[1].replace("\040", " ")
                    if path.startswith(("/media/", "/run/media/")):
                        found.append((os.path.basename(path), path))
        return found

    def _windows_drives(self) -> list[tuple[str, str]]:
        import ctypes

        kernel32 = ctypes.windll.kernel32
        kernel32.SetErrorMode(1)  # no "insert a disk" popup on empty card readers
        drives = []
        bitmask = kernel32.GetLogicalDrives()
        for i in range(26):
            root = f"{chr(65 + i)}:\\"
            if not bitmask & (1 << i) or kernel32.GetDriveTypeW(root) != 2:  # 2 = removable
                continue
            label = ctypes.create_unicode_buffer(261)
            if kernel32.GetVolumeInformationW(root, label, 261, None, None, None, None, 0):
                drives.append((label.value or root[:2], root))
        return drives

    def _read(self, label: str, root: str) -> dict:
        files = []
        try:
            names = sorted(os.listdir(root))
        except OSError:
            names = []
        for name in names:
            path = os.path.join(root, name)
            if not name.lower().endswith(".txt") or name.startswith(".") or not os.path.isfile(path):
                continue
            try:
                with open(path, "rb") as f:
                    content = f.read(config.USB_MAX_FILE_BYTES)
            except OSError:
                continue
            # utf-8-sig drops the invisible BOM that Windows Notepad adds at the start of the file
            files.append({"nom": name, "contenu": content.decode("utf-8-sig", errors="replace")})
            if len(files) >= config.USB_MAX_FILES:
                break
        return {"label": label, "fichiers": files}
