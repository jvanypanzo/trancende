const fs = require('fs');
const path = require('path');

// Load .env file
function loadEnv(filePath) {
  const envPath = path.resolve(filePath);
  const content = fs.readFileSync(envPath, 'utf8');
  const env = {};

  content.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;

    const [key, ...valueParts] = trimmed.split('=');
    if (key) {
      env[key.trim()] = valueParts.join('=').trim();
    }
  });

  return env;
}

async function checkTables() {
  const envPath = path.resolve(__dirname, '../.env');
  const env = loadEnv(envPath);

  const supabaseUrl = env.SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = env.SUPABASE_ANON_KEY;

  console.log('\n=== Database Tables Status ===\n');

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('✗ Missing SUPABASE_URL or keys');
    return;
  }

  // Tables we expect
  const expectedTables = [
    'profiles',
    'user_follows',
    'songs',
    'playlists',
    'playlist_songs',
    'playlist_likes',
    'song_likes',
    'conversations',
    'messages',
    'message_reads',
  ];

  const tableStatus = {};

  for (const table of expectedTables) {
    try {
      const res = await fetch(
        `${supabaseUrl}/rest/v1/${table}?select=count()&limit=1`,
        {
          headers: {
            Authorization: `Bearer ${serviceRoleKey}`,
            apikey: anonKey,
          },
        },
      );

      if (res.ok) {
        const contentRange = res.headers.get('content-range');
        const rowCount = contentRange ? contentRange.split('/')[1] : '0';
        tableStatus[table] = { exists: true, rows: rowCount };
      } else if (res.status === 404) {
        tableStatus[table] = { exists: false, rows: 0 };
      } else {
        tableStatus[table] = { error: `HTTP ${res.status}` };
      }
    } catch (error) {
      tableStatus[table] = { error: error.message };
    }
  }

  // Display results
  console.log('Table Status:\n');

  const existing = [];
  const missing = [];
  const errored = [];

  Object.entries(tableStatus).forEach(([table, status]) => {
    const icon = status.exists ? '✓' : status.error ? '✗' : '⚠️';
    const info = status.exists ? `(${status.rows} rows)` : status.error ? `${status.error}` : 'missing';
    console.log(`  ${icon} ${table.padEnd(20)} ${info}`);

    if (status.exists) existing.push(table);
else if (status.error) errored.push(table);
    else missing.push(table);
  });

  console.log(`\n📊 Summary:`);
  console.log(`  ✓ Created: ${existing.length}/${expectedTables.length}`);
  console.log(`  ⚠️  Missing: ${missing.length}`);
  console.log(`  ✗ Errors: ${errored.length}`);

  if (missing.length > 0) {
    console.log(`\n💡 Tip: Run migrations to create missing tables`);
    console.log(`   Supabase Dashboard → SQL Editor → paste migration SQL`);
  }

  console.log();
}

checkTables().catch(console.error);
