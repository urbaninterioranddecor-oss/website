import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants.js';
import { buildHomepage } from './scripts/build-homepage.mjs';

export default function configure(phase) {
  if (phase === PHASE_DEVELOPMENT_SERVER || phase === PHASE_PRODUCTION_BUILD) buildHomepage();
  return {
    async redirects() {
      return [{ source: '/urban-cinematic.html', destination: '/', permanent: false }];
    },
    async rewrites() {
      return { beforeFiles: [{ source: '/', destination: '/urban-homepage.html' }] };
    },
  };
}
