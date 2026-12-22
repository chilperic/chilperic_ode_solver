const ot=require('./x_opentype.js-2.0.2.tgz/package/dist/opentype.js');const fs=require('fs');
const f=ot.parse(fs.readFileSync(process.argv[2]).buffer);
const text='FokoLab',size=120;let x=10,y=120;const out=[];
const glyphs=f.stringToGlyphs(text);
glyphs.forEach((g,i)=>{const p=g.getPath(x,y,size);const bb=p.getBoundingBox();out.push({ch:text[i],d:p.toPathData(2),bb,x});
 x+=g.advanceWidth*size/f.unitsPerEm; if(i<glyphs.length-1) x+=f.getKerningValue(g,glyphs[i+1])*size/f.unitsPerEm;});
fs.writeFileSync(process.argv[3],JSON.stringify({w:x+10,out}));console.log(x, out.map(o=>o.ch+':'+o.bb.x1.toFixed(0)+'-'+o.bb.x2.toFixed(0)+' y'+o.bb.y1.toFixed(0)+'-'+o.bb.y2.toFixed(0)).join(' '))
