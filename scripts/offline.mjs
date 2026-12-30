import fs from 'node:fs';
const dir='.open-next/assets';
const assets=fs.readdirSync(dir,{recursive:true}).map(s=>s.replaceAll('\\','/')).filter(s=>/^(fonts|layout|site|_next\/static)\//.test(s)&&/\.(woff2|webp|css|js)$/.test(s)).map(s=>'/'+s);
const version=fs.readFileSync(dir+'/BUILD_ID','utf8').trim();
const sw=fs.readFileSync('scripts/offline-worker.js','utf8');
fs.writeFileSync(dir+'/offline.js','const build='+JSON.stringify(version)+',assets='+JSON.stringify(assets)+';\n'+sw);
