/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return {
      beforeFiles: [{ source: '/', destination: '/urban-cinematic.html' }],
    };
  },
};
export default nextConfig;
