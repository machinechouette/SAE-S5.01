"""MQTT messages from the board: parsing, debounce and link status (no broker needed)."""
import importlib
from types import SimpleNamespace

import pytest

import config
import hardware
from hardware import MqttClient, parse_button, parse_joystick, parse_weight


@pytest.mark.parametrize("payload, expected", [
    (b'{"poids": 12.3, "stable": true}', (12.3, True)),
    (b'{"poids": 12.3, "stable": false}', (12.3, False)),
    (b'{"grams": 4}', (4.0, True)),  # older firmware
    (b'{"poids": "11.5"}', (11.5, True)),  # number sent as text
    (b'12.3', (12.3, True)),  # bare reading
    (b'{"poids": 12, "stable": "false"}', (12.0, False)),
    (b'-0.4', (-0.4, True)),  # tare drift around 0 is kept
])
def test_weight_messages_accepted(payload, expected):
    assert parse_weight(payload) == expected


@pytest.mark.parametrize("payload", [
    b"", b"abc", b"{}", b'{"poids": null}', b'{"poids": true}', b"nan", b'{"poids": "inf"}', b"\xff\xfe",
])
def test_weight_messages_refused(payload):
    assert parse_weight(payload) is None


def test_button_and_joystick_messages():
    assert parse_button(b'{"appui": true}') and parse_button(b"1") and parse_button(b"")
    assert not parse_button(b'{"appui": false}')
    assert parse_joystick(b'{"direction": "gauche"}') == "gauche"
    assert parse_joystick(b"HAUT") == "haut"
    assert parse_joystick(b'"bas"') == "bas"
    assert parse_joystick(b'{"direction": "nord"}') is None


class FakeClock:
    def __init__(self):
        self.now = 100.0

    def __call__(self):
        return self.now


def make_client():
    clock = FakeClock()
    weights, inputs = [], []
    client = MqttClient(lambda g, s: weights.append((g, s)), inputs.append, clock=clock)
    # No asyncio loop in the tests: callbacks are called directly
    client._send = lambda callback, *args: callback(*args)
    return client, clock, weights, inputs


def message(topic, payload):
    return SimpleNamespace(topic=topic, payload=payload)


def test_bounces_are_ignored_but_real_presses_pass():
    client, clock, _, inputs = make_client()
    client._on_message(None, None, message(config.TOPIC_BUTTON, b'{"appui": true}'))
    clock.now += 0.05  # contact bounce
    client._on_message(None, None, message(config.TOPIC_BUTTON, b'{"appui": true}'))
    clock.now += 0.5  # second real press
    client._on_message(None, None, message(config.TOPIC_BUTTON, b'{"appui": true}'))
    client._on_message(None, None, message(config.TOPIC_JOYSTICK, b'{"direction": "haut"}'))
    clock.now += 0.05  # another direction right away is not a bounce
    client._on_message(None, None, message(config.TOPIC_JOYSTICK, b'{"direction": "bas"}'))
    assert inputs == [{"type": "bouton"}, {"type": "bouton"},
                      {"type": "joystick", "direction": "haut"}, {"type": "joystick", "direction": "bas"}]
    assert client.counts["bouton"] == 2 and client.counts["joystick"] == 2


def test_weight_status_and_unreadable_messages():
    client, clock, weights, _ = make_client()
    assert client.status()["balance"] is None
    client._on_message(None, None, message(config.TOPIC_WEIGHT, b'{"poids": 12.0, "stable": true}'))
    client._on_message(None, None, message(config.TOPIC_WEIGHT, b"garbage"))
    assert weights == [(12.0, True)]
    assert client.counts["poids"] == 1 and client.counts["illisibles"] == 1
    assert client.status()["balance"]["silencieuse"] is False
    clock.now += config.WEIGHT_SILENCE_SECONDS + 1  # scale unplugged
    assert client.status()["balance"]["silencieuse"] is True


def test_hardware_values_from_environment(monkeypatch):
    monkeypatch.setenv("CYBERDECK_TARGET_WEIGHT_G", "13,5")  # comma typed on a French keyboard
    monkeypatch.setenv("CYBERDECK_MQTT_HOST", "192.168.4.1")
    monkeypatch.setenv("CYBERDECK_MQTT_PORT", "not a port")
    try:
        importlib.reload(config)
        assert config.TARGET_WEIGHT_G == 13.5
        assert config.MQTT_HOST == "192.168.4.1"
        assert config.MQTT_PORT == 1883  # wrong value ignored
    finally:
        monkeypatch.undo()
        importlib.reload(config)
        importlib.reload(hardware)
