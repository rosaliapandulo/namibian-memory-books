import { writeFile } from "node:fs/promises";
import { readFile } from "node:fs/promises";
import { deflateSync, crc32 } from "node:zlib";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import { Scene, Color, Mesh, MeshStandardMaterial, BoxGeometry, CylinderGeometry, SphereGeometry, PlaneGeometry, TorusGeometry } from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";

// GLTFExporter uses FileReader in the browser. The asset build runs in Node.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((data) => { this.result = data; this.onloadend(); });
  }
};

const scene = new Scene();
const clay = (hex) => new MeshStandardMaterial({color: new Color(hex), roughness: 0.87});
const light = clay("#fff2cd");
light.emissive.set("#ffedc1"); light.emissiveIntensity = 0.58;
const plaster = clay("#bfa58a"), lime = clay("#dcc9ae"), oak = clay("#946044");
const walnut = clay("#533729"), floor = clay("#8d6f53"), brass = clay("#aa7f4b");
const olive = clay("#626950"), linen = clay("#c1a880"), white = clay("#dcd4bd");
const glow = clay("#c9a478");
const stem = clay("#5a654c");
const setMaterial = (m, name, roughness, metalness = 0) => {
  Object.assign(m, { name, roughness, metalness });
};
setMaterial(oak, "Oiled oak", .48);
oak.color.set("#d1bda3");
setMaterial(walnut, "Dark oak", .56);
walnut.color.set("#90725c");
setMaterial(plaster, "Warm mineral plaster", .94);
plaster.color.set("#e6d5bf");
setMaterial(lime, "Pale mineral plaster", .94);
lime.color.set("#fbead6");
setMaterial(olive, "Olive upholstery", .97);
olive.color.set("#727a55");
setMaterial(linen, "Sand upholstery", .96);
linen.color.set("#bca481");
setMaterial(white, "Glazed stoneware", .32);
setMaterial(brass, "Satin brass", .42, .55);
const shadowInk = new MeshStandardMaterial({ name: "Soft contact shadow", color: "#251a12", transparent: true, opacity: .64, depthWrite: false });
const sunInk = new MeshStandardMaterial({ name: "Window light mask", color: "#ffe9b3", transparent: true, opacity: .52, depthWrite: false });

