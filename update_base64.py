
import base64
import os

def update_base64_file():
    base_path = r"c:\Users\sabar\OneDrive\Desktop\My Website - Copy\LearningPlatform"
    html_file = os.path.join(base_path, "public", "index.html")
    js_file = os.path.join(base_path, "worker", "src", "index_html_base64.js")

    if not os.path.exists(html_file):
        print(f"Error: {html_file} not found")
        return

    try:
        with open(html_file, "rb") as f:
            html_content = f.read()
        
        encoded_content = base64.b64encode(html_content).decode('utf-8')
        
        js_content = f"export const htmlBase64 = '{encoded_content}';\n"
        
        with open(js_file, "w") as f:
            f.write(js_content)
            
        print(f"Successfully updated {js_file} with base64 content from index.html")
        
    except Exception as e:
        print(f"Error updating file: {e}")

if __name__ == "__main__":
    update_base64_file()
