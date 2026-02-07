
file_path = r'c:\Users\sabar\OneDrive\Desktop\My Website - Copy\LearningPlatform\worker\src\index.js'

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
skip = False
for line in lines:
    if 'async function handleAdminUploadSimulation(request, env, corsHeaders) {' in line:
        skip = True
    
    if not skip:
        new_lines.append(line)
    
    if skip and line.strip() == '}':
        # This might match the closing brace of the function if it's the only Thing on the line
        # but be careful about nested braces.
        # simpler approach: I know the exact lines from previous view_file
        pass

# Actually, relying on "}" is risky.
# I know the line numbers from Step 493: 1878 to 1925.
# Let's verify the content at 1878 matches the function start.

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

start_line_idx = 1877 # 0-indexed (line 1878)
end_line_idx = 1925   # 0-indexed (line 1926 is empty space after function?)

# Verify
if 'async function handleAdminUploadSimulation' in lines[start_line_idx]:
    print(f"Removing lines {start_line_idx+1} to {end_line_idx+1}")
    new_lines = lines[:start_line_idx] + lines[end_line_idx+1:]
    
    with open(file_path, 'w', encoding='utf-8') as f:
        f.writelines(new_lines)
    print("Successfully removed function.")
else:
    print(f"Line {start_line_idx+1} does not start with expected function. Content: {lines[start_line_idx]}")
