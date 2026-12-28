import pytest

import config
from engine import (
    GameEngine,
    InvalidTransition,
    NoAnswersLeft,
    Phase,
    check_message,
    check_password,
)

ALL_MODULES = ("MODULE_1", "MODULE_2", "MODULE_3", "MODULE_4")


class FakeClock:
    def __init__(self) -> None:
        self.now = 1000.0

    def __call__(self) -> float:
        return self.now


@pytest.fixture
def clock():
    return FakeClock()


@pytest.fixture
def game(clock):
    g = GameEngine(active_modules=("MODULE_2",), clock=clock)
    g.start()
    return g


def hold_weight(game, clock, grams, seconds, stable=True):
    repaired = False
    for _ in range(int(seconds * 5) + 1):
        repaired = game.on_weight(grams, stable) or repaired
        clock.now += 0.2
    return repaired


def repair_weight(game, clock):
    game.open_module()
    assert hold_weight(game, clock, config.TARGET_WEIGHT_G, config.STABLE_SECONDS)


def play_until_choice(game, clock):
    game.open_module()
    game.on_controls_success()
    repair_weight(game, clock)
    game.open_module()
    assert game.on_message(config.DECODED_MESSAGE)
    game.open_module()
    assert game.on_password(config.PASSWORD)


def test_game_starts_at_home_then_goes_to_hub(clock):
    g = GameEngine(active_modules=("MODULE_2",), clock=clock)
    assert g.phase == Phase.HOME
    g.start()
    assert g.phase == Phase.HUB


def test_cannot_start_twice(game):
    with pytest.raises(InvalidTransition):
        game.start()


def test_cannot_open_a_module_before_starting(clock):
    g = GameEngine(active_modules=("MODULE_2",), clock=clock)
    with pytest.raises(InvalidTransition):
        g.open_module()


def test_cannot_open_a_module_outside_the_hub(game):
    game.open_module()
    with pytest.raises(InvalidTransition):
        game.open_module()


def test_open_module_enters_the_first_active_module(game):
    game.open_module()
    assert game.phase == Phase.MODULE_2


def test_modules_follow_the_fixed_order(clock):
    g = GameEngine(active_modules=ALL_MODULES, clock=clock)
    g.start()
    seen = []
    g.open_module(); seen.append(g.phase); g.on_controls_success()
    g.open_module(); seen.append(g.phase); hold_weight(g, clock, config.TARGET_WEIGHT_G, config.STABLE_SECONDS)
    g.open_module(); seen.append(g.phase); g.on_message(config.DECODED_MESSAGE)
    g.open_module(); seen.append(g.phase); g.on_password(config.PASSWORD)
    assert seen == [Phase.MODULE_1, Phase.MODULE_2, Phase.MODULE_3, Phase.MODULE_4]
    assert g.phase == Phase.CHOICE


def test_repaired_module_goes_back_to_hub_when_others_remain(clock):
    g = GameEngine(active_modules=("MODULE_1", "MODULE_2"), clock=clock)
    g.start()
    g.open_module()
    g.on_controls_success()
    assert g.phase == Phase.HUB
    assert g.full_state()["modules"]["1"] == "repaired"


def test_right_weight_held_long_enough_repairs_module_2(game, clock):
    game.open_module()
    assert hold_weight(game, clock, config.TARGET_WEIGHT_G + 0.4, config.STABLE_SECONDS)
    assert game.phase == Phase.CHOICE
    assert game.full_state()["modules"]["2"] == "repaired"


def test_right_weight_too_briefly_does_not_repair(game, clock):
    game.open_module()
    assert not hold_weight(game, clock, config.TARGET_WEIGHT_G, config.STABLE_SECONDS / 2)
    assert game.phase == Phase.MODULE_2


def test_wrong_or_unstable_weight_does_not_repair(game, clock):
    game.open_module()
    assert not hold_weight(game, clock, config.TARGET_WEIGHT_G + 3, 3.0)
    assert not hold_weight(game, clock, config.TARGET_WEIGHT_G, 3.0, stable=False)


def test_leaving_the_target_resets_the_stability_window(game, clock):
    game.open_module()
    hold_weight(game, clock, config.TARGET_WEIGHT_G, 1.5)
    game.on_weight(config.TARGET_WEIGHT_G + 8, True)
    assert not hold_weight(game, clock, config.TARGET_WEIGHT_G, 1.0)


def test_weight_is_ignored_outside_module_2(game, clock):
    assert not hold_weight(game, clock, config.TARGET_WEIGHT_G, 3.0)
    assert game.phase == Phase.HUB


def test_controls_success_repairs_module_1(clock):
    g = GameEngine(active_modules=("MODULE_1",), clock=clock)
    g.start()
    g.open_module()
    g.on_controls_success()
    assert g.phase == Phase.CHOICE


def test_controls_success_refused_outside_module_1(game):
    with pytest.raises(InvalidTransition):
        game.on_controls_success()


