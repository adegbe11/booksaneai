import { fileURLToPath } from 'node:url';

export default { async rewrites(){return process.env.NODE_ENV==="development"?[{source:"/api/room",destination:"http://127.0.0.1:8796/api/room"}]:[]}, outputFileTracingRoot: fileURLToPath(new URL('.', import.meta.url)), serverExternalPackages: ['puppeteer', 'puppeteer-core', '@sparticuz/chromium'], outputFileTracingIncludes: { '/api/publish/pdf': ['./public/fonts/**/*', './public/layout/*', './node_modules/@sparticuz/chromium/bin/**'] } };