function mesh(geo, m, x, y, z) {
  const o = new Mesh(geo, m); o.position.set(x,y,z); scene.add(o); return o;
}
function box(x,y,z,w,h,d,m) { return mesh(new BoxGeometry(w,h,d),m,x,y,z); }
function softbox(x,y,z,w,h,d,m) { return mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(.038,h/3,d/3)),m,x,y,z); }
function cylinder(x,y,z,r,h,m,b=r) { return mesh(new CylinderGeometry(r,b,h,32),m,x,y,z); }
box(0,-0.07,0,10,.12,12,floor);
box(0,1.95,-2.5,10,4,.15,plaster);
box(0,0.53,-2.41,10,1.06,.10,walnut);
for (let i=0;i<38;i++) box(-4.9+i*.26,0.51,-2.346,.012,1,.014,oak);
box(0,1.045,-2.38,10,.08,.16,oak);
box(4.25,1.95,.5,.13,4,6.05,lime);
box(-4.23,1.95,.5,.13,4,6.05,plaster);
box(0,3.37,.4,8.45,.11,5.8,lime);
for (let i=0;i<2;i++) {
  const x=-2.91+i*1.26;
  box(x,2.06,-2.396,1.2,1.94,.07,walnut);
  box(x,2.06,-2.349,1.09,1.82,.022,light);
  box(x,2.06,-2.31,.034,1.84,.06,oak);
  box(x,2.2,-2.31,1.09,.04,.06,oak);
  box(x,1.13,-2.28,1.21,.06,.24,oak);
  const streak = mesh(new PlaneGeometry(.78,2.28),glow,x+1.65,.003,-.82);
  streak.rotation.x=-Math.PI/2; streak.rotation.z=-.5;
}
for (const [x,z] of [[-1.36,-.71],[1.46,-.72]]) {
  const isBooth = x>0;
  softbox(x,.48,z,isBooth?1.03:.57,.14,.55,isBooth?olive:linen);
  softbox(x,.78,z-.24,isBooth?1.03:.57,.53,.095,isBooth?olive:oak);
  for (const dx of [-.23,.23]) for (const dz of [-.2,.2]) box(x+dx,.23,z+dz,.05,.46,.05,walnut);
}
softbox(0,.67,.75,3.2,.12,1.5,oak);
for(let i=0;i<9;i++) box(0,.7302,.055+i*.17,3.18,.0009,.005,i%2?walnut:brass);
box(0,.616,.75,3.21,.02,1.51,walnut);
for (const x of [-1.26,1.26]) for (const z of [.17,1.33]) box(x,.315,z,.13,.65,.13,walnut);
for (const x of [-2.6,2.75]) {
  cylinder(x,.65,-.88,.43,.065,oak);
  cylinder(x,.32,-.88,.06,.61,walnut);
  cylinder(x,.035,-.88,.25,.05,walnut);
}
cylinder(-1.1,.744,.87,.136,.018,white);
cylinder(-1.1,.81,.87,.079,.12,white,.062);
cylinder(-1.1,.873,.87,.067,.003,walnut);
for(const x of [-.24,2.65]) {
  box(x,2.08,-2.38,.65,.82,.085,walnut);
  box(x,2.08,-2.325,.59,.76,.024,light);
  box(x,2.04,-2.301,.34,.44,.024,olive);
  box(x,1.96,-2.285,.21,.31,.018,linen);
}
for(const x of [-.8,1.9]) {
  cylinder(x,2.96,-1.07,.012,1.1,walnut);
  cylinder(x,2.39,-1.07,.12,.17,brass,.27);
  cylinder(x,2.291,-1.07,.255,.02,light);
}
cylinder(2.67,.21,-1.69,.20,.42,linen,.15);
for (let i=0;i<13;i++) {
  const theta = i*2.4, r=.11+i*.009;
  const leaf = mesh(new SphereGeometry(.145,8,6),stem,2.67+Math.sin(theta)*r,.46+i*.044,-1.69+Math.cos(theta)*r);
  leaf.scale.set(.49,1.15,.26); leaf.rotation.z=Math.sin(theta)*.62;
}


function lightPatch(x, y, z, w, d, angle, material) {
  const p = mesh(new PlaneGeometry(w,d),material,x,y,z);
  p.rotation.x = -Math.PI/2;
  p.rotation.z = angle;
}
lightPatch(.09,.732,.74,2.74,1.30,-.18,sunInk);
lightPatch(-.85,.006,-.3,1.7,2.9,-.27,sunInk);
lightPatch(-1.07,.735,.87,.48,.29,.1,shadowInk);
lightPatch(-1.4,.008,-.7,.96,.98,.14,shadowInk);
lightPatch(1.46,.008,-.73,1.48,1.0,0,shadowInk);
for (const x of [-2.6,2.75]) lightPatch(x,.008,-.88,.83,.72,0,shadowInk);
for (const z of [.20,1.31]) for (const x of [-1.26,1.26]) lightPatch(x,.008,z,.49,.4,0,shadowInk);
const piping=olive.clone(); piping.color.set("#414935");
for(const z of [-.488,-.944]) softbox(1.46,.538,z,1.025,.025,.029,piping);
for(const dy of [.015,.036]) {
  cylinder(-1.10,.876+dy/12,.87,.078-dy/24,.01,white);
}
// Give the cup a true curved handle without increasing the scene's model count much.
const cupHandle = mesh(new TorusGeometry(.052,.0105,9,20),white,-1.186,.821,.87);
cupHandle.rotation.y = 0;

const file = await new GLTFExporter().parseAsync(scene, { binary: true });

