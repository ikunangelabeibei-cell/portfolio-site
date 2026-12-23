// The 2D baby: one illustrated child, dressed from the parent's choices and bent in real time by a small shader.
// Pictures live in ./baby/. Every expression is composed from the same look, so a customised child keeps it when they cry.
import { shapeFace, eyeBox } from './face.js?v=1798006468';
const DIR = new URL('../baby-sim-zh/baby/', import.meta.url).href;
const MOODS = ['happy', 'curious', 'sad', 'cry', 'sleepy'];
const SKIN = [['fair'], [null], [null, 'tan'], ['tan'], ['tan', 'brown'], ['brown'], ['deep']]; // light to dark; pairs are mixed half and half
const cache = new Map();
const load = file => { if (!cache.has(file)) cache.set(file, (async () => { const i = new Image(); i.src = DIR + file; await i.decode(); return i; })().catch(e => { cache.delete(file); throw e; })); return cache.get(file); };
const canvas = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
const ctx2 = c => c.getContext('2d', { willReadFrequently: true });
const pixels = (image, n, x = 0, y = 0, w = 1000, h = 1000) => { const c = ctx2(canvas(n)), k = n / 1000; c.imageSmoothingQuality = 'high'; c.drawImage(image, x * k, y * k, w * k, h * k); return c.getImageData(0, 0, n, n); };
const luts = new Map();
async function skinTable(index) {
  if (luts.has(index)) return luts.get(index);
  const read = async name => { if (!name) return null; const i = await load(`skin-${name}.png`), c = document.createElement('canvas'); c.width = 289; c.height = 17; const g = ctx2(c); g.drawImage(i, 0, 0); return g.getImageData(0, 0, 289, 17).data; };
  const parts = await Promise.all(SKIN[index].map(read)); let out = null;
  if (parts.some(Boolean)) { out = new Float32Array(17 * 17 * 17 * 3); for (let i = 0; i < 4913; i++) { const id = [Math.floor(i / 289), Math.floor(i / 17) % 17, i % 17]; for (let c = 0; c < 3; c++) out[i * 3 + c] = parts.reduce((s, p) => s + (p ? p[i * 4 + c] : id[c] * 15.9375), 0) / parts.length; } }
  luts.set(index, out); return out;
}
// Puts body, hair, skin tone, hair colour and bow together into one picture.
export async function composeBaby(look, mood, n = 1000) {
  const base = `${mood}-${look.outfit}`, hairy = look.hair !== 'tuft';
  const [body, mask, hair, hairMask, lut, bow] = await Promise.all([load(base + '.webp'), load(base + '-m.webp'), hairy && load(`hair-${look.hair}.webp`), hairy && load(`hair-${look.hair}-m.webp`), skinTable(look.skin), look.bow && load(`${look.bow}.webp`)]);
  const B = pixels(body, n), M = pixels(mask, n).data, b = B.data, P = hairy && pixels(hair, n, 150, 0, 520, 500).data, Q = hairy && pixels(hairMask, n, 150, 0, 520, 500).data;
  const tint = look.hairColor && look.hairColor.match(/[0-9a-f]{2}/gi).map(v => parseInt(v, 16)), v = [0, 0, 0];
  for (let i = 0, px = 0; i < b.length; i += 4, px++) {
    let c = M[i] / 255, h = M[i + 1] / 255;
    const top = hairy && px / n < .125 * n && px % n > .3 * n && px % n < .64 * n;   // the curl on top belongs to the first hairstyle only
    if (hairy && (top || Q[i + 2] > 0) && !(mood === 'sleepy' && px % n > .585 * n && px / n > .29 * n)) {
      const r = top ? 1 : Q[i + 2] / 255, a0 = b[i + 3] * (1 - r), a1 = P[i + 3] * r, a = a0 + a1;
      if (a > 0) for (let k = 0; k < 3; k++) b[i + k] = (b[i + k] * a0 + P[i + k] * a1) / a;
      b[i + 3] = a; c = c * (1 - r) + Q[i] / 255 * r; h = h * (1 - r) + Q[i + 1] / 255 * r;
    }
    if (b[i + 3] < 2) continue;
    if (lut) { const w = (1 - c) * (1 - h); if (w > .02) {
      const x = b[i] / 15.9375, y = b[i + 1] / 15.9375, z = b[i + 2] / 15.9375, x0 = Math.min(15, x | 0), y0 = Math.min(15, y | 0), z0 = Math.min(15, z | 0), fx = x - x0, fy = y - y0, fz = z - z0;
      v[0] = v[1] = v[2] = 0;
      for (let q = 0; q < 8; q++) { const f = (q & 4 ? fx : 1 - fx) * (q & 2 ? fy : 1 - fy) * (q & 1 ? fz : 1 - fz), o = ((x0 + (q >> 2)) * 289 + (y0 + (q >> 1 & 1)) * 17 + z0 + (q & 1)) * 3; v[0] += lut[o] * f; v[1] += lut[o + 1] * f; v[2] += lut[o + 2] * f; }
      for (let k = 0; k < 3; k++) b[i + k] += (v[k] - b[i + k]) * w;
    } }
    if (tint && h > .02) { const l = (b[i] * .3 + b[i + 1] * .6 + b[i + 2] * .1) / 255, f = Math.pow(l / .36, .8), most = Math.max(...tint) * f, over = Math.max(0, most - 225), fit = over ? (225 + over * .12) / most : 1, pale = Math.min(.45, over / 400); for (let k = 0; k < 3; k++) { const q = tint[k] * f * fit; b[i + k] += (Math.min(255, q + (238 - q) * pale) - b[i + k]) * h; } }
  }
  shapeFace(B, n, mood, look);
  const out = canvas(n), g = ctx2(out), k = n / 1000; g.putImageData(B, 0, 0);
  if (bow) {
    g.save(); g.imageSmoothingQuality = 'high';
    if (look.bow === 'bow') { g.translate(545 * k, (look.hair === 'bowl' ? 150 : 158) * k); g.rotate(.42); g.drawImage(bow, -78 * k, -78 * k, 156 * k, 156 * k); }
    else {
      g.drawImage(bow, 418 * k, 475 * k, 112 * k, 112 * k);
      if (mood === 'curious') {                    // the hand at the chin stays in front of the bow tie
        for (let i = 0; i < b.length; i += 4) b[i + 3] *= M[i + 2] / 255;
        const t = canvas(n); ctx2(t).putImageData(B, 0, 0); g.drawImage(t, 0, 0);
      }
    }
    g.restore();
  }
  return out;
}

