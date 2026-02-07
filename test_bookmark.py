import requests
import json

BASE_URL = "https://learning-platform-api.sabareeshrao.workers.dev"

# 1. Login to get token
print("Logging in...")
try:
    # Use a test user - if this fails, I might need to register one first
    # testing with a likely existing user or creating one
    login_data = {
        "email": "test_admin@example.com",
        "password": "password123"
    }
    
    # Try to register first just in case
    reg_data = {
        "email": "test_admin@example.com",
        "password": "password123",
        "displayName": "Test Admin"
    }
    requests.post(f"{BASE_URL}/api/auth/register", json=reg_data)
    
    # Login
    resp = requests.post(f"{BASE_URL}/api/auth/login", json=login_data)
    print(f"Login Status: {resp.status_code}")
    print(f"Login Response: {resp.text}")
    
    if resp.status_code != 200:
        print(f"Login failed: {resp.text}")
        exit(1)
        
    token = resp.json().get('accessToken')
    print(f"Got token: {token[:20]}...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Try to toggle bookmark
    # Need a valid simulation ID. Let's fetch courses to find one.
    print("Fetching content to find a simulation ID...")
    resp = requests.get(f"{BASE_URL}/api/courses")
    courses = resp.json().get('courses', [])
    
    sim_id = "sim-aws-1769927107567"
    print(f"Toggling bookmark for {sim_id}...", flush=True)
    resp = requests.post(f"{BASE_URL}/api/bookmarks/{sim_id}", headers=headers)
    
    print(f"Status Code: {resp.status_code}", flush=True)
    print(f"Response: {resp.text}", flush=True)

except Exception as e:
    print(f"Error: {e}")
