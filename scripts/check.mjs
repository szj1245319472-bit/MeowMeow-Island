import {readdirSync,readFileSync,statSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const html=readFileSync('index.html','utf8');
const map=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
const files=new Set();
function check(url,base='.'){
  if(/^(data:|https?:|#)/.test(url))return;
  const path=resolve(base,url.split(/[?#]/)[0]);
  if(!statSync(path).isFile())throw Error('Expected a file: '+path);
  files.add(path);
}
for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g))check(match[1]);
for(const match of html.matchAll(/property="og:image" content="[^"]*\/(assets\/[^"]+)"/g))check(match[1]);
for(const file of readdirSync('.').filter(f=>f.endsWith('.js'))){
  const code=readFileSync(file,'utf8');
  const result=spawnSync(process.execPath,['--input-type=module','--check'],{input:code,encoding:'utf8'});
  if(result.status!==0)throw Error(file+' '+result.stderr);
  for(const [,url] of code.matchAll(/(?:from\s*|import\(\s*)['"]([^'"]+)['"]/g))
    check(map[url]??url,dirname(file));
  for(const [,url] of code.matchAll(/['"](assets\/[^'"]+)['"]/g))check(url);
}
console.log('Module syntax OK. Local references checked:',files.size);
