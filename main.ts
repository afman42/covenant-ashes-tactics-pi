import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
const root=fileURLToPath(new URL('.',import.meta.url));
const caps={text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000};
try{
 const dest=resolve(process.env.MAKEFUN_OUTPUT_DIR||'/output');
 if(dest===resolve(root))throw new Error('Output directory must differ from the source repository.');
 const shots=join(root,'screenshots');
 if(!existsSync(shots))throw new Error('screenshots/ is missing. Capture 3–4 real game screenshots before packaging.');
 const files=readdirSync(shots).filter(f=>/\.(png|jpe?g)$/i.test(f)).sort();
 if(files.length<3||files.length>4)throw new Error(`Expected 3–4 screenshots, found ${files.length}.`);
 for(const f of files){const path=join(shots,f),size=statSync(path).size;if(size>262144)throw new Error(`${f}: ${size} bytes exceeds 262144.`);if(size<20000)throw new Error(`${f}: screenshot is suspiciously small (${size} bytes).`);const b=readFileSync(path);if(f.endsWith('.png')&&!b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw new Error(`${f}: invalid PNG signature.`);}
 mkdirSync(dest,{recursive:true});cpSync(join(root,'game'),join(dest,'game'),{recursive:true});cpSync(shots,join(dest,'screenshots'),{recursive:true});
 const dossier=buildDossier(dest,caps);writeFileSync(join(dest,'dossier.json'),dossier);
 console.log(`Covenant of Ashes packaged: ${dest}\n${files.length} screenshots · dossier ${dossier.length} bytes`);
}catch(error){console.error(`Cannot build Covenant of Ashes: ${error.message}`);process.exitCode=1;}
