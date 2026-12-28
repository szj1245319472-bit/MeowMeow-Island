import './check.mjs';
import {cpSync, mkdirSync, readFileSync, writeFileSync, readdirSync} from 'node:fs';

const output = 'dist';
mkdirSync(output, {recursive:true});
for (const entry of readdirSync('.', {withFileTypes:true})) {
  if (['assets','utils','vendor'].includes(entry.name) ||
      (entry.isFile() && /\.(js|css)$/.test(entry.name))) {
    cpSync(entry.name, output + '/' + entry.name, {recursive:true});
  }
}
const html = readFileSync('index.html','utf8');
writeFileSync('dist/index.html',html.replace('</head>','<meta name="robots" content="noindex,nofollow"></head>'));
writeFileSync('dist/_headers','/*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-cache\n');
