"""Backend settings.

The hardware values can be changed without touching the code, with environment variables
(e.g. on the day of the hardware test: set CYBERDECK_TARGET_WEIGHT_G=13.5).

TODO: move the texts and solutions to the database (#16).
"""
import os


def _env(name: str, default, cast=str):
    """Value of the CYBERDECK_<name> environment variable, or the default."""
    value = os.environ.get(f"CYBERDECK_{name}")
    if value is None:
        return default
    try:
        return cast(value.replace(",", ".") if cast is float else value)
    except ValueError:
        print(f"CYBERDECK_{name}={value!r} ignored, using {default!r}")
        return default


TIMER_SECONDS = 20 * 60
MAX_ANSWERS = 2
PASSWORD = "HOPPER"

# Modules 1 to 4 have a screen and a backend; module 5 is not defined in the GDD yet
ACTIVE_MODULES = ("MODULE_1", "MODULE_2", "MODULE_3", "MODULE_4")

# Module 2 - provisional values, to adjust after weighing the beads
TARGET_WEIGHT_G = _env("TARGET_WEIGHT_G", 12.0, float)
WEIGHT_TOLERANCE_G = _env("WEIGHT_TOLERANCE_G", 1.0, float)
STABLE_SECONDS = _env("STABLE_SECONDS", 2.0, float)

# Module 3 - provisional answer, to replace once the coded message is written with the team
DECODED_MESSAGE = "SOUS LE CLAVIER"
USB_SCAN_SECONDS = 1.0
USB_MAX_FILES = 20
USB_MAX_FILE_BYTES = 64 * 1024
# Folder whose subfolders act as plugged USB keys (testing without a real key); ignored if missing
FAKE_USB_DIR = "fake_usb"

LANGUAGES = ("fr", "en")
DEFAULT_LANGUAGE = "fr"

# Hints per language and module: light, precise, then the answer (counts as one of the MAX_ANSWERS).
# Proposals to review with the team (#22), then to move to the database (#16).
HINT_TEXTS = {
    "fr": {
        1: [
            "Regarde bien l'ordre dans lequel les boutons s'allument.",
            "Chaque manche ajoute un bouton à la fin : rejoue toute la séquence depuis le début.",
            "Reproduis la séquence sur la manette (ou A B X Y au clavier) jusqu'à 8 boutons.",
        ],
        2: [
            "La balance attend un poids bien précis.",
            "Le journal de Lucy relie les couleurs des perles à des nombres.",
            f"Pose {TARGET_WEIGHT_G:g} g de perles et ne touche plus la balance pendant {STABLE_SECONDS:g} secondes.",
        ],
        3: [
            "Le message de la clé USB est chiffré : chaque lettre a été remplacée par une autre.",
            "C'est un décalage dans l'alphabet : recule chaque lettre de 3 (D devient A).",
            f"Le message déchiffré est : {DECODED_MESSAGE}.",
        ],
        4: [
            "Lucy parle d'une pionnière de l'informatique.",
            "Son équipe a trouvé le tout premier « bug » : un papillon de nuit coincé dans un ordinateur.",
            f"Le mot de passe est {PASSWORD}.",
        ],
        5: ["Indice léger à écrire", "Indice précis à écrire", "Réponse à écrire"],
    },
    "en": {
        1: [
            "Watch carefully the order in which the buttons light up.",
            "Each round adds one button at the end: replay the whole sequence from the start.",
            "Repeat the sequence on the controller (or A B X Y on the keyboard) up to 8 buttons.",
        ],
        2: [
            "The scale is waiting for a very precise weight.",
            "Lucy's journal links the colours of the beads to numbers.",
            f"Put {TARGET_WEIGHT_G:g} g of beads on the scale and don't touch it for {STABLE_SECONDS:g} seconds.",
        ],
        3: [
            "The message on the USB key is encrypted: each letter was replaced by another one.",
            "It is a shift in the alphabet: move each letter back by 3 (D becomes A).",
            f"The decoded message is: {DECODED_MESSAGE} (French for \"under the keyboard\").",
        ],
        4: [
            "Lucy is talking about a computing pioneer.",
            "Her team found the very first \"bug\": a moth stuck inside a computer.",
            f"The password is {PASSWORD}.",
        ],
        5: ["Light hint to write", "Precise hint to write", "Answer to write"],
    },
}

# Lucy's message: one fragment revealed per repaired module (GDD 2.2), shown in the hub.
# Proposals to review with the team (#22), then to move to the database (#16).
MESSAGE_FRAGMENTS = {
    "fr": {
        1: "si tu lis ceci, c'est que tu as rallumé mon deck.",
        2: "arasaka veut en faire un produit fermé, vendu en série et jeté chaque année.",
        3: "je l'ai démonté pour qu'il reste à ceux qui prennent le temps de le comprendre.",
        4: "il est presque libre. ce qu'il deviendra, c'est toi qui le choisis.",
        5: "Fragment à écrire",
    },
    "en": {
        1: "if you are reading this, you have switched my deck back on.",
        2: "arasaka wants to turn it into a closed product, mass-produced and thrown away every year.",
        3: "i took it apart so that it stays with those who take the time to understand it.",
        4: "it is almost free. what it becomes is up to you.",
        5: "Fragment to write",
    },
}

MQTT_HOST = _env("MQTT_HOST", "localhost")
MQTT_PORT = _env("MQTT_PORT", 1883, int)
# Contract with the board (wiki page "API et messages"):
TOPIC_WEIGHT = "cyberdeck/module2/poids"  # board -> backend: {"poids": 12.3, "stable": true}
TOPIC_BUTTON = "cyberdeck/bouton"  # board -> backend: {"appui": true}
TOPIC_JOYSTICK = "cyberdeck/joystick"  # board -> backend: {"direction": "haut" | "bas" | "gauche" | "droite"}
TOPIC_FEEDBACK = "cyberdeck/feedback"  # backend -> board: {"action": "succes" | "defaite" | "jauge", "valeur": n}
JOYSTICK_DIRECTIONS = ("haut", "bas", "gauche", "droite")
# Same button / joystick event received again within this delay = contact bounce, ignored
DEBOUNCE_SECONDS = 0.15
# No weight message for this long while module 2 is open = the scale is probably off
WEIGHT_SILENCE_SECONDS = 5.0

DB_PATH = "cyberdeck.sqlite3"
