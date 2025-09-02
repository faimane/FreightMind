// client/src/buildInfo.ts
export const BUILD_INFO = {
  commit: import.meta.env.VITE_COMMIT_SHA || "unknown",
  buildTime: import.meta.env.VITE_BUILD_TIME || "unknown",
};