// A small picture of the child's face with one choice changed, for the wardrobe
export async function faceThumb(look, close = false, size = 200) {
  const c = await composeBaby({ ...look, bow: null }, 'happy', 440), t = canvas(size), g = ctx2(t), k = .44, [x, y, w] = close ? [302, 205, 310] : [215, 85, 440];
  g.imageSmoothingQuality = 'high'; g.drawImage(c, x * k, y * k, w * k, w * k, 0, 0, size, size); return t;
}

export function createBaby(cv, fx, { reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches } = {}) {
const still = reducedMotion, size = Math.min(innerWidth, innerHeight) < 600 ? 800 : 1000;
const FACE={ // mouth: centre; rub: spot a hand moves around. 1000 x 1000 picture
 happy:{m:[478,425],arm:1,rub:[0,0]}, curious:{m:[498,422],arm:0,rub:[555,480]},
 sad:{m:[492,425],arm:0,rub:[0,0]}, cry:{m:[486,428],arm:0,rub:[0,0]}, sleepy:{m:[491,432],arm:0,rub:[604,344]}};
const gl=cv.getContext('webgl2',{premultipliedAlpha:true,alpha:true,antialias:false});
const VS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5)*1000.;gl_Position=vec4(a,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D A,B;uniform float mixv,blink,lod;uniform vec4 eA[2],eB[2];
uniform vec4 body;/* lean, stretch, lift, breath */ uniform vec4 head;/* angle, dx, dy, curl */ uniform vec4 look;/* turn x,y, gaze x,y */
uniform vec4 limb;/* arm, hand, foot, foot */ uniform vec2 rubv,swing;uniform float open,armA,armB;uniform vec4 mA,mB;/* mouth xy, rub xy */
vec2 rot(vec2 p,vec2 c,float a){p-=c;float s=sin(a),k=cos(a);return c+vec2(k*p.x+s*p.y,-s*p.x+k*p.y);}
float bump(vec2 d){float r=dot(d,d);return r<1.?(1.-r)*(1.-r):0.;}
vec2 lid(vec2 p,vec4 e){if(e.z<1.)return p;const float t=-.2;vec2 q=rot(p,e.xy,t)-e.xy;float x=abs(q.x)/e.z,h=e.w,H=h*2.05;
 if(x>1.35||abs(q.y)>H)return p;float c=.42*h*(1.-.75*x*x);float s=mix(1.,.045,blink*smoothstep(1.35,.95,x));
 float top=c+(-h*1.12-c)*s,bot=c+(h*1.12-c)*s,d=q.y,u;
 if(d<top)u=mix(-H,-h*1.12,(d+H)/(top+H));else if(d>bot)u=mix(h*1.12,H,(d-bot)/(H-bot));else u=c+(d-c)/s;
 return rot(vec2(q.x,u)+e.xy,e.xy,-t);}
vec2 gaze(vec2 q,vec4 e){return e.z<1.?q:q-look.zw*bump((q-e.xy)/(e.zw*1.02));}
vec4 get(sampler2D T,vec2 q){vec2 m=min(q,1000.-q);return textureLod(T,q/1000.,lod)*smoothstep(3.,8.,min(m.x,m.y));}
float lash(vec2 q,vec4 e){if(e.z<1.)return 0.;q=rot(q,e.xy,-.2)-e.xy;q/=e.zw;return smoothstep(1.2,.95,length(q*vec2(1.,.9)))*smoothstep(.8,1.,blink);}
vec4 face(sampler2D T,vec2 q,vec4 e[2],vec4 m){
 float c=clamp((150.-q.y)/100.,0.,1.);q.x-=head.w*c*c;                         // hair curl trails behind
 q-=look.xy*bump((q-vec2(470,365))/vec2(205,200));                              // features slide across the head = turning
 if(m.z>1.)q-=rubv*bump((q-m.zw)/105.);
 q.y=m.y+(q.y-m.y)/(1.+open*bump((q-m.xy)/vec2(105,66)));                       // mouth
 q=lid(lid(q,e[0]),e[1]);float k=.9*max(lash(q,e[0]),lash(q,e[1]));q=gaze(gaze(q,e[0]),e[1]);
 vec4 t=get(T,q);return vec4(mix(t.rgb,vec3(.2,.1,.07)*t.a,k),t.a);}
vec4 pic(sampler2D T,vec2 p,vec4 e[2],float hasArm,vec4 m,float extra){float arm=limb.x+extra;
 p=rot(p,vec2(476,890),limb.z*bump((p-vec2(476,890))/95.));p=rot(p,vec2(773,862),limb.w*bump((p-vec2(773,862))/105.));
 float up=smoothstep(560.,425.,p.y),sx=hasArm*smoothstep(622.,655.,p.x),ay=smoothstep(530.,385.,p.y);
 float wh=up*(1.-sx);vec2 q=rot(p,vec2(480,500),head.x*wh)-head.yz*wh;q=rot(q,vec2(672,515),arm*ay*sx);
 vec4 low=face(T,q,e,m);if(hasArm<.5||p.y>440.)return low;
 vec2 h=rot(p,vec2(480,500),head.x*up)-head.yz*up,r=rot(p,vec2(672,515),arm*ay);
 r=rot(r,vec2(728,392),limb.y*smoothstep(410.,330.,r.y));
 vec4 H=face(T,h,e,m)*smoothstep(650.,644.,h.x),R=get(T,r)*smoothstep(644.,650.,r.x);
 return mix(R+H*(1.-R.a),low,smoothstep(418.,440.,p.y));}
void main(){vec2 p=v;p.y+=body.z;const vec2 f=vec2(490,890);
 float up=clamp((f.y-p.y)/700.,0.,1.2);p.x-=body.x*up*up;
 p.y=f.y+(p.y-f.y)/body.y;p.x=f.x+(p.x-f.x)*mix(1.,body.y,.6);
 float chest=exp(-pow((p.y-600.)/130.,2.))*exp(-pow((p.x-480.)/190.,2.));p-=(p-vec2(480,640))*body.w*chest;
 o=mix(pic(A,p,eA,armA,mA,swing.x),pic(B,p,eB,armB,mB,swing.y),mixv);}`;
const U={},tex=new Map();let look=null,lookKey='',lost=false;
function shader(t,s){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x}
function setup(){const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,VS));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);gl.useProgram(p);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 for(const n of['A','B','mixv','blink','lod','eA','eB','body','head','look','limb','rubv','open','armA','armB','mA','mB','swing'])U[n]=gl.getUniformLocation(p,n)}
setup();
function upload(c){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
const jobs=new Map();
function ensure(m){const k=lookKey+'|'+m,l=look;if(tex.has(k))return Promise.resolve(k);if(!jobs.has(k))jobs.set(k,composeBaby(l,m,size).then(c=>{if(!lost)tex.set(k,upload(c));return k}).finally(()=>jobs.delete(k)));return jobs.get(k)}
let warm=0;
async function apply(m,redress){want=m;let k;try{k=await ensure(m)}catch{return false}
 if(want!==m||!k.startsWith(lookKey+'|')||k===to)return k===to;
 const first=!to;from=first?k:to;prevMood=first?m:mood;to=k;mood=m;since=T;parts=[];
 if(!first&&!redress){blinkAt=T-.02;Z.hy.v+=15;if(m==='curious')Z.ang.v+=.5;if(m==='happy'&&!still)hearts(7)}
 for(const [o,t] of tex)if(o!==from&&o!==to&&!o.startsWith(lookKey+'|')){gl.deleteTexture(t);tex.delete(o)}
 clearTimeout(warm);warm=setTimeout(async()=>{const key=lookKey;for(const x of MOODS){if(key!==lookKey)return;try{await ensure(x)}catch{}await new Promise(r=>setTimeout(r,60))}},500); // have the other expressions ready
 return true}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;tex.clear();to='';from=''});
cv.addEventListener('webglcontextrestored',()=>{lost=false;setup();apply(want,true)});
// springs: [speed in Hz, damping]. Low damping = more follow-through
const K={lean:[1.1,.75],str:[1.8,.85],ang:[1.4,.7],hx:[1.8,.6],hy:[1.4,.9],curl:[2.3,.13],tx:[2,.75],ty:[2,.75],gx:[7,1],gy:[7,1],arm:[3.4,.5],hand:[3.6,.28],f1:[2.6,.4],f2:[2.6,.4],open:[7,.7],rx:[4,.8],ry:[4,.8],br:[2,1]};
const Z={};for(const k in K)Z[k]={x:k==='str'?1:0,v:0};
let from='',to='',mood='happy',prevMood='happy',T=0,since=-9,want='happy',giggle=-9,talkEnd=0,blinkAt=-9,nextBlink=1.5,saccade=0,gz=[0,0],ptr=[0,0],ptrAt=-9,lastA=0,footAt=1;
const S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},R=(a,b)=>a+Math.random()*(b-a),sin=Math.sin;
const wob=(t,s)=>(sin(t*1.0+s)+sin(t*1.71+s*2.3)*.6+sin(t*2.63+s*4.1)*.3)/1.9; // never repeats exactly
function hearts(n){for(let i=0;i<n;i++)parts.push({k:'♥',x:R(360,660),y:R(190,250),vx:R(-25,25),vy:R(-120,-70),t:T+i*.08,life:1.5,s:R(24,40)})}
function drive(m,a){ // where each part would like to be right now
 const t=T,D={lean:wob(t*.7,1)*9,str:1,ang:wob(t*.8,2)*.03,hx:0,hy:0,tx:gz[0]*17,ty:gz[1]*12,gx:gz[0]*9,gy:gz[1]*5,arm:0,f1:0,f2:0,open:0,rx:0,ry:0,br:.014*sin(t*1.6)};
 D.ang+=gz[0]*.035;D.hy=-1*sin(t*1.6-.5);
 if(m==='happy'){const c=t%6.5,on=a<3?1-S(2.4,3,a):S(3.4,3.8,c)*(1-S(5.6,6.1,c));D.arm=(.06+.17*sin(t*6.6))*on+.03*wob(t,5);D.lean+=8*sin(t*2.2)*on;D.ang+=.04*sin(t*2.2+.6)*on;D.open=.06*wob(t*1.4,3)}
 if(m==='curious'){D.ang+=.1*sin(t*.95);D.lean+=12*sin(t*.95-.4);D.hx=6*sin(t*.95);D.ry=6*Math.max(0,sin(t*5))*S(-.1,.4,sin(t*.8));D.hy-=5;D.open=.12*wob(t*1.5,3)}
 if(m==='sad'){D.br=.022*sin(t*1.5);D.hy=11+1.5*sin(t*1.5);D.ang=-.045+.02*wob(t*.6,2);D.str=.985;D.lean=4*wob(t*.5,1);D.ty+=7;D.gy+=2.5;D.open=.1*Math.max(0,wob(t*3,2));const q=t%3.7;if(q<.5){D.hy-=3*sin(q*6.3)}}
 if(m==='cry'){const c=t%2.6,sob=c<1.75?Math.pow(Math.abs(sin(c*3.6)),1.5)*(1-c*.2):0,gasp=S(1.8,2.1,c)*(1-S(2.35,2.6,c));D.str=1+.006*gasp;D.hy=5+1.5*sob-3*gasp;D.open=.34*sob-.22*gasp;D.ang=.05*sin(t*1.9);D.lean=8*sin(t*1.9-.5);D.br=.03*gasp;D.f1=.08*sin(t*5);D.f2=-.08*sin(t*5+.8);D.tx=9*sin(t*1.9);D.ty=-5*gasp}
 if(m==='sleepy'){const c=(t%5.4)/5.4,n=Math.pow(S(0,.74,c),1.6)*(1-S(.75,.88,c));D.ang=.19*n+.01*wob(t,2);D.hy=12*n;D.hx=9*n;D.lean=20*n;D.br=.026*sin(t*1.4);D.ty=8*n;D.tx=0;const r=S(.84,.88,c)+(1-S(.1,.16,c));D.rx=7*sin(t*8)*Math.min(1,r);D.ry=5*Math.cos(t*8)*Math.min(1,r);D.open=.45*S(.0,.05,c)*(1-S(.12,.2,c))-.12*n}
 if(t<footAt+.9&&m!=='cry'){const q=t-footAt;D.f1=.2*sin(q*14)*S(0,.15,q);D.f2=-.2*sin(q*14+.7)*S(0,.15,q)}else if(t>footAt+.9)footAt=t+R(1.2,3.5);
 if(t<talkEnd)D.open+=(m==='sad'?.3:.42)*(.5+.5*sin(t*19))*(.55+.45*sin(t*7.3))-.06;
 const gg=t-giggle;if(gg<1.3){const e=1-S(.8,1.3,gg);D.ang+=.06*sin(gg*9)*e;D.lean+=12*sin(gg*9-.6)*e;D.open+=.25*(.5+.5*sin(gg*24))*e;D.f1=.25*sin(gg*20)*e;D.f2=-.25*sin(gg*20)*e;D.hy-=2*e}
 return D}
function step(dt,m){T+=dt;const a=T-since;
 if(T>saccade){saccade=T+R(.7,2.4);gz=Math.random()<.4?[0,0]:[R(-1,1),R(-.6,.7)]}if(T-ptrAt<2.5)gz=ptr;
 const D=drive(m,a);
 D.curl=-Z.ang.v*42-Z.lean.v*.16-Z.hx.v*.12;D.hand=-Z.arm.v*.075; // hair and hand lag behind what carries them
 for(const k in K){const z=Z[k],w=6.283*K[k][0];z.v+=(w*w*(D[k]-z.x)-2*K[k][1]*w*z.v)*dt;z.x+=z.v*dt}
 Z.curl.x=Math.max(-34,Math.min(34,Z.curl.x))}
const g=fx.getContext('2d');let parts=[],spawn=0;
function frame(dt){if(!to)return;dt=Math.min(.05,dt);const m=mood;
 if(still)T+=dt;else for(let i=0,n=Math.max(1,Math.ceil(dt/.006));i<n;i++)step(dt/n,m);
 const a=T-since,k=S(.03,.27,a),d=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*d);if(cv.width!==w)cv.width=cv.height=w;
 if(T>nextBlink){blinkAt=T;nextBlink=T+(Math.random()<.22?.34:R(1.8,4.6))}const b=T-blinkAt,bl=still?0:S(0,.075,b)*(1-S(.11,.27,b)),z=n=>Z[n].x;
 const F=FACE[prevMood],G=FACE[m],O=[0,0,0,0,0,0,0,0];
 gl.viewport(0,0,w,w);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex.get(from)||tex.get(to));gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex.get(to));
 gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);gl.uniform1f(U.mixv,k);gl.uniform2f(U.swing,G.arm?0:.75*S(0,.24,a),F.arm?0:.75*(1-S(.05,.42,a)));gl.uniform1f(U.blink,bl);gl.uniform1f(U.lod,Math.max(0,Math.log2(1000/w)));gl.uniform4fv(U.eA,eyeBox(prevMood,look)||O);gl.uniform4fv(U.eB,eyeBox(m,look)||O);
 gl.uniform4f(U.body,z('lean'),z('str'),0,z('br'));gl.uniform4f(U.head,z('ang'),z('hx'),z('hy'),z('curl'));gl.uniform4f(U.look,z('tx'),z('ty'),z('gx'),z('gy'));gl.uniform4f(U.limb,z('arm'),z('hand'),z('f1'),z('f2'));
 gl.uniform2f(U.rubv,z('rx'),z('ry'));gl.uniform1f(U.open,Math.max(-.4,z('open')));gl.uniform1f(U.armA,F.arm);gl.uniform1f(U.armB,G.arm);gl.uniform4f(U.mA,...F.m,...F.rub);gl.uniform4f(U.mB,...G.m,...G.rub);
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 if(fx.width!==w)fx.width=fx.height=w;g.setTransform(w/1000,0,0,w/1000,0,0);g.clearRect(0,0,1000,1000);if(still)return;
 const hx=z('lean')*.6-z('ang')*-130+z('hx'),hy=z('hy'),t=T;
 if(t>spawn&&a>.4){if(m==='cry'){spawn=t+.2;const l=Math.random()<.5;parts.push({k:'tear',x:(l?344:586)+hx,y:(l?425:390)+hy,vx:l?R(-45,-15):R(15,45),vy:R(-40,20),g:620,t,life:.95,s:R(7,11)})}
  if(m==='sleepy'){spawn=t+1.2;parts.push({k:'z',x:610+hx,y:170,vx:26,vy:-34,t,life:2.6,s:46})}}
 parts=parts.filter(p=>t-p.t<p.life);for(const p of parts){const q=t-p.t;if(q<0)continue;const x=p.x+p.vx*q,y=p.y+p.vy*q+(p.g||0)*q*q/2;g.globalAlpha=Math.min(1,q*6)*S(p.life,p.life*.6,q);
  if(p.k==='tear'){g.fillStyle='#9fd4f3';g.beginPath();g.moveTo(x,y-p.s*1.7);g.quadraticCurveTo(x+p.s*1.1,y,x,y+p.s);g.quadraticCurveTo(x-p.s*1.1,y,x,y-p.s*1.7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-2.5,y,2.4,0,7);g.fill()}
  else if(p.k==='z'){g.font=`700 ${p.s*(.6+q*.25)}px Georgia,serif`;g.lineWidth=7;g.strokeStyle='#fff';g.strokeText('z',x+sin(q*3)*8,y);g.fillStyle='#9a83c9';g.fillText('z',x+sin(q*3)*8,y)}
  else{g.font=`${p.s}px serif`;g.fillStyle='#ef7d84';g.fillText('♥',x+sin(q*4+p.s)*7,y)}}g.globalAlpha=1}
return {
  get ready(){return !!to}, get mood(){return mood}, frame,
  get head(){return {x:.478+Z.hx.x/1000+Z.ang.x*.25,y:.09}},
  setLook(l){const k=JSON.stringify([l.outfit,l.hair,l.hairColor,l.skin,l.bow,l.face,l.eye,l.brow,l.nose]);if(k===lookKey)return Promise.resolve(true);look={...l};lookKey=k;return apply(want,true)},
  setMood(m){if(m!==want||(!to&&look))return apply(m,false)},
  say(text){const n=String(text).replace(/[（(][^）)]*[）)]/g,'').replace(/[^\u4e00-\u9fffA-Za-z]/g,'').length;if(n)talkEnd=T+.3+Math.min(3.2,n*.2)},
  lookAt(x,y){ptr=[x,y].map(v=>Math.max(-1,Math.min(1,v)));ptrAt=T},
  touch(){if(mood==='happy'||mood==='curious'){giggle=T;if(!still)hearts(4)}else Z.hy.v+=35},
};
}
