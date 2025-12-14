import os

def delete_txt_files(start_path='.'):
    deleted_files = []

    for root, dirs, files in os.walk(start_path):
        for file in files:
            if file.endswith('.txt'):
                file_path = os.path.join(root, file)
                try:
                    os.remove(file_path)
                    deleted_files.append(file_path)
                    print(f"Deleted: {file_path}")
                except Exception as e:
                    print(f"Failed to delete {file_path}: {e}")

    print(f"\nTotal .txt files deleted: {len(deleted_files)}")

if __name__ == "__main__":
    delete_txt_files()