import { createClient } from '../utils/supabase/client';

export const supabase = createClient();

export const config = {
  householdId: process.env.NEXT_PUBLIC_HOUSEHOLD_ID || 'family-home-demo',
  storageBucket: process.env.NEXT_PUBLIC_STORAGE_BUCKET || 'chat-images'
};
