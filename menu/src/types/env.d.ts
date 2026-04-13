declare module 'react-native-config' {
  export interface NativeConfig {
    SUPABASE_URL: string;
    SUPABASE_ANON_KEY: string;
    CUSTOMER_MENU_URL_BASE: string;
  }
  export const Config: NativeConfig;
  export default Config;
}
