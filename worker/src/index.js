/**
 * CLOUDFLARE WORKER - LEARNING PLATFORM API
 * Main entry point for all API requests
 */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // CORS headers for all responses
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle preflight OPTIONS requests
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // ===== ROUTE HANDLING =====

      // 1. Get course structure (sections + simulations)
      // GET /api/courses/:courseId
      if (path.match(/^\/api\/courses\/[a-z0-9-]+$/)) {
        const courseId = path.split('/').pop();
        return await handleGetCourse(courseId, env, corsHeaders);
      }

      // 2. Get single simulation details
      // GET /api/simulations/:slug
      if (path.match(/^\/api\/simulations\/[a-z0-9-]+$/)) {
        const slug = path.split('/').pop();
        return await handleGetSimulation(slug, env, corsHeaders);
      }

      // 3. Increment view count
      // POST /api/views/:simId
      if (path.match(/^\/api\/views\/[a-z0-9-]+$/) && request.method === 'POST') {
        const simId = path.split('/').pop();
        return await handleIncrementView(simId, env, corsHeaders);
      }

      // 4. Toggle like
      // POST /api/likes/:simId
      if (path.match(/^\/api\/likes\/[a-z0-9-]+$/) && request.method === 'POST') {
        const simId = path.split('/').pop();
        const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
        return await handleToggleLike(simId, ip, env, corsHeaders);
      }

      // 5. Search simulations
      // GET /api/search?q=ec2&course=aws
      if (path === '/api/search') {
        const query = url.searchParams.get('q') || '';
        const courseId = url.searchParams.get('course') || '';
        return await handleSearch(query, courseId, env, corsHeaders);
      }

      // 6. Get recent simulations
      // GET /api/recent?limit=10
      if (path === '/api/recent') {
        const limit = parseInt(url.searchParams.get('limit') || '10');
        return await handleGetRecent(limit, env, corsHeaders);
      }

      // 7. Get all courses overview
      // GET /api/courses
      if (path === '/api/courses') {
        return await handleGetAllCourses(env, corsHeaders);
      }

      // 8. Serve simulation HTML from R2
      // GET /simulations/*
      if (path.startsWith('/simulations/')) {
        return await handleServeSimulation(path, env, corsHeaders);
      }

      // 9. Serve Website.html from R2
      // GET / or /Website.html
      if (path === '/' || path === '/Website.html') {
        const object = await env.R2.get('Website.html');
        if (object) {
          return new Response(object.body, {
            headers: {
              ...corsHeaders,
              'Content-Type': 'text/html',
            }
          });
        }
      }

      // 404 - Route not found
      return jsonResponse({ error: 'Not found' }, 404, corsHeaders);

    } catch (error) {
      console.error('Worker error:', error);
      return jsonResponse(
        { error: 'Internal server error', message: error.message },
        500,
        corsHeaders
      );
    }
  },

  // Scheduled job handler
  async scheduled(event, env, ctx) {
    console.log('Starting KV → D1 sync job...');

    try {
      // Get all simulations from D1
      const { results: simulations } = await env.DB.prepare(`
        SELECT id FROM simulations
      `).all();

      let synced = 0;
      let errors = 0;

      // Process in batches of 50
      for (let i = 0; i < simulations.length; i += 50) {
        const batch = simulations.slice(i, i + 50);

        await Promise.all(batch.map(async (sim) => {
          try {
            // Fetch current counts from KV
            const viewsKey = `view:${sim.id}`;
            const likesKey = `likes:${sim.id}`;

            const views = parseInt(await env.KV.get(viewsKey) || '0');
            const likes = parseInt(await env.KV.get(likesKey) || '0');

            // Update D1 statistics table
            await env.DB.prepare(`
              INSERT INTO statistics (simulation_id, views, likes, last_synced_at)
              VALUES (?, ?, ?, datetime('now'))
              ON CONFLICT(simulation_id) 
              DO UPDATE SET 
                views = excluded.views,
                likes = excluded.likes,
                last_synced_at = excluded.last_synced_at
            `).bind(sim.id, views, likes).run();

            synced++;
          } catch (err) {
            console.error(`Error syncing ${sim.id}:`, err);
            errors++;
          }
        }));
      }

      console.log(`Sync complete: ${synced} synced, ${errors} errors`);

      // Update metadata
      await env.DB.prepare(`
        UPDATE metadata 
        SET value = datetime('now'), updated_at = datetime('now')
        WHERE key = 'last_sync_date'
      `).run();

    } catch (error) {
      console.error('Sync job failed:', error);
    }
  }
};

// ===== HANDLER FUNCTIONS =====

/**
 * GET /api/courses/:courseId
 * Returns complete course structure with sections and simulations
 */
