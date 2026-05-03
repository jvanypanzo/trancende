"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const supabase_js_1 = require("@supabase/supabase-js");
const dotenv = require("dotenv");
const path = require("path");
dotenv.config({ path: path.resolve(__dirname, '../.env') });
async function testSupabaseConnectionTypescript() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    console.log('\n=== Supabase Connection Test (@supabase/supabase-js) ===\n');
    if (!supabaseUrl || !anonKey) {
        console.error('✗ Missing SUPABASE_URL or SUPABASE_ANON_KEY');
        return;
    }
    console.log(`✓ SUPABASE_URL: ${supabaseUrl}`);
    console.log(`✓ SUPABASE_ANON_KEY: loaded`);
    console.log(`✓ SUPABASE_SERVICE_ROLE_KEY: ${serviceRoleKey ? 'loaded' : 'not set'}`);
    try {
        const supabase = (0, supabase_js_1.createClient)(supabaseUrl, serviceRoleKey || anonKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        });
        console.log('\n⏳ Testing connection...\n');
        const { data, error } = await supabase
            .from('information_schema.tables')
            .select('*')
            .eq('table_schema', 'public');
        if (error) {
            const { data: healthData, error: healthError } = await supabase
                .rpc('now')
                .select('*');
            if (healthError && healthError.code !== 'PGRST204') {
                throw healthError;
            }
            console.log('✓ Connection successful!');
            console.log('  (Tables information not available via anon key)');
        }
        else {
            console.log('✓ Connection successful!');
            if (data && Array.isArray(data)) {
                console.log(`\n📋 Public tables (${data.length}):`);
                if (data.length > 0) {
                    data.forEach((t) => console.log(`  - ${t.table_name}`));
                }
                else {
                    console.log('  (No tables yet - run migrations)');
                }
            }
        }
        console.log('\n✓ All checks passed!\n');
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.error(`\n✗ Connection failed:`);
        console.error(`  ${message}\n`);
        if (error instanceof Error && error.message.includes('401')) {
            console.warn('⚠️  Unauthorized - check your SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY\n');
        }
    }
}
testSupabaseConnectionTypescript().catch(console.error);
//# sourceMappingURL=test-db-jwt.js.map