def test_controls_success_after_timeout_means_defeat(clock):
    g = GameEngine(active_modules=("MODULE_1",), clock=clock)
    g.start()
    g.open_module()
    clock.now += config.TIMER_SECONDS + 1
    g.on_controls_success()
    assert g.phase == Phase.END_DEFEAT


def test_right_message_repairs_module_3_and_wrong_one_does_not(clock):
    g = GameEngine(active_modules=("MODULE_3",), clock=clock)
    g.start()
    g.open_module()
    assert not g.on_message("pas le bon message")
    assert g.phase == Phase.MODULE_3
    assert g.on_message(config.DECODED_MESSAGE.lower())
    assert g.phase == Phase.CHOICE


def test_message_ignores_case_spaces_punctuation_and_accents():
    assert check_message("sous le clavier", "SOUS LE CLAVIER")
    assert check_message("  Sous-le clavier ! ", "SOUS LE CLAVIER")
    assert check_message("Sous l'écran !", "SOUSLECRAN")
    assert not check_message("sous la table", "SOUS LE CLAVIER")


def test_message_refused_outside_module_3(game):
    with pytest.raises(InvalidTransition):
        game.on_message(config.DECODED_MESSAGE)


def test_usb_watcher_reads_only_txt_files_of_fake_keys(tmp_path, monkeypatch):
    from hardware import UsbWatcher

    key = tmp_path / "LUCY_01"
    key.mkdir()
    (key / "message.txt").write_text("hello", encoding="utf-8")
    (key / "photo.jpg").write_bytes(b"x")
    monkeypatch.setattr(config, "FAKE_USB_DIR", str(tmp_path))
    keys = [k for k in UsbWatcher().scan() if k["label"] == "LUCY_01"]
    assert keys == [{"label": "LUCY_01", "fichiers": [{"nom": "message.txt", "contenu": "hello"}]}]


def test_right_password_repairs_module_4_and_wrong_one_does_not(clock):
    g = GameEngine(active_modules=("MODULE_4",), clock=clock)
    g.start()
    g.open_module()
    assert not g.on_password("GRACE")
    assert g.phase == Phase.MODULE_4
    assert g.on_password(" hopper ")
    assert g.phase == Phase.CHOICE


def test_password_ignores_case_and_spaces():
    assert check_password("h o p p e r")
    assert not check_password("HOPPE")


def test_timer_expiry_means_defeat(game, clock):
    clock.now += config.TIMER_SECONDS
    assert game.check_time()
    assert game.phase == Phase.END_DEFEAT


def test_opening_a_module_after_the_timer_means_defeat(game, clock):
    clock.now += config.TIMER_SECONDS
    game.open_module()
    assert game.phase == Phase.END_DEFEAT


def test_weight_ignored_after_defeat(game, clock):
    game.open_module()
    clock.now += config.TIMER_SECONDS
    assert not hold_weight(game, clock, config.TARGET_WEIGHT_G, 3.0)
    assert game.phase == Phase.END_DEFEAT


def test_timer_stops_when_last_module_is_repaired(game, clock):
    repair_weight(game, clock)
    remaining = game.timer.remaining()
    clock.now += 60 * 60
    assert game.timer.remaining() == remaining
    assert not game.check_time()


def test_full_game_ends_on_the_free_deck_then_hopper(clock):
    g = GameEngine(active_modules=ALL_MODULES, clock=clock)
    g.start()
    play_until_choice(g, clock)
    g.choose(accept=False)
    assert g.phase == Phase.END_FREE
    g.go_to_hopper()
    assert g.phase == Phase.HOPPER


def test_accepting_the_update_closes_the_deck(game, clock):
    repair_weight(game, clock)
    game.choose(accept=True)
    assert game.phase == Phase.END_CLOSED


def test_choice_and_hopper_not_allowed_during_the_game(game):
    with pytest.raises(InvalidTransition):
        game.choose(accept=False)
    with pytest.raises(InvalidTransition):
        game.go_to_hopper()


def test_hints_go_light_precise_answer_and_not_in_hub(game):
    with pytest.raises(InvalidTransition):
        game.ask_hint()
    game.open_module()
    assert [game.ask_hint()["level"] for _ in range(4)] == [1, 2, 3, 3]
    assert game.hints.answers_left() == config.MAX_ANSWERS - 1


def test_only_two_answers_per_game(clock):
    g = GameEngine(active_modules=("MODULE_2",), clock=clock)
    g.start()
    g.open_module()
    for module in (1, 3):
        for _ in range(3):
            g.hints.next(module)
    assert g.hints.answers_left() == 0
    g.ask_hint(), g.ask_hint()
    with pytest.raises(NoAnswersLeft):
        g.ask_hint()


