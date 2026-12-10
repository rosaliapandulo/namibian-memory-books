import { writeFile } from "node:fs/promises";
import { Scene, Color, Mesh, MeshStandardMaterial, BoxGeometry, CylinderGeometry, SphereGeometry, PlaneGeometry } from "three";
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
function mesh(geo, m, x, y, z) {
  const o = new Mesh(geo, m); o.position.set(x,y,z); scene.add(o); return o;
}
function box(x,y,z,w,h,d,m) { return mesh(new BoxGeometry(w,h,d),m,x,y,z); }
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
  box(x,.48,z,isBooth?1.03:.57,.14,.55,isBooth?olive:linen);
  box(x,.78,z-.24,isBooth?1.03:.57,.53,.095,isBooth?olive:oak);
  for (const dx of [-.23,.23]) for (const dz of [-.2,.2]) box(x+dx,.23,z+dz,.05,.46,.05,walnut);
}
box(0,.67,.75,3.2,.12,1.5,oak);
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

const file = await new GLTFExporter().parseAsync(scene, { binary: true });
await writeFile(new URL("../public/preview-scenes/bindery-cafe.glb",import.meta.url),new Uint8Array(file));