function png(width, height, pixel) {
  const header = Buffer.alloc(13); header.writeUInt32BE(width); header.writeUInt32BE(height,4);
  header[8] = 8; header[9] = 6;
  const bytes = Buffer.alloc(height*(1+width*4));
  for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
    const p = pixel((x+.5)/width,(y+.5)/height);
    const offset = y*(1+width*4)+1+x*4;
    bytes.set(p,offset);
  }
  const block = (type, data) => {
    const tag = Buffer.from(type);
    const size = Buffer.alloc(4); size.writeUInt32BE(data.length);
    const check=Buffer.alloc(4); check.writeUInt32BE(crc32(Buffer.concat([tag,data])));
    return Buffer.concat([size,tag,data,check]);
  };
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),block("IHDR",header),block("IDAT",deflateSync(bytes)),block("IEND",Buffer.alloc(0))]);
}
const shadow=png(96,96,(x,y)=>{
  const d=Math.hypot((x-.5)*2,(y-.5)*2);
  return [255,255,255,Math.round(210*Math.max(1-d,0)**2.4)];
});
const sunlight=png(224,128,(x,y)=>{
  const smooth=(a,b,t)=>{const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f);};
  const u=x-.18*y;
  const edge=smooth(.02,.105,u)*(1-smooth(.82,.90,u))*smooth(0,.095,y)*(1-smooth(.88,1,y));
  const mullion=smooth(.014,.048,Math.abs(u-.43))*smooth(.013,.038,Math.abs(y-.52));
  return [255,255,255,Math.round(255*edge*mullion*(1-.34*y))];
});
const base=Buffer.from(file);
const jsonSize=base.readUInt32LE(12);
const doc=JSON.parse(base.subarray(20,20+jsonSize).toString());
let raw=Buffer.from(base.subarray(28+jsonSize));
doc.images=[]; doc.textures=[]; doc.samplers=[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}];
function linkImage(filename) {
  const source=doc.images.push({uri:"cafe-textures/"+filename})-1;
  return doc.textures.push({source,sampler:0})-1;
}
const assets=new URL("../public/preview-scenes/cafe-textures/",import.meta.url);
async function jpg(name) {
  const b=await readFile(new URL(name+".jpg",assets));
  if(b[0]!==255 || b[1]!==216 || b.length<1000) throw new Error("Invalid texture: "+name);
  return linkImage(name+".jpg");
}
const oakIndex=await jpg("oak");
const plasterIndex=await jpg("plaster");
const linenIndex=await jpg("linen");
await Promise.all([
  writeFile(new URL("contact-shadow.png",assets),shadow),
  writeFile(new URL("window-light.png",assets),sunlight),
]);
const shadowIndex=linkImage("contact-shadow.png");
const sunlightIndex=linkImage("window-light.png");
doc.extensionsUsed=[...(doc.extensionsUsed??[]),"KHR_texture_transform"];
const materialMaps={
 "Oiled oak": [oakIndex,[1,.72],[.02,.01]],
 "Dark oak": [oakIndex,[.62,.66],[.26,.12]],
 "Warm mineral plaster": [plasterIndex,[3.2,1.65],[0,0]],
 "Pale mineral plaster": [plasterIndex,[2.3,2],[.3,.1]],
 "Olive upholstery": [linenIndex,[1.9,1.05],[.1,.2]],
 "Sand upholstery": [linenIndex,[1.65,.9],[.18,.24]],
 "Soft contact shadow": [shadowIndex],
 "Window light mask": [sunlightIndex],
};
for (const material of doc.materials) {
  const map=materialMaps[material.name];
  if(!map) continue;
  const [index,scale,offset]=map;
  material.pbrMetallicRoughness.baseColorTexture=scale ? {index,extensions:{KHR_texture_transform:{scale,offset}}} : {index};
  if(index===sunlightIndex || index===shadowIndex) {
    material.extensions={...(material.extensions??{}),KHR_materials_unlit:{}};
    if(!doc.extensionsUsed.includes("KHR_materials_unlit")) doc.extensionsUsed.push("KHR_materials_unlit");
  }
}
raw=Buffer.concat([raw,Buffer.alloc((4-raw.length%4)%4)]);
doc.buffers[0].byteLength=raw.length;
const metadata=Buffer.from(JSON.stringify(doc));
const meta=Buffer.concat([metadata,Buffer.alloc((4-metadata.length%4)%4,32)]);
const outHeader=Buffer.alloc(20);
outHeader.write("glTF");outHeader.writeUInt32LE(2,4);outHeader.writeUInt32LE(28+meta.length+raw.length,8);
outHeader.writeUInt32LE(meta.length,12);outHeader.write("JSON",16);
const binHeader=Buffer.alloc(8);binHeader.writeUInt32LE(raw.length);binHeader.write("BIN",4);
await writeFile(new URL("../public/preview-scenes/bindery-cafe.glb",import.meta.url),Buffer.concat([outHeader,meta,binHeader,raw]));
