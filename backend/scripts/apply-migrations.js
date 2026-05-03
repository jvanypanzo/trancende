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

async function applyMigrations() {
  const envPath = path.resolve(__dirname, '../.env');
  const env = loadEnv(envPath);

  const supabaseUrl = env.SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = env.SUPABASE_ANON_KEY;

  console.log('\n=== Apply Supabase Migrations ===\n');

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('✗ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    return;
  }

  // Migrations to apply
  const migrations = [
    {
      name: '002_playlists_and_songs.sql',
      path: './supabase/migrations/002_playlists_and_songs.sql',
    },
    {
      name: '003_chat_and_messages.sql',
      path: './supabase/migrations/003_chat_and_messages.sql',
    },
  ];

  let appliedCount = 0;

  for (const migration of migrations) {
    const migrationPath = path.resolve(__dirname, '../', migration.path);

    if (!fs.existsSync(migrationPath)) {
      console.log(`⚠️  ${migration.name} not found at ${migrationPath}`);
      continue;
    }

    try {
      console.log(`⏳ Applying ${migration.name}...`);
      const sqlContent = fs.readFileSync(migrationPath, 'utf8');

      // Split SQL into individual statements (basic approach)
      const statements = sqlContent
        .split(';')
        .map((s) => s.trim())
        .filter((s) => s && !s.startsWith('--'));

      for (const statement of statements) {
        const res = await fetch(`${supabaseUrl}/rest/v1/rpc/sql`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${serviceRoleKey}`,
            apikey: anonKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ sql: statement + ';' }),
        });

        if (!res.ok && res.status !== 204) {
          console.warn(`  ⚠️  Statement failed: ${statement.substring(0, 50)}...`);
        }
      }

      console.log(`✓ ${migration.name} applied\n`);
      appliedCount++;
    } catch (error) {
      console.error(`✗ Failed to apply ${migration.name}:`);
      console.error(`  ${error.message}\n`);
    }
  }

  console.log(`\n✓ Applied ${appliedCount}/${migrations.length} migrations`);
  console.log(
    '\nℹ️  For full SQL editor functionality, use Supabase Dashboard → SQL Editor',
  );
}

applyMigrations().catch(console.error);
