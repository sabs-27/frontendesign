
import zipfile
import os

def create_zip(zip_name, source_dirs, source_files):
    with zipfile.ZipFile(zip_name, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for file in source_files:
            if os.path.exists(file):
                zipf.write(file, os.path.basename(file))
                print(f"Added {file}")
            else:
                print(f"Warning: {file} not found")

        for dir_path in source_dirs:
            if os.path.exists(dir_path):
                for root, dirs, files in os.walk(dir_path):
                    for file in files:
                        file_path = os.path.join(root, file)
                        arcname = os.path.relpath(file_path, os.path.dirname(dir_path)) # Maintain folder structure relative to parent
                        zipf.write(file_path, arcname)
                        print(f"Added {file_path} as {arcname}")
            else:
                print(f"Warning: {dir_path} not found")

if __name__ == "__main__":
    base_path = r"c:\Users\sabar\OneDrive\Desktop\My Website - Copy\LearningPlatform"
    zip_file = os.path.join(base_path, "debug_bundle.zip")
    
    dirs_to_zip = [
        os.path.join(base_path, "worker"),
    ]
    
    files_to_zip = [
        os.path.join(base_path, "index.html"),
        os.path.join(base_path, "update_base64.py"),
        os.path.join(base_path, "debugging_report.md"),
        os.path.join(base_path, "worker", "wrangler.toml"), # If it exists
    ]
    
    create_zip(zip_file, dirs_to_zip, files_to_zip)
    print(f"Created zip file at {zip_file}")
