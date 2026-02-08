-- Add category column to courses table
-- Run this command:
-- wrangler d1 execute learning-platform-db --remote --command "ALTER TABLE courses ADD COLUMN category TEXT DEFAULT 'skill';"

ALTER TABLE courses ADD COLUMN category TEXT DEFAULT 'skill';

-- Update existing courses to be skill-based (if needed)
-- UPDATE courses SET category = 'skill' WHERE category IS NULL;

-- To set a course as role-based:
-- UPDATE courses SET category = 'role' WHERE id = 'machine-learning';
-- UPDATE courses SET category = 'role' WHERE id = 'data-engineer';
-- UPDATE courses SET category = 'role' WHERE id = 'data-analyst';
-- UPDATE courses SET category = 'role' WHERE id = 'devops';
-- UPDATE courses SET category = 'role' WHERE id = 'android';
-- UPDATE courses SET category = 'role' WHERE id = 'backend';
