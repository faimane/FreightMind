
export interface AWSEnvironmentConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  sessionToken?: string;
}

export class AWSEnvironmentValidator {
  static validateEnvironment(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check required AWS environment variables
    if (!process.env.AWS_REGION) {
      errors.push("AWS_REGION is required");
    }

    // Check if running in production and validate credentials
    if (process.env.NODE_ENV === 'production') {
      if (!process.env.AWS_ACCESS_KEY_ID && !process.env.AWS_PROFILE) {
        errors.push("AWS_ACCESS_KEY_ID or AWS_PROFILE is required in production");
      }

      if (process.env.AWS_ACCESS_KEY_ID && !process.env.AWS_SECRET_ACCESS_KEY) {
        errors.push("AWS_SECRET_ACCESS_KEY is required when using AWS_ACCESS_KEY_ID");
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static getAWSConfig(): AWSEnvironmentConfig {
    const validation = this.validateEnvironment();
    if (!validation.isValid) {
      throw new Error(`AWS Environment validation failed: ${validation.errors.join(', ')}`);
    }

    return {
      region: process.env.AWS_REGION || "us-east-1",
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      sessionToken: process.env.AWS_SESSION_TOKEN
    };
  }
}
