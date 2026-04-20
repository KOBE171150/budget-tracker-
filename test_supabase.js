require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function test() {
  console.log("Connecting to:", process.env.NEXT_PUBLIC_SUPABASE_URL);
  const { data, error } = await supabase.from('app_state').select('household_id').limit(1);
  if (error) {
    console.error("Supabase Error:", error.message);
  } else {
    console.log("Success! Data:", data);
  }
}
test();
