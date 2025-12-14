import os
import uuid


def rename_png_files(start_path="."):
    for root, _, files in os.walk(start_path):
        for file in files:
            if file.lower().endswith(".mp4"):
                new_name = f"{file.lower().replace(' ', '-').rsplit('.', 1)[0]}-{uuid.uuid4().hex}.mp4"
                old_path = os.path.join(root, file)
                new_path = os.path.join(root, new_name)

                # Avoid renaming if names are already the same
                if old_path != new_path:
                    try:
                        os.rename(old_path, new_path)
                        print(f"Renamed: '{old_path}' -> '{new_path}'")
                    except Exception as e:
                        print(f"Failed to rename '{old_path}': {e}")


if __name__ == "__main__":
    rename_png_files()
