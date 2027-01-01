/** @type {import('next').NextConfig} */
export default {
  // The prototype's accounts are not used by the live game, so keep them closed.
  async redirects() {
    return ['/login', '/api/auth/:path*'].map((source) => ({ source, destination: '/', permanent: false }));
  },
};
