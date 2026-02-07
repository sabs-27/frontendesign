import requests

url = "https://learning-platform-api.sabareeshrao.workers.dev/api/admin/setup-interactions"

try:
    response = requests.post(url)
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.text}")
except Exception as e:
    print(f"Error: {e}")
