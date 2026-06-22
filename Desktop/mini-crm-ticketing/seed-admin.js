const { createClient } = require('@supabase/supabase-js');

// Load environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Error: Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in environment variables.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const salt = 'e7cfe83a26fdb499f9f6dc2a3babaf85';
const hash = '4ce7c3871eeae56830b287a549e90070d649c00f65aa3c285697cc74260f04ba1048bd73b5b4b4a3c596396b2cb494dc4a7d2baa0adaf8f4a1db978e2f378f69';

async function seed() {
  console.log("Cleaning up old admin@gmail.com records if any...");
  await supabase.from('users').delete().eq('email', 'admin@gmail.com');

  console.log("Inserting master admin account directly into public.users...");
  const { data, error } = await supabase.from('users').insert({
    name: 'Admin Master',
    email: 'admin@gmail.com',
    password_hash: hash,
    salt: salt,
    role: 'admin'
  }).select();

  if (error) {
    console.error("\nError seeding admin:", error.message);
    console.log("Make sure you have executed master_setup.sql in your Supabase SQL Editor to set up the correct schema and disable RLS.");
  } else {
    console.log("\nAdmin account seeded successfully:", data);
  }
}

seed();
