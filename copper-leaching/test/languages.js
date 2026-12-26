const fs=require('fs');const src=['strings.js','strings2.js','tl.js','tl2.js','es.js','es2.js','pt.js','pt2.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n');
const {STR,set}=new Function(src+';return {STR,set:(l)=>{LANG=l;S=STR[l]}}')();
const strip=x=>x.replace(/<[^>]+>/g,'');const nums=x=>(strip(x).match(/\d+(?:[.,]\d+)*/g)||[]).map(q=>q.replace(/[.,]/g,'')).sort().join(' ');
const same=new Set();let cnt=0;
function walk(en,tr,p,l){ if(typeof en==='string'){cnt++; if(typeof tr!=='string'){console.log(l,p,'TYPE',typeof tr);return;}
   if(en===tr&&/[a-z]{4,}/i.test(strip(en))&&en.length>9)same.add(l+' '+p+': '+en.slice(0,50)); if(nums(en)!==nums(tr))console.log(l,p,'NUM\n   ',nums(en),'\n   ',nums(tr)); const e=(en.match(/\{\}/g)||[]).length,t=(tr.match(/\{\}/g)||[]).length;if(e!==t)console.log(l,p,'SLOT'); if(/\{\d\}/.test(tr))console.log(l,p,'EQ');}
 else if(typeof en==='function'){ if(typeof tr!=='function')console.log(l,p,'FN'); if(String(en)===String(tr))same.add(l+' fn '+p+': '+String(en).slice(0,60)); }
 else if(en&&typeof en==='object'){ const a=Object.keys(en),b=Object.keys(tr||{}); if(Array.isArray(en)&&a.length!==b.length)console.log(l,p,'LEN',a.length,b.length); for(const k of b)if(!a.includes(k)&&!['swap'].includes(k)&&!/un\b/.test(p))console.log(l,p,'EXTRA',k); for(const k of a)walk(en[k],tr?.[k],p+'.'+k,l);} else if(en!==tr)console.log(l,p,'VAL',en,tr);}
for(const l of['es','pt','tl']){set(l);walk(STR.en,STR[l],'',l);}
console.log(cnt/3,'strings');console.log([...same].join('\n'));
