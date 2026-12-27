import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.xuehanyu.app',
  appName: 'HanYu Academy',
  webDir: 'dist',
  server: { androidScheme: 'https' },
  plugins: {
    SplashScreen: { launchShowDuration: 1200, backgroundColor: '#123B72', showSpinner: false },
    StatusBar: { style: 'DARK', backgroundColor: '#123B72' },
  },
};
export default config;
