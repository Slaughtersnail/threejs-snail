// A snail for three.js, drawn as a distance field inside a small box. One mesh, no textures, no model file.
// Local space: x forward, y up, sole on y = 0, about 0.66 units long.
import * as THREE from 'three';
import { SNAIL } from './snail.glsl.js';
const B = [0.5, 0.2, 0.44], vert = `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const frag = `varying vec3 vP; uniform vec3 uCam,uLight,uSun,uSky,uTint; uniform float uT,uS,uShadow,uPx; uniform mat4 uMVP; ${SNAIL}
vec2 map(vec3 p){ float s0=snShell(p), a=s0*.8, b=snBody(p,s0)*.80; return a<b?vec2(a,1.):vec2(b,2.); }
float shade(vec3 p,vec3 n){ float s=1.,h=.012; p+=n*.004; for(int i=0;i<32;i++){ float d=map(p+uLight*h).x; s=min(s,10.*d/h); h+=clamp(d,.005,.035); if(h>.6||s<.01) break; } return clamp(s,0.,1.); }
void main(){ snT=uT; snShy=uS; vec3 ro=uCam, rd=normalize(vP-uCam), c=vec3(0.,${B[1]},0.), b=vec3(${B});
  vec3 i=1./rd, a=(c-b-ro)*i, z=(c+b-ro)*i, lo=min(a,z), hi=max(a,z); float s=max(max(lo.x,max(lo.y,lo.z)),0.), end=min(hi.x,min(hi.y,hi.z)), px=uPx*length(vP-uCam); if(end<s) discard;
  snFine=1.-smoothstep(.0010,.0030,px); vec2 m=vec2(1.); vec3 p; bool hit=false; float eps=max(.0003,px*.5); for(int k=0;k<120;k++){ p=ro+rd*s; m=map(p); if(m.x<eps){ hit=true; break; } s+=m.x; if(s>end) break; }
  vec4 o; if(hit){ vec3 N=vec3(0.); float e=max(.0006,px); for(int k=0;k<4;k++){ vec3 q=.5773*(2.*vec3((((k+3)>>1)&1),((k>>1)&1),(k&1))-1.), y=p+q*e; N+=q*(m.y<1.5?snShellFine(y):snBodyFine(y,snShell(y))); } N=normalize(N);
    float sh=shade(p,N), ao=clamp(map(p+N*.03).x/.026,0.,1.)*(.55+.45*smoothstep(0.,.06,p.y)); vec3 col;
    if(m.y<1.5){ snShell(p); vec4 f=snPattern(); col=mix(vec3(.80,.62,.36),vec3(.33,.16,.06),f.x)*(.82+.18*f.y); col=mix(col,vec3(.84,.74,.58),f.z)*uTint; col*=1.-.35*f.w; }
    else { snBody(p,snShell(p)); float k=snSkin(p); col=mix(vec3(.36,.27,.19),vec3(.60,.50,.38),k)*(.86+.28*snN(p.xz*22.)); col=mix(col,vec3(.80,.70,.56),snMant*.8); col*=smoothstep(-.001,.004,snHole)*.9+.1; if(snEye(p)<.0068) col=vec3(.03); }
    col*=max(dot(N,uLight),0.)*sh*uSun+uSky*(.6+.4*N.y)*(.3+.7*ao); col+=uSun*pow(max(dot(reflect(rd,N),uLight),0.),m.y<1.5?40.:46.)*sh*(m.y<1.5?.22:.26); o=vec4(col,1.);
  } else { s=-ro.y/rd.y; p=ro+rd*s; if(uShadow<=0.||s<0.||abs(p.x)>b.x||abs(p.z)>b.z) discard; vec2 r=smoothstep(vec2(1.),vec2(.72),abs(p.xz)/b.xz); float k=(1.-shade(p,vec3(0,1,0))*(.55+.45*clamp(map(p).x/.05,0.,1.)))*r.x*r.y*uShadow; if(k<.004) discard; o=vec4(0.,0.,0.,k); }
  vec4 q=uMVP*vec4(p,1.); gl_FragDepth=clamp(q.z/q.w*.5+.5,0.,1.); gl_FragColor=o;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export class Snail extends THREE.Mesh {
  /** light: direction to the light in world space. shadow: 0 switches the ground shadow off. tint: colours the shell. */
  constructor({ light = [-0.4, 0.8, 0.55], sun = 1.2, sky = 0.42, shadow = 0.6, tint = '#ffffff', crawl = 0.02 } = {}) {
    const g = new THREE.BoxGeometry(B[0] * 2, B[1] * 2, B[2] * 2).translate(0, B[1], 0), u = { uCam: { value: new THREE.Vector3() }, uLight: { value: new THREE.Vector3() }, uSun: { value: new THREE.Color(sun, sun, sun) }, uSky: { value: new THREE.Color(sky, sky, sky) }, uTint: { value: new THREE.Color(tint) }, uT: { value: 0 }, uS: { value: 0 }, uShadow: { value: shadow }, uPx: { value: 0.001 }, uMVP: { value: new THREE.Matrix4() } };
    super(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: frag, side: THREE.BackSide, transparent: true }));
    this.light = new THREE.Vector3(...light); this.crawl = crawl; this.fear = 0; this._inv = new THREE.Matrix4(); this._size = new THREE.Vector2();
    this.onBeforeRender = (r, _, cam) => { this._inv.copy(this.matrixWorld).invert(); u.uCam.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(this._inv); u.uLight.value.copy(this.light).transformDirection(this._inv); u.uMVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(this.matrixWorld); u.uPx.value = 2 / (cam.projectionMatrix.elements[5] * r.getDrawingBufferSize(this._size).y); this.material.uniformsNeedUpdate = true; };
  }
  /** Pulls the feelers in. They come back slowly. */
  scare() { this.fear = 1.6; }
  /** Call once per frame with the seconds since the last one. */
  update(dt) { dt = Math.min(dt, 0.1); const u = this.material.uniforms, s = u.uS; this.fear = Math.max(0, this.fear - dt); s.value += ((this.fear > 0 ? 1 : 0) - s.value) * (1 - Math.exp(-dt * (this.fear > 0 ? 9 : 1.1))); const go = 1 - s.value; u.uT.value += dt * (0.25 + 0.75 * go); this.translateX(this.crawl * go * dt); }
  dispose() { this.geometry.dispose(); this.material.dispose(); }
}
