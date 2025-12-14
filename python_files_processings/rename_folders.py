import os

def rename_folders_to_lowercase_dash():
    base_path = '.'
    for item in os.listdir(base_path):
        item_path = os.path.join(base_path, item)
        if os.path.isdir(item_path):
            new_name = item.lower().replace(' ', '-')
            new_path = os.path.join(base_path, new_name)
            if new_path != item_path:
                try:
                    os.rename(item_path, new_path)
                    print(f"Renamed: '{item}' -> '{new_name}'")
                except Exception as e:
                    print(f"Failed to rename '{item}': {e}")

if __name__ == "__main__":
    rename_folders_to_lowercase_dash()