async function handleGetCourse(courseId, env, corsHeaders) {
  const cacheKey = `metadata:${courseId}`;

  // Try KV cache first
  const cached = await env.KV.get(cacheKey, { type: 'json' });
  if (cached) {
    return jsonResponse(cached, 200, corsHeaders);
  }

  // Query D1 database
  const { results } = await env.DB.prepare(`
    SELECT 
      c.id as course_id,
      c.title as course_title,
      c.icon_class as course_icon,
      c.description as course_description,
      sec.id as section_id,
      sec.title as section_title,
      sec.display_order as section_order,
      sim.id as sim_id,
      sim.slug,
      sim.title as sim_title,
      sim.icon_class as sim_icon,
      sim.has_simulation,
      sim.display_order as sim_order,
      COALESCE(st.views, 0) as views,
      COALESCE(st.likes, 0) as likes
    FROM courses c
    LEFT JOIN sections sec ON c.id = sec.course_id
    LEFT JOIN simulations sim ON sec.id = sim.section_id
    LEFT JOIN statistics st ON sim.id = st.simulation_id
    WHERE c.id = ? AND c.is_active = 1
    ORDER BY sec.display_order, sim.display_order
  `).bind(courseId).all();

  if (results.length === 0) {
    return jsonResponse({ error: 'Course not found' }, 404, corsHeaders);
  }

  // Transform flat results into hierarchical structure
  const courseData = {
    id: results[0].course_id,
    title: results[0].course_title,
    icon: results[0].course_icon,
    description: results[0].course_description,
    sections: [],
    totalItems: 0
  };

  const sectionsMap = new Map();

  results.forEach(row => {
    if (!row.section_id) return; // Skip if no sections

    if (!sectionsMap.has(row.section_id)) {
      sectionsMap.set(row.section_id, {
        id: row.section_id,
        title: row.section_title,
        items: []
      });
    }

    if (row.sim_id) {
      sectionsMap.get(row.section_id).items.push({
        id: row.sim_id,
        slug: row.slug,
        name: row.sim_title,
        icon: row.sim_icon,
        type: 'file',
        link: row.has_simulation ? `simulations/${courseId}/${row.slug}/index.html` : null,
        views: row.views,
        likes: row.likes
      });
      courseData.totalItems++;
    }
  });

  courseData.sections = Array.from(sectionsMap.values());

  // Cache for 5 minutes
  await env.KV.put(cacheKey, JSON.stringify(courseData), { expirationTtl: 300 });

  return jsonResponse(courseData, 200, corsHeaders);
}

/**
 * GET /api/simulations/:slug
 * Returns detailed simulation metadata
 */
async function handleGetSimulation(slug, env, corsHeaders) {
  const { results } = await env.DB.prepare(`
    SELECT 
      sim.*,
      sec.title as section_title,
      c.title as course_title,
      c.icon_class as course_icon,
      COALESCE(st.views, 0) as views,
      COALESCE(st.likes, 0) as likes,
      GROUP_CONCAT(t.tag_name, ',') as tags
    FROM simulations sim
    JOIN sections sec ON sim.section_id = sec.id
    JOIN courses c ON sim.course_id = c.id
    LEFT JOIN statistics st ON sim.id = st.simulation_id
    LEFT JOIN tags t ON sim.id = t.simulation_id
    WHERE sim.slug = ?
    GROUP BY sim.id
  `).bind(slug).all();

  if (results.length === 0) {
    return jsonResponse({ error: 'Simulation not found' }, 404, corsHeaders);
  }

  const sim = results[0];
  const response = {
    id: sim.id,
    slug: sim.slug,
    title: sim.title,
    description: sim.description,
    icon: sim.icon_class,
    course: {
      id: sim.course_id,
      title: sim.course_title,
      icon: sim.course_icon
    },
    section: sim.section_title,
    filePath: sim.file_path,
    hasSimulation: Boolean(sim.has_simulation),
    views: sim.views,
    likes: sim.likes,
    tags: sim.tags ? sim.tags.split(',') : [],
    uploadDate: sim.upload_date
  };

  return jsonResponse(response, 200, corsHeaders);
}

/**
 * POST /api/views/:simId
 * Increments view counter in KV
 */
async function handleIncrementView(simId, env, corsHeaders) {
  const kvKey = `view:${simId}`;

  // Get current count from KV
  const currentViews = parseInt(await env.KV.get(kvKey) || '0');
  const newViews = currentViews + 1;

  // Update KV (eventually consistent)
  await env.KV.put(kvKey, String(newViews));

  return jsonResponse({
    simId,
    views: newViews
  }, 200, corsHeaders);
}

/**
 * POST /api/likes/:simId
 * Toggles like with IP-based duplicate prevention
 */
