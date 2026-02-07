import requests

# URL of the worker
url = "https://learning-platform-api.sabareeshrao.workers.dev/api/admin/upload-simulation"

# Fetch a valid course and section first
print("Fetching courses...")
try:
    resp = requests.get("https://learning-platform-api.sabareeshrao.workers.dev/api/courses")
    courses = resp.json().get('courses', [])
    if not courses:
        print("No courses found. Cannot test upload.")
        exit(1)
    
    course_id = None
    section_id = None
    
    for course in courses:
        cid = course['id']
        print(f"Checking course: {cid}")
        try:
            resp = requests.get(f"https://learning-platform-api.sabareeshrao.workers.dev/api/courses/{cid}")
            course_data = resp.json()
            sections = course_data.get('sections', [])
            if sections:
                course_id = cid
                section_id = sections[0].get('id')
                print(f"Found valid section: {section_id} in course: {course_id}")
                break
        except:
            continue
            
    if not course_id or not section_id:
        print("No courses with sections found. Cannot test upload.")
        exit(1)

except Exception as e:
    print(f"Failed to fetch metadata: {e}")
    exit(1)

data = {
    'course_id': course_id, 
    'section_id': section_id, 
    'title': 'Test Upload from Script',
    'display_order': '1',
    'has_simulation': '1'
}

# Send POST request
try:
    print("Sending upload request...", flush=True)
    try:
        response = requests.post(url, data=data, files=files, timeout=30)
        print(f"Status Code: {response.status_code}", flush=True)
        if response.status_code in [200, 201]:
            print("Upload successful!", flush=True)
            print(f"Response: {response.text[:200]}", flush=True) 
        else:
            print("Upload failed.", flush=True)
            print(f"Response: {response.text}", flush=True)
    except requests.exceptions.Timeout:
        print("Request timed out.", flush=True)
    except Exception as e:
        print(f"Request Error: {e}", flush=True)

except Exception as e:
    print(f"Error: {e}")
