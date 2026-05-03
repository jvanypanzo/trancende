import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DatabaseService } from './modules/database/database.service';
import { json, urlencoded } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.PORT) || 3000;

  // Enable CORS for frontend communication
  app.enableCors({
    origin: ['http://localhost:8080', 'http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
  });

  // Increase payload limit to allow large image uploads
  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ extended: true, limit: '50mb' }));

  // Check database connection
  const databaseService = app.get(DatabaseService);
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🚀 Backend Initialization');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`\n✅ Backend running on http://localhost:${port}`);
  console.log(`✅ GraphQL available at http://localhost:${port}/graphql`);

  // Database connection status
  if (supabaseUrl && supabaseKey) {
    console.log(`\n✅ Database Connection: CONFIGURED`);
    console.log(`   Provider: Supabase (PostgreSQL)`);
  } else {
    console.log(`\n⚠️  Database Connection: MISSING CREDENTIALS`);
    console.log(`   Please set SUPABASE_URL and SUPABASE_ANON_KEY`);
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  await app.listen(port);
}

bootstrap();
