export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api',
  /**
   * When true, auth services use a browser-only development adapter.
   * Turn this off only after the real authentication APIs are provided.
   */
  useMockApi: import.meta.env.VITE_USE_MOCK_API !== 'false',
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? '',
  supabasePublishableKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '',
} as const;
