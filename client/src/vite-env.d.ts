/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_GOOGLE_MAPS_API_KEY: string
  readonly VITE_FIREBASE_API_KEY: string
  readonly VITE_FIREBASE_AUTH_DOMAIN: string
  readonly VITE_FIREBASE_PROJECT_ID: string
  readonly VITE_FIREBASE_STORAGE_BUCKET: string
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string
  readonly VITE_FIREBASE_APP_ID: string
  readonly VITE_STRIPE_PUBLISHABLE_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

// React Fast Refresh
declare module 'virtual:react-refresh' {
  const RefreshRuntime: {
    performReactRefresh(): boolean
    register(type: any, id: string): void
    validateRefreshBoundaryAndScheduleUpdate(type: any, id: string): void
  }
  export default RefreshRuntime
}

// Global React for fast refresh compatibility
declare global {
  interface Window {
    $RefreshReg$: (type: any, id: string) => void
    $RefreshSig$: () => (type: any) => type
  }
  
  var $RefreshReg$: (type: any, id: string) => void
  var $RefreshSig$: () => (type: any) => type
}