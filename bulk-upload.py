import json
import subprocess
import sys
import os
import requests

def main():
    if len(sys.argv) < 2:
        print("Usage: python bulk-upload.py upload-data.json")
        sys.exit(1)
    
    json_file = sys.argv[1]
    api_base = "https://learning-platform-api.sabareeshrao.workers.dev"
    r2_bucket = "learning-simulations"
    
    # Read JSON
    with open(json_file, 'r') as f:
        data = json.load(f)
    
    course_id = data['course_id']
    section_id = data['section_id']
    items = data['items']
    
    print(f"\n=== Bulk Upload to Course: {course_id}, Section: {section_id} ===\n")
    
    total = len(items)
    uploaded_items = []
    
    # Step 1: Upload all files to R2
    for i, item in enumerate(items, 1):
        filepath = item['filepath']
        title = item['title']
        display_order = item['display_order']
        
        print(f"[{i}/{total}] Uploading: {title}")
        
        # Check if file exists
        if not os.path.exists(filepath):
            print(f"  ✗ File not found: {filepath}")
            continue
        
        try:
            # Get filename
            filename = os.path.basename(filepath)
            r2_path = f"simulations/{course_id}/{filename}"
            
            # Upload to R2 using wrangler
            print(f"  Uploading to R2...", end=" ", flush=True)
            upload_cmd = [
                "npx", "wrangler", "r2", "object", "put",
                f"{r2_bucket}/{r2_path}",
                f"--file={filepath}",
                "--remote"
            ]
            result = subprocess.run(upload_cmd, capture_output=True, text=True, shell=True, encoding='utf-8', errors='ignore')
            
            if result.returncode != 0:
                print(f"Failed")
                print(f"  ✗ R2 upload failed")
                continue
            
            print("Done")
            
            # Generate slug
            slug = filename.replace('.html', '').replace('.HTML', '').lower()
            slug = ''.join(c if c.isalnum() else '-' for c in slug).strip('-')
            
            # Add to uploaded items list
            uploaded_items.append({
                "course_id": course_id,
                "section_id": section_id,
                "title": title,
                "slug": slug,
                "link": r2_path,
                "has_simulation": True,
                "display_order": display_order
            })
            
            print(f"  ✓ Uploaded: {title}")
            
        except Exception as e:
            print(f"\n  ✗ Failed: {str(e)}")
        
        print()
    
    # Step 2: Create all database records via bulk import
    if uploaded_items:
        print(f"Creating {len(uploaded_items)} database records...")
        try:
            response = requests.post(
                f"{api_base}/api/admin/bulk-import",
                json={"type": "simulations", "items": uploaded_items},
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                result = response.json()
                print(f"✓ Successfully created {result.get('inserted', len(uploaded_items))} database records!")
            else:
                print(f"✗ Database creation failed: {response.text}")
        except Exception as e:
            print(f"✗ Database creation error: {str(e)}")
    
    print(f"\n=== Upload Complete ===")
    print(f"Total: {total} | Uploaded: {len(uploaded_items)}\n")

if __name__ == "__main__":
    main()
