// Optional guarded installer. Run from the project root; dry-run is default.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const m=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
const root=path.resolve(process.argv[2]||'.');
const apply=process.argv.includes('--apply'), removeLegacy=process.argv.includes('--remove-legacy');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=f=>fs.readFileSync(f);
const sourceFile=(rel)=>path.join(root,rel);
const supplied=(rel)=>path.join(dir,rel);
if(!fs.existsSync(path.join(root,'src/app/globals.css'))||!fs.existsSync(path.join(root,'package.json')))throw Error('Pass the US Estimating project root.');
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(p,e.name)):[path.join(p,e.name)]);
const relative=f=>path.relative(root,f).split(path.sep).join('/');
const problems=[];
// The optimizer's reachability proof applies to the exact source snapshot.
for(const [rel,old] of Object.entries(m.baseline)){
 const f=sourceFile(rel);
 if(!fs.existsSync(f)){
  if(Object.hasOwn(m.unimportedLegacyStyles,rel))continue;
  problems.push('Missing baseline: '+rel);continue;
 }
 const h=hash(read(f));
 if(h!==old&&h!==m.changed[rel]?.after){
  // Git/Windows may have converted line endings. Manifest contains normalized text hashes.
  const norm=m.normalized[rel];const normalized=norm&&hash(read(f).toString('utf8').replace(/\r\n/g,'\n'));
  if(!norm||normalized!==norm.before&&normalized!==norm.after)problems.push('Unexpected source changes: '+rel);
 }
}
for(const f of walk(path.join(root,'src'))){const rel=relative(f);if(!Object.hasOwn(m.baseline,rel)&&/\.(?:[cm]?[jt]sx?|css|mdx|html)$/.test(rel))problems.push('New source not covered by CSS audit: '+rel);}
for(const [rel,info] of Object.entries(m.changed)){if(hash(read(supplied(rel)))!==info.after)problems.push('Corrupt patch file: '+rel);}
if(problems.length){console.error(problems.join('\n'));console.error('No changes made. Compare these files with the audited snapshot before using the patch.');process.exit(1);}
const writes=Object.entries(m.changed).filter(([rel,info])=>hash(read(sourceFile(rel)))!==info.after).map(([rel])=>rel);
const deletes=removeLegacy?Object.keys(m.unimportedLegacyStyles).filter(rel=>fs.existsSync(sourceFile(rel))):[];
console.log(`Verified source snapshot. ${writes.length} file replacement(s), ${deletes.length} unimported legacy CSS file(s) to remove.`);
for(const rel of writes)console.log('REPLACE',rel);for(const rel of deletes)console.log('REMOVE ',rel);
if(!apply){console.log('Dry run only. Add --apply to make these changes.');process.exit(0);}
if(!writes.length&&!deletes.length){console.log('Already applied.');process.exit(0);}
const backup=path.join(root,'.usestimating-deep-backup-'+new Date().toISOString().replace(/[:.]/g,'-'));
for(const rel of [...writes,...deletes]){const target=path.join(backup,rel);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(sourceFile(rel),target);}
try{for(const rel of writes)fs.copyFileSync(supplied(rel),sourceFile(rel));for(const rel of deletes)fs.unlinkSync(sourceFile(rel));}
catch(error){for(const rel of [...writes,...deletes])fs.copyFileSync(path.join(backup,rel),sourceFile(rel));throw error;}
console.log('Applied successfully. Original files backed up to '+backup);
console.log('Run typecheck, lint, build, and visual regression tests before release.');
