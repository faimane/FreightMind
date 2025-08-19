import { z } from "zod";

// Backend environment validation (runtime secrets)
const ServerEnv = z.object({
  NODE_ENV: z.string().optional().default("development"),
  DATABASE_URL: z.string().min(10),
  SESSION_SECRET: z.string().min(10).optional(),
  
  // Payment processing (server-side only)
  PAYPAL_CLIENT_ID: z.string().min(3),
  PAYPAL_CLIENT_SECRET: z.string().min(10),
  STRIPE_SECRET_KEY: z.string().refine(
    (key) => key.startsWith("sk_") || key.startsWith("rk_"),
    "Stripe secret key must start with sk_ or rk_"
  ),
  
  // External APIs
  GOOGLE_MAPS_API_KEY: z.string().min(10).optional(),
  ANTHROPIC_API_KEY: z.string().min(10).optional(),
});

// Validate backend environment variables
export function validateServerEnvironment() {
  try {
    ServerEnv.parse(process.env);
    console.log("✅ Server environment variables validated");
  } catch (error) {
    console.error("❌ Server environment validation failed:", error);
    throw new Error("Invalid server environment configuration");
  }
}

// Frontend build-time validation (safe to expose)
export function validateFrontendEnvironment() {
  const requiredViteVars = [
    'VITE_PAYPAL_CLIENT_ID',
    'VITE_STRIPE_PUBLIC_KEY',
    'VITE_GOOGLE_MAPS_API_KEY'
  ];
  
  const missing = requiredViteVars.filter(varName => !process.env[varName]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required frontend environment variables: ${missing.join(', ')}`);
  }
  
  // Validate format
  if (process.env.VITE_STRIPE_PUBLIC_KEY && !process.env.VITE_STRIPE_PUBLIC_KEY.startsWith('pk_')) {
    throw new Error("VITE_STRIPE_PUBLIC_KEY must start with pk_");
  }
  
  console.log("✅ Frontend environment variables validated");
}