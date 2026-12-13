from PIL import Image, ImageEnhance
import os

src = r"C:\Users\godre\.cursor\projects\c-Users-godre-Desktop-Ride-with-me\assets\c__Users_godre_AppData_Roaming_Cursor_User_workspaceStorage_6aeb2b0c8f9621b26b734dc4e3597ce8_images_image-b51766c3-fc30-4603-a2d6-8d224cdf71f0.jpg"
im = Image.open(src).convert("RGB")
w, h = im.size
out = r"c:\Users\godre\Desktop\Ride_with_me\docs\_crops\design_match"
os.makedirs(out, exist_ok=True)

for count in (11, 12, 13):
    width = w / count
    for i in range(count):
        left = int(round(i * width))
        right = int(round((i + 1) * width))
        crop = im.crop((left, 0, right, h))
        up = crop.resize((crop.size[0] * 8, crop.size[1] * 8), Image.Resampling.LANCZOS)
        up = ImageEnhance.Contrast(up).enhance(1.35)
        up = ImageEnhance.Sharpness(up).enhance(2.0)
        up.save(os.path.join(out, f"n{count}_{i+1:02d}.png"))
print("done")
