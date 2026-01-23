/**
 * Migration script to copy existing database.json data to Supabase
 *
 * Run with: npx tsx scripts/migrate-to-supabase.ts
 */

import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function migrate() {
  console.log('🚀 Starting migration from database.json to Supabase...\n');

  // Read database.json
  const dbPath = path.join(process.cwd(), 'database.json');

  if (!fs.existsSync(dbPath)) {
    console.error('❌ database.json not found!');
    process.exit(1);
  }

  const fileData = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
  const paths = Object.keys(fileData);

  console.log(`📄 Found ${paths.length} pages in database.json:\n`);
  paths.forEach(p => console.log(`   - ${p}`));
  console.log('');

  // Migrate each page
  let successCount = 0;
  let errorCount = 0;

  for (const [pagePath, pageData] of Object.entries(fileData)) {
    try {
      const { error } = await supabase
        .from('puck_pages')
        .upsert({
          id: pagePath,
          data: pageData,
          updated_at: new Date().toISOString(),
        });

      if (error) {
        console.error(`❌ Failed to migrate ${pagePath}:`, error.message);
        errorCount++;
      } else {
        console.log(`✅ Migrated: ${pagePath}`);
        successCount++;
      }
    } catch (error) {
      console.error(`❌ Error migrating ${pagePath}:`, error);
      errorCount++;
    }
  }

  console.log('\n📊 Migration Summary:');
  console.log(`   ✅ Success: ${successCount}`);
  console.log(`   ❌ Errors: ${errorCount}`);
  console.log(`   📝 Total: ${paths.length}\n`);

  if (successCount === paths.length) {
    console.log('🎉 Migration completed successfully!');
    console.log('\n💡 Next steps:');
    console.log('   1. Verify data in Supabase dashboard');
    console.log('   2. Test your app with: yarn dev');
    console.log('   3. Once verified, you can delete database.json\n');
  } else {
    console.log('⚠️  Migration completed with errors. Please review above.');
  }
}

migrate().catch(error => {
  console.error('Fatal error during migration:', error);
  process.exit(1);
});
