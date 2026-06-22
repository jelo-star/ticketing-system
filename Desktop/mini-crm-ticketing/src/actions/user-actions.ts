"use server";

import { createClient } from "../lib/supabase/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { decryptSession, encryptSession, generateSalt, hashPassword } from "../lib/auth";

export interface UpdateUser {
  name?: string;
  email?: string;
  role?: "admin" | "agent" | "client";
}

/**
 * Ensures the session is valid and optionally checks if the user has a specific role.
 */
export async function verifySessionAndRole(supabase: any, requiredRole?: "admin" | "agent" | "client") {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("crm_session");
  if (!sessionCookie?.value) {
    throw new Error("Unauthorized: Please log in.");
  }

  const user = decryptSession(sessionCookie.value);
  if (!user) {
    throw new Error("Unauthorized: Please log in.");
  }

  const { data: dbUser, error } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (error || !dbUser) {
    throw new Error("Unauthorized: User profile not found in database.");
  }

  if (requiredRole && dbUser.role !== requiredRole && dbUser.role !== "admin") {
    throw new Error(`Unauthorized: Requires ${requiredRole} access.`);
  }

  return { ...user, role: dbUser.role };
}

/**
 * Custom login action using the users table.
 */
export async function loginAction(data: { email: string; password?: string }) {
  try {
    const supabase = await createClient();
    
    // Find the user in public.users
    const { data: dbUser, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", data.email)
      .single();

    if (error || !dbUser) {
      return { success: false as const, error: "Invalid login credentials." };
    }

    // Verify the password
    const hashed = hashPassword(data.password || "", dbUser.salt);
    if (hashed !== dbUser.password_hash) {
      return { success: false as const, error: "Invalid login credentials." };
    }

    // Set the session cookie
    const cookieStore = await cookies();
    const encrypted = encryptSession({
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role,
    });

    cookieStore.set("crm_session", encrypted, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 1 week
    });

    return { success: true as const };
  } catch (err) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred";
    return { success: false as const, error: message };
  }
}

/**
 * Custom sign-up action using the users table.
 */
export async function signUpAction(data: { name: string; email: string; password?: string }) {
  try {
    const supabase = await createClient();

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from("users")
      .select("id")
      .eq("email", data.email)
      .maybeSingle();

    if (existingUser) {
      return { success: false as const, error: "User with this email already exists." };
    }

    // Hash the password
    const salt = generateSalt();
    const password_hash = hashPassword(data.password || "", salt);

    // Registered users from public page are always clients
    const role = "client";

    // Insert user into public.users
    const { data: newUser, error: insertError } = await supabase
      .from("users")
      .insert({
        name: data.name,
        email: data.email,
        password_hash,
        salt,
        role,
      })
      .select()
      .single();

    if (insertError || !newUser) {
      return { success: false as const, error: insertError?.message || "Failed to create user profile." };
    }

    // Set the session cookie
    const cookieStore = await cookies();
    const encrypted = encryptSession({
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
    });

    cookieStore.set("crm_session", encrypted, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 1 week
    });

    return { success: true as const };
  } catch (err) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred";
    return { success: false as const, error: message };
  }
}

/**
 * Custom sign-out action clearing the session cookie.
 */
export async function signOutAction() {
  try {
    const cookieStore = await cookies();
    cookieStore.set("crm_session", "", {
      path: "/",
      maxAge: 0,
    });
    return { success: true as const };
  } catch (err) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred";
    return { success: false as const, error: message };
  }
}

/**
 * Retrieves all users. Optionally filter by role.
 * Requires admin or agent access (agents can read users, but only admins can edit).
 */
export async function getUsersAction(role?: "admin" | "agent" | "client") {
  try {
    const supabase = await createClient();
    await verifySessionAndRole(supabase, "agent"); // Agents can view

    let query = supabase.from("users").select("*").order("name", { ascending: true });
    
    if (role) {
      query = query.eq("role", role);
    }

    const { data: users, error } = await query;

    if (error) {
      return { success: false as const, error: error.message };
    }

    return { success: true as const, data: users || [] };
  } catch (err) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred";
    return { success: false as const, error: message };
  }
}

/**
 * Retrieves a user by their ID.
 */
export async function getUserByIdAction(id: string) {
  try {
    const supabase = await createClient();
    await verifySessionAndRole(supabase);

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      return { success: false as const, error: error.message };
    }

    return { success: true as const, data: user };
  } catch (err) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred";
    return { success: false as const, error: message };
  }
}

/**
 * Updates an existing user's role and details.
 * Requires admin access.
 */
export async function updateUserAction(id: string, data: UpdateUser) {
  try {
    const supabase = await createClient();
    await verifySessionAndRole(supabase, "admin");

    const { data: user, error } = await supabase
      .from("users")
      .update(data)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return { success: false as const, error: error.message };
    }

    revalidatePath("/agents");
    revalidatePath("/clients");
    return { success: true as const, data: user };
  } catch (err) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred";
    return { success: false as const, error: message };
  }
}

/**
 * Deletes a user by their ID.
 * Requires admin access.
 */
export async function deleteUserAction(id: string) {
  try {
    const supabase = await createClient();
    await verifySessionAndRole(supabase, "admin");

    const { error } = await supabase
      .from("users")
      .delete()
      .eq("id", id);

    if (error) {
      return { success: false as const, error: error.message };
    }

    revalidatePath("/agents");
    revalidatePath("/clients");
    return { success: true as const, data: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred";
    return { success: false as const, error: message };
  }
}

/**
 * Admin action to create a new user (agent or client or admin) directly.
 * Requires admin access.
 */
export async function createUserAction(data: { name: string; email: string; password?: string; role: "admin" | "agent" | "client" }) {
  try {
    const supabase = await createClient();
    await verifySessionAndRole(supabase, "admin");

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from("users")
      .select("id")
      .eq("email", data.email)
      .maybeSingle();

    if (existingUser) {
      return { success: false as const, error: "User with this email already exists." };
    }

    // Hash the password
    const salt = generateSalt();
    const password_hash = hashPassword(data.password || "", salt);

    // Insert user into public.users
    const { data: newUser, error: insertError } = await supabase
      .from("users")
      .insert({
        name: data.name,
        email: data.email,
        password_hash,
        salt,
        role: data.role,
      })
      .select()
      .single();

    if (insertError || !newUser) {
      return { success: false as const, error: insertError?.message || "Failed to create user profile." };
    }

    revalidatePath("/agents");
    revalidatePath("/clients");
    revalidatePath("/users");
    return { success: true as const, data: newUser };
  } catch (err) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred";
    return { success: false as const, error: message };
  }
}
