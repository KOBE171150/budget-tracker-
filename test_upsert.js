require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function testUpsert() {
  const payload = {
    household_id: 'family-home-demo',
    data: { test: 123 },
    updated_at: new Date().toISOString()
  };
  const { data, error } = await supabase.from('app_state').upsert(payload, { onConflict: 'household_id' });
  if (error) {
    console.error("UPSERT ERROR:", error);
  } else {
    console.log("UPSERT SUCCESS:", data);
  }
}
testUpsert();
