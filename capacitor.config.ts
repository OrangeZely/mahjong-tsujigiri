import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.orangezely.mahjongtsujigiru',
  appName: '麻雀辻斬る',
  webDir: 'out',
  plugins: {
    // アプリ版のGoogleログイン。Appleは別プラグイン（@capacitor-community/apple-sign-in）を使う
    SocialLogin: {
      providers: { google: true, facebook: false, apple: false, twitter: false },
    },
  },
};

export default config;
