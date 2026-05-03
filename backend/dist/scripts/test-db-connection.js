"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const dotenv = require("dotenv");
const path = require("path");
dotenv.config({ path: path.resolve(__dirname, '../.env') });
async function testSupabaseConnection() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const dbPass = process.env.SUPABASE_DB_PASS;
    const dbUrl = process.env.SUPABASE_DB_URL;
    const sslEnabled = process.env.DATABASE_SSL !== 'false';
    console.log('\n=== Supabase Database Connection Test ===\n');
    let connectionString = null;
    if (dbUrl) {
        connectionString = dbUrl;
        console.log('✓ Using SUPABASE_DB_URL from .env');
    }
    else if (supabaseUrl && dbPass) {
        const projectRef = supabaseUrl
            .replace(/^https?:\/\//, '')
            .replace('.supabase.co', '')
            .trim();
        if (!projectRef) {
            console.error('✗ Could not extract project ref from SUPABASE_URL:', supabaseUrl);
            return;
        }
        connectionString = `postgresql://postgres:${dbPass}@db.${projectRef}.supabase.co:5432/postgres`;
        console.log(`✓ Built connection string from SUPABASE_URL + SUPABASE_DB_PASS`);
        console.log(`  Project ref: ${projectRef}`);
    }
    else {
        console.error('✗ Missing SUPABASE_DB_URL or SUPABASE_URL + SUPABASE_DB_PASS');
        return;
    }
    console.log(`✓ SSL enabled: ${sslEnabled}`);
    const client = new pg_1.Client({
        connectionString,
        ssl: sslEnabled ? { rejectUnauthorized: false } : false,
    });
    try {
        console.log('\n⏳ Connecting...\n');
        await client.connect();
        console.log('✓ Connected successfully!');
        const result = await client.query('select current_database() as database, now()::text as checked_at, version() as version');
        const row = result.rows[0];
        console.log(`\n📊 Database Info:`);
        console.log(`  Database: ${row.database}`);
        console.log(`  Checked at: ${row.checked_at}`);
        console.log(`  Version: ${row.version?.split(',')[0]}`);
        const tablesResult = await client.query(`
      select tablename
      from pg_tables
      where schemaname = 'public'
      order by tablename
    `);
        const tables = tablesResult.rows.map((r) => r.tablename);
        console.log(`\n📋 Tables in public schema (${tables.length}):`);
        if (tables.length > 0) {
            tables.forEach((table) => console.log(`  - ${table}`));
        }
        else {
            console.log('  (No tables yet - run migrations)');
        }
        console.log('\n✓ All checks passed!\n');
    }
    catch (error) {
        const message = error instanceof Error
            ? error.message
            : 'Unknown error while connecting to Supabase.';
        console.error(`\n✗ Connection failed:`);
        console.error(`  ${message}\n`);
        if (dbPass === 'EXEMPLO_SENHA') {
            console.warn('⚠️  SUPABASE_DB_PASS is set to a placeholder value. Update it with your real password.\n');
        }
    }
    finally {
        await client.end();
    }
}
testSupabaseConnection();
//# sourceMappingURL=test-db-connection.js.map