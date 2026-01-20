-- =====================================================
-- CLOUDFLARE D1 DATABASE SCHEMA
-- Learning Platform - Complete Structure
-- =====================================================

-- 1. COURSES TABLE
-- Stores high-level course information (AWS, SQL, GCP, etc.)
CREATE TABLE courses (
    id TEXT PRIMARY KEY,                    -- e.g., 'aws', 'sql', 'gcp'
    title TEXT NOT NULL,                    -- e.g., 'AWS Service Catalog'
    icon_class TEXT NOT NULL,               -- e.g., 'fa-brands fa-aws'
    description TEXT,                       -- Course overview
    color_theme TEXT,                       -- e.g., 'orange', 'blue'
    display_order INTEGER DEFAULT 0,        -- Sort order in sidebar
    is_active BOOLEAN DEFAULT 1,            -- Show/hide course
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- 2. SECTIONS TABLE
-- Course sections (e.g., "Cloud Foundations", "Compute Services")
CREATE TABLE sections (
    id TEXT PRIMARY KEY,                    -- e.g., 'aws-sec-001'
    course_id TEXT NOT NULL,                -- Foreign key to courses.id
    title TEXT NOT NULL,                    -- e.g., 'Cloud Foundations'
    display_order INTEGER DEFAULT 0,        -- Order within course
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- 3. SIMULATIONS TABLE
-- Individual learning topics/simulations
CREATE TABLE simulations (
    id TEXT PRIMARY KEY,                    -- e.g., 'sim-aws-001'
    section_id TEXT NOT NULL,               -- Foreign key to sections.id
    course_id TEXT NOT NULL,                -- Denormalized for faster queries
    slug TEXT UNIQUE NOT NULL,              -- e.g., 'ec2-basics'
    title TEXT NOT NULL,                    -- e.g., 'EC2 Basics'
    description TEXT,                       -- Short description
    icon_class TEXT,                        -- e.g., 'fa-server'
    file_path TEXT NOT NULL,                -- R2 path: 'simulations/aws/ec2-basics/index.html'
    has_simulation BOOLEAN DEFAULT 0,       -- 1 if interactive, 0 if text-only
    display_order INTEGER DEFAULT 0,        -- Order within section
    search_text TEXT,                       -- Lowercased searchable content
    upload_date TEXT DEFAULT (date('now')), -- When it was added
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- Full-text search index on simulations
CREATE VIRTUAL TABLE simulations_fts USING fts5(
    id UNINDEXED,
    title,
    description,
    search_text,
    content=simulations,
    content_rowid=rowid
);

-- Triggers to keep FTS index in sync
CREATE TRIGGER simulations_fts_insert AFTER INSERT ON simulations BEGIN
    INSERT INTO simulations_fts(rowid, id, title, description, search_text)
    VALUES (new.rowid, new.id, new.title, new.description, new.search_text);
END;

CREATE TRIGGER simulations_fts_delete AFTER DELETE ON simulations BEGIN
    DELETE FROM simulations_fts WHERE rowid = old.rowid;
END;

CREATE TRIGGER simulations_fts_update AFTER UPDATE ON simulations BEGIN
    DELETE FROM simulations_fts WHERE rowid = old.rowid;
    INSERT INTO simulations_fts(rowid, id, title, description, search_text)
    VALUES (new.rowid, new.id, new.title, new.description, new.search_text);
END;

-- 4. TAGS TABLE
-- Flexible tagging system for filtering
CREATE TABLE tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    simulation_id TEXT NOT NULL,
    tag_name TEXT NOT NULL,                 -- e.g., 'compute', 'storage', 'beginner'
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (simulation_id) REFERENCES simulations(id) ON DELETE CASCADE
);

CREATE INDEX idx_tags_simulation ON tags(simulation_id);
CREATE INDEX idx_tags_name ON tags(tag_name);

-- 5. STATISTICS TABLE
-- View counts and likes (synced periodically from KV)
CREATE TABLE statistics (
    simulation_id TEXT PRIMARY KEY,
    views INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    last_synced_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (simulation_id) REFERENCES simulations(id) ON DELETE CASCADE
);

-- 6. COMMENTS TABLE
-- User comments on simulations (future feature)
CREATE TABLE comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    simulation_id TEXT NOT NULL,
    author_name TEXT NOT NULL,              -- Anonymous names initially
    text TEXT NOT NULL,
    upvotes INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (simulation_id) REFERENCES simulations(id) ON DELETE CASCADE
);

CREATE INDEX idx_comments_simulation ON comments(simulation_id);
CREATE INDEX idx_comments_created ON comments(created_at DESC);

-- 7. METADATA TABLE
-- System-level settings and counters
CREATE TABLE metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT DEFAULT (datetime('now'))
);

-- Insert initial metadata
INSERT INTO metadata (key, value) VALUES 
    ('total_simulations', '0'),
    ('last_upload_date', date('now')),
    ('version', '1.0.0');

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX idx_simulations_course ON simulations(course_id);
CREATE INDEX idx_simulations_section ON simulations(section_id);
CREATE INDEX idx_simulations_slug ON simulations(slug);
CREATE INDEX idx_simulations_upload_date ON simulations(upload_date DESC);
CREATE INDEX idx_sections_course ON sections(course_id);

-- =====================================================
-- VIEWS FOR COMMON QUERIES
-- =====================================================

-- View: Complete course structure with counts
CREATE VIEW v_course_overview AS
SELECT 
    c.id,
    c.title,
    c.icon_class,
    c.color_theme,
    COUNT(DISTINCT s.id) as section_count,
    COUNT(DISTINCT sim.id) as simulation_count,
    SUM(CASE WHEN sim.has_simulation = 1 THEN 1 ELSE 0 END) as interactive_count
FROM courses c
LEFT JOIN sections s ON c.id = s.course_id
LEFT JOIN simulations sim ON s.id = sim.section_id
WHERE c.is_active = 1
GROUP BY c.id
ORDER BY c.display_order;

-- View: Recent simulations across all courses
CREATE VIEW v_recent_simulations AS
SELECT 
    sim.id,
    sim.slug,
    sim.title,
    sim.course_id,
    c.title as course_title,
    c.icon_class as course_icon,
    sim.upload_date,
    COALESCE(st.views, 0) as views,
    COALESCE(st.likes, 0) as likes
FROM simulations sim
JOIN courses c ON sim.course_id = c.id
LEFT JOIN statistics st ON sim.id = st.simulation_id
ORDER BY sim.upload_date DESC
LIMIT 10;