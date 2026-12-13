from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance

src = Path(
    r"C:\Users\godre\.cursor\projects\c-Users-godre-Desktop-Ride-with-me\assets\c__Users_godre_AppData_Roaming_Cursor_User_workspaceStorage_6aeb2b0c8f9621b26b734dc4e3597ce8_images_image-f972510f-14c5-4f7a-9b50-cea1463c6ff8.png"
)
out = Path(r"c:\Users\godre\Desktop\Ride_with_me\docs\_crops\profile")
out.mkdir(parents=True, exist_ok=True)

im = Image.open(src).convert("RGB")
w, h = im.size
pixels = im.load()

gutter = []
for x in range(w):
    light = 0
    for y in range(h):
        r, g, b = pixels[x, y]
        if r > 232 and g > 226 and b > 214:
            light += 1
    gutter.append(light / h)

runs = []
start = None
for x, ratio in enumerate(gutter):
    is_screen = ratio < 0.78
    if is_screen and start is None:
        start = x
    if (not is_screen or x == w - 1) and start is not None:
        end = x if not is_screen else x + 1
        if end - start >= 36:
            runs.append((start, end))
        start = None

print("size", w, h)
print("runs", [(a, b, b - a) for a, b in runs])

if len(runs) < 4:
    count = 6
    slice_w = w / count
    runs = [(int(i * slice_w), int((i + 1) * slice_w)) for i in range(count)]
    print("fallback", runs)

overview = im.resize((w * 3, h * 3), Image.Resampling.NEAREST)
draw = ImageDraw.Draw(overview)
for index, (left, right) in enumerate(runs, start=1):
    crop = im.crop((max(left - 1, 0), 0, min(right + 1, w), h))
    big = crop.resize((crop.width * 6, crop.height * 6), Image.Resampling.NEAREST)
    big = ImageEnhance.Contrast(big).enhance(1.25)
    big = ImageEnhance.Sharpness(big).enhance(1.6)
    path = out / f"screen_{index:02d}.png"
    big.save(path)
    draw.rectangle((left * 3, 0, right * 3, h * 3 - 1), outline=(172, 64, 0))
    draw.text((left * 3 + 4, 4), str(index), fill=(172, 64, 0))
    print(path.name, crop.size)

overview.save(out / "overview.png")
print("saved", len(runs))
