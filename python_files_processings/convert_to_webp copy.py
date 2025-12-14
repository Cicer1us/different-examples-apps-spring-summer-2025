from PIL import Image
import os

SUPPORTED_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
}

root_dir = "."

for subdir, _, files in os.walk(root_dir):
    for file in files:

        ext = os.path.splitext(file)[1].lower()

        if ext in SUPPORTED_EXTENSIONS:
            png_path = os.path.join(subdir, file)
            webp_path = os.path.splitext(png_path)[0] + ".webp"

            try:
                with Image.open(png_path) as img:
                    img = img.convert("RGB")
                    img.save(webp_path, "webp")
                os.remove(png_path)
                print(f"✅ Converted and removed: {png_path}")
            except Exception as e:
                print(f"❌ Failed to convert {png_path}: {e}")
