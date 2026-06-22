const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://nnoxfrlahzucpknfibnp.supabase.co';
const supabaseAnonKey = 'sb_publishable_OXQt0DDP4BkpHjEYhs1wnA_wwb0zT-J';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  const email = 'test_agent_node@gmail.com';
  const password = 'Password123!';

  console.log("Attempting sign up...");
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: 'Test Agent Node'
      }
    }
  });

  if (signUpError) {
    console.log("Sign up returned error (might already exist):", signUpError.message);
  } else {
    console.log("Sign up success! User ID:", signUpData.user?.id);
  }

  console.log("Attempting sign in...");
  const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (signInError) {
    console.error("Sign in failed:", signInError.message);
    return;
  }

  const user = signInData.user;
  console.log("Sign in success! Authenticated user ID:", user.id);

  // Use the authenticated session client
  const authClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
  // Set the session
  await authClient.auth.setSession(signInData.session);

  console.log("Querying agents with authenticated client...");
  const { data: agents, error: agentsError } = await authClient.from('agents').select('*');
  console.log("Agents:", agents, "Error:", agentsError);

  console.log("Querying clients with authenticated client...");
  const { data: clients, error: clientsError } = await authClient.from('clients').select('*');
  console.log("Clients:", clients, "Error:", clientsError);
}

test();
