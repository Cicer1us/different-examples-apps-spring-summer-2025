import os
import shutil

def move_pngs_to_root(base_dir='.'):
    for subdir in os.listdir(base_dir):
        subdir_path = os.path.join(base_dir, subdir)

        if os.path.isdir(subdir_path):
            counter = 1

            for root, _, files in os.walk(subdir_path):
                for file in files:
                    if file.lower().endswith('.png'):
                        src_path = os.path.join(root, file)

                        # Build new filename: subdir-name-counter.png
                        new_filename = f"{subdir}_{counter}.png"
                        dest_path = os.path.join(base_dir, new_filename)

                        # Avoid overwriting
                        while os.path.exists(dest_path):
                            counter += 1
                            new_filename = f"{subdir}_{counter}.png"
                            dest_path = os.path.join(base_dir, new_filename)

                        print(f"Moving: {src_path} -> {dest_path}")
                        shutil.move(src_path, dest_path)
                        counter += 1

if __name__ == "__main__":
    move_pngs_to_root()