from PIL import Image, ImageEnhance
import os

src = r"C:\Users\godre\.cursor\projects\c-Users-godre-Desktop-Ride-with-me\assets\c__Users_godre_AppData_Roaming_Cursor_User_workspaceStorage_6aeb2b0c8f9621b26b734dc4e3597ce8_images_image-b51766c3-fc30-4603-a2d6-8d224cdf71f0.jpg"
im = Image.open(src).convert("RGB")
w, h = im.size
pixels = im.load()
cols = []
for x in range(w):
    dark = 0
    for y in range(h):
        r, g, b = pixels[x, y]
        if r + g + b < 720:
            dark += 1
    cols.append(dark)

threshold = 8
in_seg = False
segs = []
start = 0
for x, d in enumerate(cols):
    if d >= threshold and not in_seg:
        in_seg = True
        start = x
    elif d < threshold and in_seg:
        in_seg = False
        if x - start > 20:
            segs.append((start, x))
if in_seg and w - start > 20:
    segs.append((start, w))

print("size", w, h)
print("segments", segs)

out = r"c:\Users\godre\Desktop\Ride_with_me\docs\_crops\design_match"
os.makedirs(out, exist_ok=True)
full = im.resize((w * 4, h * 4), Image.Resampling.LANCZOS)
full = ImageEnhance.Contrast(full).enhance(1.25)
full = ImageEnhance.Sharpness(full).enhance(1.6)
full.save(os.path.join(out, "strip_x4.png"))

for i, (a, b) in enumerate(segs, 1):
    crop = im.crop((max(0, a - 2), 0, min(w, b + 2), h))
    up = crop.resize((crop.size[0] * 6, crop.size[1] * 6), Image.Resampling.LANCZOS)
    up = ImageEnhance.Contrast(up).enhance(1.3)
    up = ImageEnhance.Sharpness(up).enhance(1.8)
    path = os.path.join(out, f"screen_{i:02d}.png")
    up.save(path)
    print(i, crop.size, path)
