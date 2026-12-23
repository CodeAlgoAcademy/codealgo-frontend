"""Preview images for the 7-minute challenge share links (/challenge).

WhatsApp, Facebook and iMessage show og:image when a link is shared. The page
picks one of these by score band and language (constants/challenge.ts):

    public/assets/challenge/og-<genius|master|sharp|rising|invite>-<en|fr|es>.jpg

The words come from locales/<lang>/pages.json ("challenge"), so the images
match the page. Rerun after changing that text or the bands:

    python3 scripts/build-challenge-og.py
"""
import json
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public/assets/challenge")
W, H = 1200, 630
BLUE, RED, INK = (32, 115, 250), (255, 13, 17), (17, 24, 39)

# The one line not on the page: the sharer speaking ("my" score).
BEAT_ME = {"en": "Can you beat my score?", "fr": "Pouvez-vous battre mon score ?", "es": "¿Puedes superar mi puntaje?"}
TIERS = ["genius", "master", "sharp", "rising"]


def font(name, size, weight=None):
    f = ImageFont.truetype(os.path.join(ROOT, "public/assets/fonts", name), size)
    if weight:
        try:
            f.set_variation_by_name(weight)
        except Exception:
            pass
    return f


def background():
    """The light blue of the /challenge page (#F5FAFF), like the rest of the site."""
    return Image.new("RGB", (W, H), (245, 250, 255))


def logo(width):
    """The CodeAlgo logo as it is on the site's light pages."""
    img = Image.open(os.path.join(ROOT, "public/assets/CodeAlgo_Logo.png")).convert("RGBA")
    return img.resize((width, int(img.height * width / img.width)), Image.LANCZOS)


def characters():
    """The donut character and its pet from the game's home screen
    (public/assets/challenge/character.webp, also on the page), in a rounded frame."""
    art = Image.open(os.path.join(ROOT, "public/assets/challenge/character.webp")).convert("RGBA")
    frame = art.resize((440, int(art.height * 440 / art.width)), Image.LANCZOS)
    mask = Image.new("L", frame.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, frame.width - 1, frame.height - 1), radius=32, fill=255)
    frame.putalpha(mask)
    return frame


def fit(draw, text, name, size, max_w, max_lines=3, smallest=48):
    """Largest font size up to `size` at which `text` wraps into max_lines."""
    while size > smallest:
        f = font(name, size)
        if len(wrap(draw, text, f, max_w)) <= max_lines and all(draw.textlength(w, font=f) <= max_w for w in text.split()):
            return f
        size -= 2
    return font(name, smallest)


def wrap(draw, text, f, max_w):
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if draw.textlength(trial, font=f) <= max_w or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    return lines + [line]


def pill(draw, x, y, text, f, bg, fg):
    w = draw.textlength(text, font=f)
    h = f.size + 20
    draw.rounded_rectangle((x, y, x + w + 44, y + h), radius=h / 2, fill=bg)
    draw.text((x + 22, y + 8), text, font=f, fill=fg)
    return y + h


def card(lang, copy, title, subtitle):
    img = background()
    art = characters()
    ax, ay = W - art.width - 50, (H - art.height) // 2
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((ax + 6, ay + 14, ax + art.width + 6, ay + art.height + 14), radius=32, fill=(15, 40, 90, 55))
    shadow = shadow.filter(ImageFilter.GaussianBlur(14))
    img.paste(shadow, (0, 0), shadow)
    img.paste(art, (ax, ay), art)

    d = ImageDraw.Draw(img)
    mark = logo(190)
    img.paste(mark, (60, 56), mark)
    text_w = 590
    y = pill(d, 60, 56 + mark.height + 34, copy["badge"].upper(), font("WorkSans-VariableFont_wght.ttf", 22, "Bold"), (222, 234, 254), BLUE)

    # Band names fit one big line; the longer invitation wraps at a smaller size
    # so its second line and the web address still fit underneath.
    long = len(title) > 24
    tf = fit(d, title, "TiltWarp.ttf", 54 if long else 76, text_w, max_lines=3 if long else 1, smallest=40)
    lines = wrap(d, title, tf, text_w)
    y += 30
    for line in lines[:3]:
        d.text((60, y), line, font=tf, fill=INK)
        y += int(tf.size * 1.15)

    sf = font("WorkSans-VariableFont_wght.ttf", 30 if long else 34, "SemiBold")
    y += 10
    for line in wrap(d, subtitle, sf, text_w)[:2]:
        d.text((60, y), line, font=sf, fill=(75, 85, 99))
        y += 44

    pill(d, 60, H - 92, "codealgoacademy.com", font("WorkSans-VariableFont_wght.ttf", 24, "Bold"), RED, "white")
    return img


def main():
    os.makedirs(OUT, exist_ok=True)
    for lang in ["en", "fr", "es"]:
        with open(os.path.join(ROOT, f"locales/{lang}/pages.json"), encoding="utf-8") as fh:
            copy = json.load(fh)["challenge"]
        for tier in TIERS:
            card(lang, copy, copy["tiers"][tier], BEAT_ME[lang]).save(
                os.path.join(OUT, f"og-{tier}-{lang}.jpg"), quality=86, optimize=True, progressive=True)
        card(lang, copy, copy["inviteHeadline"], copy["playNote"]).save(
            os.path.join(OUT, f"og-invite-{lang}.jpg"), quality=86, optimize=True, progressive=True)
    print("wrote the preview images to", OUT)


if __name__ == "__main__":
    main()
