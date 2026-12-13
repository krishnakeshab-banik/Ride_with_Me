from pathlib import Path

from PIL import Image, ImageDraw, ImageOps, ImageFilter, ImageEnhance

src = Path(
    r"C:\Users\godre\.cursor\projects\c-Users-godre-Desktop-Ride-with-me\assets\c__Users_godre_AppData_Roaming_Cursor_User_workspaceStorage_6aeb2b0c8f9621b26b734dc4e3597ce8_images_image-39585721-7ac2-4e77-bb7c-5b2f4991d33d.jpg"
)
out = Path(r"c:\Users\godre\Desktop\Ride_with_me\docs\_crops\fares")
out.mkdir(parents=True, exist_ok=True)

im = Image.open(src).convert("RGB")
w, h = im.size
pixels = im.load()

# Find vertical gutters by looking for mostly-light columns.
gutter = []
for x in range(w):
    light = 0
    for y in range(h):
        r, g, b = pixels[x, y]
        if r > 235 and g > 230 and b > 220:
            light += 1
    gutter.append(light / h)

# A screen column is a run of non-gutter pixels.
runs = []
start = None
for x, ratio in enumerate(gutter):
    is_screen = ratio < 0.72
    if is_screen and start is None:
        start = x
    if (not is_screen or x == w - 1) and start is not None:
        end = x if not is_screen else x + 1
        if end - start >= 40:
            runs.append((start, end))
        start = None

print("runs", runs)

# Fallback: equal slices if detection fails.
if len(runs) < 8:
    count = 14
    slice_w = w / count
    runs = [(int(i * slice_w), int((i + 1) * slice_w)) for i in range(count)]
    print("fallback runs", runs)

for index, (left, right) in enumerate(runs, start=1):
    crop = im.crop((max(left - 1, 0), 0, min(right + 1, w), h))
    scale = 8
    big = crop.resize((crop.width * scale, crop.height * scale), Image.Resampling.NEAREST)
    big = ImageEnhance.Contrast(big).enhance(1.15)
    big = ImageEnhance.Sharpness(big).enhance(1.4)
    path = out / f"screen_{index:02d}.png"
    big.save(path)
    print(path.name, crop.size)

# Also save a labeled overview.
overview = im.resize((w * 4, h * 4), Image.Resampling.NEAREST)
draw = ImageDraw.Draw(overview)
for index, (left, right) in enumerate(runs, start=1):
    draw.rectangle((left * 4, 0, right * 4, h * 4 - 1), outline=(172, 64, 0))
    draw.text((left * 4 + 4, 4), str(index), fill=(172, 64, 0))
overview.save(out / "overview.png")
print("saved", len(runs), "screens")
