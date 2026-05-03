"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const database_service_1 = require("./modules/database/database.service");
const express_1 = require("express");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const port = Number(process.env.PORT) || 3000;
    app.enableCors({
        origin: ['http://localhost:8080', 'http://localhost:5173', 'http://localhost:3000'],
        credentials: true,
    });
    app.use((0, express_1.json)({ limit: '50mb' }));
    app.use((0, express_1.urlencoded)({ extended: true, limit: '50mb' }));
    const databaseService = app.get(database_service_1.DatabaseService);
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🚀 Backend Initialization');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`\n✅ Backend running on http://localhost:${port}`);
    console.log(`✅ GraphQL available at http://localhost:${port}/graphql`);
    if (supabaseUrl && supabaseKey) {
        console.log(`\n✅ Database Connection: CONFIGURED`);
        console.log(`   Provider: Supabase (PostgreSQL)`);
    }
    else {
        console.log(`\n⚠️  Database Connection: MISSING CREDENTIALS`);
        console.log(`   Please set SUPABASE_URL and SUPABASE_ANON_KEY`);
    }
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    await app.listen(port);
}
bootstrap();
//# sourceMappingURL=main.js.map