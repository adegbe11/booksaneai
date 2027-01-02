import { fileURLToPath } from 'node:url';

export default { async redirects(){return [
 {source:'/tutorial',destination:'/format?sample=1',permanent:false},
 {source:'/word-to-epub',destination:'/format',permanent:false},
 {source:'/book-formatting-templates',destination:'/guides/templates',permanent:false},
 {source:'/book-formatting-guide',destination:'/learn#Format',permanent:false},
 {source:'/5x8-vs-6x9-book-size',destination:'/kdp-paperback-formatting',permanent:false}
 ]}, async rewrites(){return process.env.NODE_ENV==="development"?[{source:"/api/room",destination:"http://127.0.0.1:8796/api/room"}]:[]}, outputFileTracingRoot: fileURLToPath(new URL('.', import.meta.url)), serverExternalPackages: ['puppeteer', 'puppeteer-core', '@sparticuz/chromium'], outputFileTracingIncludes: { '/api/publish/pdf': ['./public/fonts/**/*', './public/layout/*', './node_modules/@sparticuz/chromium/bin/**'] } };

