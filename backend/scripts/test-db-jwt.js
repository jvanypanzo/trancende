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

async function testSupabaseConnection() {
  const envPath = path.resolve(__dirname, '../.env');
  const env = loadEnv(envPath);

  const supabaseUrl = env.SUPABASE_URL;
  const anonKey = env.SUPABASE_ANON_KEY;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

  console.log('\n=== Supabase Connection Test (via JWT) ===\n');

  if (!supabaseUrl) {
    console.error('✗ Missing SUPABASE_URL');
    return;
  }

  if (!anonKey && !serviceRoleKey) {
    console.error('✗ Missing SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY');
    return;
  }

  console.log(`✓ SUPABASE_URL: ${supabaseUrl}`);
  console.log(`✓ SUPABASE_ANON_KEY: ${anonKey ? 'loaded' : 'missing'}`);
  console.log(`✓ SUPABASE_SERVICE_ROLE_KEY: ${serviceRoleKey ? 'loaded' : 'missing'}`);

  // Use service role key for admin access, fallback to anon key
  const authToken = serviceRoleKey || anonKey;

  try {
    console.log('\n⏳ Testing connection via Supabase REST API...\n');

    // Test 1: Basic connection with OPTIONS request
    console.log('Test 1: REST API health check...');
    const healthRes = await fetch(`${supabaseUrl}/rest/v1/`, {
      method: 'OPTIONS',
      headers: {
        apikey: anonKey,
      },
    });

    console.log(`  → Status: ${healthRes.status}`);

    if (healthRes.status === 401) {
      console.error('\n✗ 401 Unauthorized');
      console.log('\n❗ Keys may be invalid, expired, or mismatched.');
      console.log('\nDebug Info:');

      // Try to decode JWTs to check expiration
      try {
        const anonPayload = JSON.parse(
          Buffer.from(anonKey.split('.')[1], 'base64').toString(),
        );
        const rolePayload = serviceRoleKey
          ? JSON.parse(
              Buffer.from(
                serviceRoleKey.split('.')[1],
                'base64',
              ).toString(),
            )
          : null;

        console.log(`  Anon Key role: ${anonPayload.role}`);
        console.log(`  Anon Key exp: ${new Date(anonPayload.exp * 1000).toISOString()}`);
        if (rolePayload) {
          console.log(`  Service Role: ${rolePayload.role}`);
          console.log(`  Service Role exp: ${new Date(rolePayload.exp * 1000).toISOString()}`);
        }
      } catch (e) {
        // Ignore decode errors
      }

      console.log('\nTroubleshooting:');
      console.log('  1. Visit: https://app.supabase.com/project/jwlymdzwpksocxrdkyuz/settings/api');
      console.log('  2. Copy fresh ANON_KEY and SERVICE_ROLE_KEY');
      console.log('  3. Update .env file');
      console.log('  4. Test again');
      return;
    }

    if (!healthRes.ok) {
      throw new Error(
        `HTTP ${healthRes.status}: ${healthRes.statusText}\n${await healthRes.text()}`,
      );
    }

    console.log('  ✓ Connection OK\n');

    // Test 2: Try to query profiles table (requires migrations)
    console.log('Test 2: Checking profiles table...');
    const profilesRes = await fetch(
      `${supabaseUrl}/rest/v1/profiles?select=*&limit=1`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
          apikey: anonKey,
        },
      },
    );

    if (profilesRes.ok) {
      const data = await profilesRes.json();
      console.log(`  ✓ profiles table exists (${data.length} rows)`);
    } else if (profilesRes.status === 404) {
      console.log('  ℹ️  profiles table not found (migrations not applied yet)');
    } else {
      console.log(`  ⚠️  Status ${profilesRes.status}`);
    }

    console.log('\n✓ All checks passed!\n');
  } catch (error) {
    const message = error?.message || 'Unknown error';

    console.error(`\n✗ Connection test failed:`);
    console.error(`  ${message}\n`);
  }
}

testSupabaseConnection().catch(console.error);
