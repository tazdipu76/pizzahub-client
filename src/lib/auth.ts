import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { ObjectId } from "mongodb";
import { databaseName, getMongoClient } from "./mongo";

const client = getMongoClient();
const db = client.db(databaseName());

const githubClientId = process.env.GITHUB_CLIENT_ID;
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET;
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

// Fields that must never be changed through Better Auth's public update-user
// endpoint (role is assigned on signup by the create hook, subscription and
// moderation fields are managed by Express / MongoDB only).
const PROTECTED_USER_FIELDS = [
  "role",
  "isBlocked",
  "subscriptionPlan",
  "subscriptionExpiresAt",
  "lifetimePremium",
  "premiumPurchasedAt",
  "stripeCustomerId",
  "stripePaymentIntentId",
  "stripeCheckoutSessionId",
  "stripeSubscriptionId",
] as const;

function assertPasswordComplexity(password: unknown) {
  if (typeof password !== "string") return;
  if (password.length < 6) {
    throw new APIError("BAD_REQUEST", {
      message: "Password must be at least 6 characters long.",
    });
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
    throw new APIError("BAD_REQUEST", {
      message:
        "Password must contain at least one uppercase and one lowercase letter.",
    });
  }
}

async function findUserById(userId: string) {
  const filter = ObjectId.isValid(userId)
    ? { $or: [{ _id: new ObjectId(userId) }, { _id: userId }] }
    : { _id: userId };
  return db.collection("user").findOne(filter as never);
}

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },

  socialProviders: {
    ...(githubClientId && githubClientSecret
      ? {
          github: {
            clientId: githubClientId,
            clientSecret: githubClientSecret,
          },
        }
      : {}),
    ...(googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {}),
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      subscriptionPlan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      subscriptionExpiresAt: {
        type: "date",
        required: false,
        input: false,
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const body = (ctx.body || {}) as Record<string, unknown>;
      if (ctx.path === "/sign-up/email") {
        assertPasswordComplexity(body.password);
      } else if (
        ctx.path === "/change-password" ||
        ctx.path === "/reset-password" ||
        ctx.path === "/set-password"
      ) {
        assertPasswordComplexity(body.newPassword);
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Public signup may only ever create customers or vendors.
          // Admins are promoted manually in MongoDB.
          const role = user.role === "vendor" ? "vendor" : "customer";
          return { data: { ...user, role, isBlocked: false } };
        },
      },
      update: {
        before: async (user) => {
          const attempted = PROTECTED_USER_FIELDS.filter(
            (field) => field in user,
          );
          if (attempted.length) {
            throw new APIError("FORBIDDEN", {
              message:
                "Role, subscription, and account status cannot be changed from your profile.",
            });
          }
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = await findUserById(String(session.userId));
          if (user?.isBlocked) {
            throw new APIError("FORBIDDEN", {
              message: "Your account has been blocked. Please contact support.",
            });
          }
        },
      },
    },
  },

  plugins: [jwt(), nextCookies()],
  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60,
    },
  },
});
