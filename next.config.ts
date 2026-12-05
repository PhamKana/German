import type { NextConfig } from 'next';

const config: NextConfig = {
  devIndicators: false,
  // Keep Google's callback on 127.0.0.1 when that is the app's configured origin.
  skipProxyUrlNormalize: true,
};

export default config;
