// Latar "dakwat": cecair perlahan dilukis oleh cip grafik (sama seperti Duty Master). Fail ini sama di web cikgu dan web ibu bapa.
const FRAG=`precision mediump float;uniform vec2 r;uniform float t,k;uniform vec2 m;uniform vec3 a,b,c;
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
vec4 q=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);
return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y);}
float f(vec2 p){return n(p)*.55+n(p*2.03+7.)*.3+n(p*4.1+3.)*.15;}
void main(){vec2 u=gl_FragCoord.xy/r.y;vec2 d=u-m*vec2(r.x/r.y,1.);u+=d*.12*exp(-dot(d,d)*6.);
vec2 q=vec2(f(u*1.3+t*.05),f(u*1.3+vec2(5.2,1.3)-t*.04));
vec2 s=vec2(f(u*1.5+q*2.2+vec2(1.7,9.2)+t*.07),f(u*1.5+q*2.2+vec2(8.3,2.8)-t*.05));
float v=f(u*1.4+s*2.1);
vec3 col=mix(a,b,smoothstep(.32,.82,v));
col=mix(col,c,k*smoothstep(.62,.86,s.x)*smoothstep(.45,.75,v));
gl_FragColor=vec4(col,1.);}`;
export const WARNA_ASAL='#1254a8';
/** Warna pilihan menjadi warna utama; warna gelap dan percikan emas diterbitkan. Warna terlalu cerah digelapkan supaya tulisan putih kekal jelas. */
export function tona(hex){
 let b=[1,3,5].map(i=>parseInt((/^#[0-9a-f]{6}$/i.test(hex||'')?hex:WARNA_ASAL).slice(i,i+2),16)/255);
 const l=0.2126*b[0]+0.7152*b[1]+0.0722*b[2];if(l>0.34)b=b.map(v=>v*0.34/l);
 return{gelap:'rgb('+b.map(v=>Math.round(v*0.24*255))+')',dakwat:[...b.map(v=>v*0.24),...b,0.98,0.8,0.16,0.35]};
}
/** Lukis pada kanvas. Pulangkan fungsi untuk berhenti. Tanpa WebGL, warna latar CSS kekal. */
export function pasangInk(cv,warna){
 const DAKWAT=tona(warna).dakwat;
 const box=cv.parentElement,gl=cv.getContext('webgl',{antialias:false,depth:false,powerPreference:'low-power'});if(!gl)return()=>{};
 const buat=(jenis,src)=>{const s=gl.createShader(jenis);gl.shaderSource(s,src);gl.compileShader(s);return s};
 const p=gl.createProgram();gl.attachShader(p,buat(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(p,buat(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))return()=>{};
 gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const at=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
 const U=Object.fromEntries(['r','t','k','m','a','b','c'].map(k=>[k,gl.getUniformLocation(p,k)]));
 const diam=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 let sasar=[0.7,0.5],tetikus=[0.7,0.5],id=0,akhir=0,masa=40;
 const lukis=()=>{tetikus=tetikus.map((v,i)=>v+(sasar[i]-v)*0.05);gl.uniform2f(U.r,cv.width,cv.height);gl.uniform1f(U.t,masa);gl.uniform1f(U.k,DAKWAT[9]);gl.uniform2f(U.m,tetikus[0],tetikus[1]);
  gl.uniform3f(U.a,...DAKWAT.slice(0,3));gl.uniform3f(U.b,...DAKWAT.slice(3,6));gl.uniform3f(U.c,...DAKWAT.slice(6,9));gl.drawArrays(gl.TRIANGLES,0,3)};
 const saiz=()=>{const w=box.clientWidth,k=Math.min(1,300/w);cv.width=Math.max(2,Math.round(w*k));cv.height=Math.max(2,Math.round(box.clientHeight*k));gl.viewport(0,0,cv.width,cv.height);lukis()};
 const pusing=kini=>{id=diam()?0:requestAnimationFrame(pusing);if(kini-akhir<30)return;masa+=Math.min(0.1,(kini-akhir)/1000)*2.2;akhir=kini;lukis()};
 const ro=new ResizeObserver(saiz);ro.observe(box);saiz();if(!diam())id=requestAnimationFrame(pusing);
 const ikut=e=>{const b=box.getBoundingClientRect();sasar=[(e.clientX-b.left)/b.width,1-(e.clientY-b.top)/b.height]};box.addEventListener('pointermove',ikut,{passive:true});
 return()=>{cancelAnimationFrame(id);ro.disconnect();box.removeEventListener('pointermove',ikut)};
}
