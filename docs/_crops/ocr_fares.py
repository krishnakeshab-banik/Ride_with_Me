from pathlib import Path

import easyocr
from PIL import Image

src = Path(
    r"C:\Users\godre\.cursor\projects\c-Users-godre-Desktop-Ride-with-me\assets\c__Users_godre_AppData_Roaming_Cursor_User_workspaceStorage_6aeb2b0c8f9621b26b734dc4e3597ce8_images_image-39585721-7ac2-4e77-bb7c-5b2f4991d33d.jpg"
)
out = Path(r"c:\Users\godre\Desktop\Ride_with_me\docs\_crops\fares\ocr.txt")

im = Image.open(src).convert("RGB")
big = im.resize((im.width * 6, im.height * 6), Image.Resampling.LANCZOS)
big_path = out.with_name("strip_upscaled.png")
big.save(big_path)

reader = easyocr.Reader(["en"], gpu=False)
results = reader.readtext(str(big_path), detail=1, paragraph=False)
lines = []
for box, text, conf in results:
    xs = [point[0] for point in box]
    ys = [point[1] for point in box]
    lines.append(f"{min(xs):7.1f},{min(ys):6.1f}-{max(xs):7.1f},{max(ys):6.1f}  {conf:.2f}  {text}")

out.write_text("\n".join(lines), encoding="utf-8")
print(f"wrote {len(lines)} lines")
print("\n".join(lines[:80]))
