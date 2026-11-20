from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math

SRC = '_recursos_AVA/logo_pirata.png'
OUT = '_logo_test.png'

src = Image.open(SRC).convert('RGBA')
W, H = src.size

TEXT_RIGHT = 183  # x where icon/divider/Campus block begins; keep unchanged from here on

out = Image.new('RGBA', (W, H))
pxout = out.load()

cx, cy = 165, 32
base = (124, 10, 15)
peak = (205, 38, 44)
max_dist = math.hypot(max(cx, W - cx), max(cy, H - cy))

for y in range(H):
    for x in range(W):
        d = math.hypot(x - cx, y - cy)
        t = max(0.0, 1 - d / (max_dist * 0.95))
        t = t ** 1.6
        r = int(base[0] + (peak[0] - base[0]) * t)
        g = int(base[1] + (peak[1] - base[1]) * t)
        b = int(base[2] + (peak[2] - base[2]) * t)
        pxout[x, y] = (r, g, b, 255)

# dot halftone texture, staggered grid, subtle
dot = Image.new('L', (W, H), 0)
dd = ImageDraw.Draw(dot)
spacing = 11
for row, y in enumerate(range(-5, H + 5, spacing)):
    offset = (spacing // 2) if (row % 2) else 0
    for x in range(-5 + offset, W + 5, spacing):
        dd.ellipse([x - 1, y - 1, x + 1, y + 1], fill=60)
dot = dot.filter(ImageFilter.GaussianBlur(0.4))
white_layer = Image.new('RGBA', (W, H), (255, 255, 255, 255))
out = Image.composite(white_layer, out, dot)

# paste original right-hand portion (icon, divider, "Campus Vilhena") unchanged
right_crop = src.crop((TEXT_RIGHT, 0, W, H))
out.paste(right_crop, (TEXT_RIGHT, 0))

# --- text "ava.offline" ---
text = "ava.offline"
area_left, area_right = 10, TEXT_RIGHT - 6
area_w = area_right - area_left
target_h = 30

font_path = r"C:\Windows\Fonts\segoeuib.ttf"
size = 60
font = ImageFont.truetype(font_path, size)
bbox = font.getbbox(text)
tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
scale = min(area_w / tw, target_h / th)
size = max(8, int(size * scale))
font = ImageFont.truetype(font_path, size)
bbox = font.getbbox(text)
tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]

text_x = area_left - bbox[0]
text_y = cy - th // 2 - bbox[1]

glow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.text((text_x, text_y), text, font=font, fill=(255, 210, 210, 255))
glow_blur = glow.filter(ImageFilter.GaussianBlur(3))

glow_blur2 = glow.filter(ImageFilter.GaussianBlur(1.2))

out = Image.alpha_composite(out, glow_blur)
out = Image.alpha_composite(out, glow_blur2)

sharp = Image.new('RGBA', (W, H), (0, 0, 0, 0))
sd = ImageDraw.Draw(sharp)
sd.text((text_x, text_y), text, font=font, fill=(255, 246, 246, 255))
out = Image.alpha_composite(out, sharp)

out.save(OUT)
print("done", size, tw, th, text_x, text_y)
