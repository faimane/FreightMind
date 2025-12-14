import { z } from "zod";

// Critical environment validation (must have for app to work)
const CriticalEnv = z.object({
  DATABASE_URL: z.string().min(10, "DATABASE_URL is required"),
});

// Production environment validation (additional checks for production)
const ProductionEnv = z.object({
  SESSION_SECRET: z.string().min(32, "Production requires SESSION_SECRET of at least 32 characters"),
  NODE_ENV: z.literal("production"),
});

// Optional but recommended for full functionality
const OptionalEnv = z.object({
  PAYPAL_CLIENT_ID: z.string().optional(),
  PAYPAL_CLIENT_SECRET: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  GOOGLE_MAPS_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  POSTMARK_SERVER_TOKEN: z.string().optional(),
});

// Validate backend environment variables
export function validateServerEnvironment() {
  const isProduction = process.env.NODE_ENV === "production";
  const warnings: string[] = [];
  
  // Always validate critical variables
  const criticalResult = CriticalEnv.safeParse(process.env);
  if (!criticalResult.success) {
    console.error("❌ Critical environment validation failed:");
    criticalResult.error.errors.forEach(err => {
      console.error(`  - ${err.path.join('.')}: ${err.message}`);
    });
    throw new Error("Missing critical environment variables");
  }
  
  // In production, enforce stricter requirements - MUST have SESSION_SECRET
  if (isProduction) {
    const prodResult = ProductionEnv.safeParse(process.env);
    if (!prodResult.success) {
      console.error("❌ Production environment validation failed:");
      prodResult.error.errors.forEach(err => {
        console.error(`  - ${err.path.join('.')}: ${err.message}`);
      });
      // This is a hard failure - cannot run production without proper secrets
      throw new Error("SECURITY: Missing required production environment variables. Cannot start in production mode.");
    }
  }
  
  // Check optional variables and warn if missing (except SESSION_SECRET in non-prod)
  const optionalChecks = [
    { key: 'STRIPE_SECRET_KEY', message: 'Payment processing will be disabled' },
    { key: 'PAYPAL_CLIENT_ID', message: 'PayPal payments will be disabled' },
    { key: 'GOOGLE_MAPS_API_KEY', message: 'Maps functionality will be limited' },
    { key: 'ANTHROPIC_API_KEY', message: 'AI features will be disabled' },
    { key: 'POSTMARK_SERVER_TOKEN', message: 'Email sending will be disabled' },
  ];
  
  // SESSION_SECRET warning only in development
  if (!isProduction && !process.env.SESSION_SECRET) {
    warnings.push('SESSION_SECRET: Using default (OK for development only)');
  }
  
  optionalChecks.forEach(({ key, message }) => {
    if (!process.env[key]) {
      warnings.push(`${key}: ${message}`);
    }
  });
  
  if (warnings.length > 0) {
    console.warn("⚠️ Optional environment variables missing:");
    warnings.forEach(w => console.warn(`  - ${w}`));
  }
  
  console.log("✅ Server environment variables validated");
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