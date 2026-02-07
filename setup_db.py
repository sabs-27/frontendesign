import requests
import time

URL = "https://learning-platform-api.sabareeshrao.workers.dev/api/admin/setup-refresh-db"

print(f"Calling {URL}...")
try:
    resp = requests.post(URL)
    print(f"Status: {resp.status_code}")
    print(f"Response: {resp.text}")
except Exception as e:
    print(f"Error: {e}")