async function handleToggleLike(simId, ip, env, corsHeaders) {
  const ipHash = await hashString(ip);
  const trackKey = `like_track:${simId}:${ipHash}`;
  const likesKey = `likes:${simId}`;

  // Check if user already liked
  const hasLiked = await env.KV.get(trackKey);

  if (hasLiked) {
    // Unlike: decrement
    const currentLikes = parseInt(await env.KV.get(likesKey) || '0');
    await env.KV.put(likesKey, String(Math.max(0, currentLikes - 1)));
    await env.KV.delete(trackKey);

    return jsonResponse({
      simId,
      liked: false,
      likes: Math.max(0, currentLikes - 1)
    }, 200, corsHeaders);
  } else {
    // Like: increment
    const currentLikes = parseInt(await env.KV.get(likesKey) || '0');
    await env.KV.put(likesKey, String(currentLikes + 1));
    await env.KV.put(trackKey, '1', { expirationTtl: 86400 }); // 24h expiry

    return jsonResponse({
      simId,
      liked: true,
      likes: currentLikes + 1
    }, 200, corsHeaders);
  }
}

/**
 * GET /api/search?q=ec2&course=aws
 * Full-text search across simulations
 */
async function handleSearch(query, courseId, env, corsHeaders) {
  if (!query || query.length < 2) {
    return jsonResponse({ error: 'Query too short' }, 400, corsHeaders);
  }

  const queryHash = await hashString(`${courseId}:${query}`);
  const cacheKey = `search:${queryHash}`;

  // Try cache first
  const cached = await env.KV.get(cacheKey, { type: 'json' });
  if (cached) {
    return jsonResponse(cached, 200, corsHeaders);
  }

  // FTS search
  let sql = `
    SELECT sim.id, sim.slug, sim.title, sim.course_id, sim.icon_class
    FROM simulations sim
    JOIN simulations_fts fts ON sim.rowid = fts.rowid
    WHERE simulations_fts MATCH ?
  `;
  const params = [query];

  if (courseId) {
    sql += ` AND sim.course_id = ?`;
    params.push(courseId);
  }

  sql += ` ORDER BY rank LIMIT 20`;

  const { results } = await env.DB.prepare(sql).bind(...params).all();

  const response = {
    query,
    results: results.map(r => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      course: r.course_id,
      icon: r.icon_class
    }))
  };

  // Cache for 10 minutes
  await env.KV.put(cacheKey, JSON.stringify(response), { expirationTtl: 600 });

  return jsonResponse(response, 200, corsHeaders);
}

/**
 * GET /api/recent?limit=10
 * Returns recently added simulations
 */
async function handleGetRecent(limit, env, corsHeaders) {
  const cacheKey = 'recent:all';

  // Try cache
  const cached = await env.KV.get(cacheKey, { type: 'json' });
  if (cached) {
    return jsonResponse(cached.slice(0, limit), 200, corsHeaders);
  }

  // Query D1
  const { results } = await env.DB.prepare(`
    SELECT 
      sim.id,
      sim.slug,
      sim.title,
      sim.course_id,
      c.title as course_title,
      c.icon_class as course_icon,
      sim.upload_date
    FROM simulations sim
    JOIN courses c ON sim.course_id = c.id
    ORDER BY sim.upload_date DESC
    LIMIT ?
  `).bind(limit).all();

  // Cache for 1 hour
  await env.KV.put(cacheKey, JSON.stringify(results), { expirationTtl: 3600 });

  return jsonResponse(results, 200, corsHeaders);
}

/**
 * GET /api/courses
 * Returns all courses overview
 */
async function handleGetAllCourses(env, corsHeaders) {
  const cacheKey = 'courses:all';

  const cached = await env.KV.get(cacheKey, { type: 'json' });
  if (cached) {
    return jsonResponse(cached, 200, corsHeaders);
  }

  const { results } = await env.DB.prepare(`
    SELECT * FROM v_course_overview
  `).all();

  await env.KV.put(cacheKey, JSON.stringify(results), { expirationTtl: 300 });

  return jsonResponse(results, 200, corsHeaders);
}

/**
 * GET /simulations/*
 * Serves simulation HTML files from R2
 */
async function handleServeSimulation(path, env, corsHeaders) {
  // Remove leading slash
  const key = path.substring(1);

  // Fetch from R2
  const object = await env.R2.get(key);

  if (!object) {
    return new Response('Simulation not found', {
      status: 404,
      headers: corsHeaders
    });
  }

  // Return HTML with caching headers
  return new Response(object.body, {
    headers: {
      ...corsHeaders,
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Frame-Options': 'ALLOWALL',
      'Content-Security-Policy': "default-src * 'unsafe-inline' 'unsafe-eval' data: blob:; frame-ancestors *;",
    }
  });
}

// ===== UTILITY FUNCTIONS =====

function jsonResponse(data, status = 200, corsHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    }
  });
}

async function hashString(str) {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 16);
}
