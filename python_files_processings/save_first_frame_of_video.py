import cv2
from pathlib import Path


def save_first_frame_from_videos(directory: str = "."):
    preview_dir = Path(directory) / "preview"
    preview_dir.mkdir(parents=True, exist_ok=True)

    for file in Path(directory).glob("*.mp4"):
        video_path = str(file)
        image_name = file.stem.replace(" ", "-").lower() + ".webp"
        image_path = preview_dir / image_name

        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            print(f"Could not open video: {video_path}")
            continue

        ret, frame = cap.read()
        cap.release()

        if ret:
            # Save as .webp with quality = 80 (optional)
            cv2.imwrite(str(image_path), frame, [int(cv2.IMWRITE_WEBP_QUALITY), 80])
            print(f"Saved preview: {image_path}")
        else:
            print(f"Could not read first frame: {video_path}")


if __name__ == "__main__":
    save_first_frame_from_videos()
