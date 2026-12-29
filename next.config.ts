import type { NextConfig } from 'next';

/* a phone or tablet on the same Wi-Fi may open the game while it runs with "next dev" */
const config: NextConfig = { devIndicators: false, agentRules: false, allowedDevOrigins: ['192.168.*.*', '10.*.*.*'] };

export default config;
