"use server";

import { headers } from "next/headers";
import { auth } from "../auth";
import { getMongoDb } from "../db";
import { ensureMongoConnected } from "../mongo";

// Serverless instances can hold a closed Mongo topology; reopen before any
// auth DB work (failures surface through Better Auth's own errors).
async function ensureDb() {
  await ensureMongoConnected().catch(() => undefined);
}

interface SignUpProps {
  name: string;
  email: string;
  password: string;
  image?: string;
  role?: string;
  businessName?: string;
}

interface SignInProps {
  email: string;
  password: string;
}

interface UpdateUserProps {
  name?: string;
  image?: string;
  businessName?: string;
}

export async function getCurrentUser() {
  await ensureDb();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session?.user ?? null;
}

export const signUp = async ({
  name,
  email,
  password,
  image,
  role,
  businessName,
}: SignUpProps) => {
  try {
    await ensureDb();
    // Only customer/vendor may self-register; the DB hook re-enforces this.
    const safeRole = role === "vendor" ? "vendor" : "customer";
    const userData = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        image: image || undefined,
        role: safeRole,
        businessName:
          safeRole === "vendor" ? businessName?.trim() || undefined : undefined,
        callbackURL: "/dashboard",
      },
    });

    if (!userData) throw new Error("Failed to create an account");

    return userData;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const signIn = async ({ email, password }: SignInProps) => {
  try {
    await ensureDb();
    const db = await getMongoDb();
    const existing = await db
      .collection("user")
      .findOne({ email: email.trim().toLowerCase() });
    if (existing?.isBlocked) {
      throw new Error("Your account has been blocked. Please contact support.");
    }

    const userData = await auth.api.signInEmail({
      body: {
        email,
        password,
        rememberMe: true,
        callbackURL: "/dashboard",
      },
    });

    if (!userData) {
      throw new Error("Sign-in failed. wrong email or password");
    }

    return userData;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const signInSocial = async (provider: "github" | "google") => {
  try {
    await ensureDb();
    const { url } = await auth.api.signInSocial({
      body: {
        provider,
        callbackURL: "/dashboard",
      },
    });

    if (!url) {
      throw new Error("Failed to initialize social authentication.");
    }

    return url;
  } catch (err) {
    console.error("Social authentication failed:", err);
    throw err;
  }
};

export const signOut = async () => {
  await ensureDb();
  const result = await auth.api.signOut({
    headers: await headers(),
  });

  if (!result.success) {
    throw new Error("Logout failed");
  }

  return result;
};

export async function updateUser({
  name,
  image,
  businessName,
}: UpdateUserProps) {
  try {
    await ensureDb();
    const requestHeaders = await headers();

    const session = await auth.api.getSession({
      headers: requestHeaders,
    });

    if (!session) {
      return {
        success: false,
        message: "You have to log in first. ",
      };
    }

    const body: { name?: string; image?: string; businessName?: string } = {};

    if (name !== undefined) {
      const trimmedName = name.trim();
      if (!trimmedName)
        return { success: false, message: "Name can't be empty. " };
      if (trimmedName.length > 100) {
        return {
          success: false,
          message: "Name can include a maximum of 100 characters",
        };
      }
      body.name = trimmedName;
    }
    // Role, subscription and blocked status are intentionally NOT updatable here.
    if (image !== undefined) body.image = image;
    if (businessName !== undefined)
      body.businessName = businessName.trim().slice(0, 120);

    await auth.api.updateUser({
      headers: requestHeaders,
      body,
    });

    return {
      success: true,
      message: "Profile successfully updated. ",
    };
  } catch (error) {
    console.error("Update user error:", error);

    return {
      success: false,
      message: "Profile cannot be updated. ",
    };
  }
}
