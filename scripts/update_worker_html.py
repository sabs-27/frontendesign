import base64
import os

html_path = r"c:\Users\sabar\OneDrive\Desktop\My Website - Copy\LearningPlatform\index.html"
worker_js_path = r"c:\Users\sabar\OneDrive\Desktop\My Website - Copy\LearningPlatform\worker\src\index_html_base64.js"

print(f"Reading from {html_path}...")
with open(html_path, "rb") as f:
    html_content = f.read()

print(f"Encoding {len(html_content)} bytes...")
encoded_content = base64.b64encode(html_content).decode("utf-8")

js_content = f'export const htmlBase64 = "{encoded_content}";'

print(f"Writing to {worker_js_path}...")
with open(worker_js_path, "w", encoding="utf-8") as f:
    f.write(js_content)

print("Done.")
