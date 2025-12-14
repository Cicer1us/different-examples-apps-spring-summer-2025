import os
import uuid

SUPPORTED_EXTENSIONS = {".webp", ".jpg", ".jpeg", ".png", ".mp4"}


def normalize_filename(file: str, ext: str) -> str:
    base = file.lower().replace(" ", "-").rsplit(".", 1)[0]
    return f"{base}-{uuid.uuid4().hex}{ext}"


def rename_media_files(start_path="."):
    for root, _, files in os.walk(start_path):
        for file in files:
            ext = os.path.splitext(file)[1].lower()
            if ext in SUPPORTED_EXTENSIONS:
                new_name = normalize_filename(file, ext)
                old_path = os.path.join(root, file)
                new_path = os.path.join(root, new_name)

                if old_path != new_path:
                    try:
                        os.rename(old_path, new_path)
                        print(f"Renamed: '{old_path}' -> '{new_path}'")
                    except Exception as e:
                        print(f"Failed to rename '{old_path}': {e}")


if __name__ == "__main__":
    rename_media_files()