def test_reset_goes_back_home_with_a_fresh_game(game, clock):
    game.open_module()
    game.ask_hint()
    clock.now += 60
    game.reset()
    state = game.full_state()
    assert game.phase == Phase.HOME
    assert state["answers_left"] == config.MAX_ANSWERS
    assert state["remaining_s"] == config.TIMER_SECONDS
    assert set(state["modules"].values()) == {"locked"}


def test_going_home_pauses_the_game_and_keeps_progress(clock):
    g = GameEngine(active_modules=("MODULE_1", "MODULE_2"), clock=clock)
    g.start()
    g.open_module()
    g.on_controls_success()
    g.open_module()
    clock.now += 100
    g.go_home()
    state = g.full_state()
    assert g.phase == Phase.HOME
    assert state["paused"]
    assert state["modules"]["1"] == "repaired"
    clock.now += 10 * 60  # time spent on the home screen does not count
    assert g.full_state()["remaining_s"] == config.TIMER_SECONDS - 100


def test_resuming_goes_back_to_the_hub_with_the_time_left(clock):
    g = GameEngine(active_modules=("MODULE_2",), clock=clock)
    g.start()
    clock.now += 100
    g.go_home()
    clock.now += 60 * 60
    g.start()
    assert g.phase == Phase.HUB
    assert not g.full_state()["paused"]
    assert g.timer.remaining() == config.TIMER_SECONDS - 100
    clock.now += config.TIMER_SECONDS - 100
    assert g.check_time()


def test_new_game_from_a_paused_game_starts_from_scratch(clock):
    g = GameEngine(active_modules=("MODULE_1", "MODULE_2"), clock=clock)
    g.start()
    g.open_module()
    g.on_controls_success()
    clock.now += 300
    g.go_home()
    g.new_game()
    state = g.full_state()
    assert g.phase == Phase.HUB
    assert set(state["modules"].values()) == {"locked"}
    assert state["remaining_s"] == config.TIMER_SECONDS


def test_going_home_is_refused_outside_the_game(clock):
    g = GameEngine(active_modules=("MODULE_2",), clock=clock)
    with pytest.raises(InvalidTransition):
        g.go_home()


def test_going_home_after_the_timer_means_defeat(game, clock):
    clock.now += config.TIMER_SECONDS
    game.go_home()
    assert game.phase == Phase.END_DEFEAT


def test_weight_from_before_going_home_does_not_count(game, clock):
    game.open_module()
    hold_weight(game, clock, config.TARGET_WEIGHT_G, config.STABLE_SECONDS / 2)
    game.go_home()
    clock.now += 60
    game.start()
    game.open_module()
    assert not game.on_weight(config.TARGET_WEIGHT_G, True)


def test_state_lists_only_the_active_modules(clock):
    g = GameEngine(active_modules=("MODULE_1", "MODULE_2", "MODULE_3", "MODULE_4"), clock=clock)
    assert g.full_state()["active_modules"] == ["1", "2", "3", "4"]


def test_hints_follow_the_language(game):
    game.open_module()
    assert game.ask_hint("en")["text"] == config.HINT_TEXTS["en"][2][0]
    assert game.ask_hint("fr")["text"] == config.HINT_TEXTS["fr"][2][1]


def test_usb_watcher_drops_the_windows_bom(tmp_path, monkeypatch):
    from hardware import UsbWatcher

    key = tmp_path / "LUCY_01"
    key.mkdir()
    (key / "message.txt").write_bytes("﻿VRXV OH FODYLHU".encode("utf-8"))
    monkeypatch.setattr(config, "FAKE_USB_DIR", str(tmp_path))
    keys = [k for k in UsbWatcher().scan() if k["label"] == "LUCY_01"]
    assert keys[0]["fichiers"][0]["contenu"] == "VRXV OH FODYLHU"


def test_each_repaired_module_reveals_a_fragment_of_lucys_message(clock):
    g = GameEngine(active_modules=ALL_MODULES, clock=clock)
    g.start()
    assert g.full_state()["fragments"] == {"fr": [], "en": []}
    g.open_module()
    g.on_controls_success()
    repair_weight(g, clock)
    fragments = g.full_state()["fragments"]
    assert fragments["fr"] == [config.MESSAGE_FRAGMENTS["fr"][1], config.MESSAGE_FRAGMENTS["fr"][2]]
    assert fragments["en"] == [config.MESSAGE_FRAGMENTS["en"][1], config.MESSAGE_FRAGMENTS["en"][2]]


def test_fragments_stay_when_paused_and_go_with_a_new_game(clock):
    g = GameEngine(active_modules=("MODULE_1", "MODULE_2"), clock=clock)
    g.start()
    g.open_module()
    g.on_controls_success()
    g.go_home()
    assert len(g.full_state()["fragments"]["fr"]) == 1
    g.new_game()
    assert g.full_state()["fragments"]["fr"] == []


def test_every_module_has_a_fragment_in_every_language():
    for lang in config.LANGUAGES:
        assert set(config.MESSAGE_FRAGMENTS[lang]) == {1, 2, 3, 4, 5}
