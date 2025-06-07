/// <reference types="react" />
/// <reference types="react-dom" />

declare global {
  interface Window {
    React: typeof import('react');
    ReactDOM: typeof import('react-dom/client');
  }
}

// Vite React Plugin compatibility
declare module 'virtual:react-refresh' {
  const RefreshRuntime: any;
  export default RefreshRuntime;
}

export {};