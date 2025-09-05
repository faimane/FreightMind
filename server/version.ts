// server/version.ts
export const BUILD_INFO = {
  commit: process.env.COMMIT_SHA || "unknown",
  buildTime: process.env.BUILD_TIME || "unknown",
};