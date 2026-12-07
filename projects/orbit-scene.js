import * as THREE from '../assets/vendor/three-0.173.0/three.module.js';
// Local, procedural visuals: no remote images, camera, or tracking.
const canvas=document.querySelector('.scene'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sections=['manifesto','cases','focus'].map(id=>document.getElementById(id));
const bg=[document.querySelector('.bg-manifesto'),document.querySelector('.bg-focus'),document.querySelector('.bg-end')];
let renderer,scene,camera,orb,spin,crystal,crystalSpin,halo,sizes=[],keys=[],time=0,scroll=scrollY,last=0,raf=0;
let width=innerWidth,height=innerHeight,phone=width<=820,mouse={x:0,y:0,last:-10000},pointer=new THREE.Vector2(),strength=0;
const vh=2*10*Math.tan(17.5*Math.PI/180),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ramp=(v,a,b)=>clamp((v-a)/Math.max(1,b-a)),smooth=v=>v*v*(3-2*v);
const materials=[];
const noise=`float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z)*2.-1.;}`;
const uniform=()=>({uTime:{value:0},uReveal:{value:1},uFade:{value:1},uPx:{value:1},uMouse:{value:new THREE.Vector2()},uMouseStr:{value:0},uMouseRad:{value:.8},uHover:{value:0}});
function material(vertexShader,fragmentShader,extra={}){const m=new THREE.ShaderMaterial({uniforms:uniform(),vertexShader,fragmentShader,transparent:true,depthWrite:false,depthTest:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,...extra});materials.push(m);return m;}
function buildParticles(count,spray){
 const positions=new Float32Array(count*3),random=new Float32Array(count*4);
 for(let i=0;i<count;i++){const theta=Math.random()*Math.PI*2,z=spray&&Math.random()<.78?(Math.random()-.5)*.64:Math.random()*2-1,xy=Math.sqrt(1-z*z),r=spray?1:.5+.47*Math.pow(Math.random(),.45);positions.set([Math.cos(theta)*xy*r,Math.sin(theta)*xy*r,z*r],i*3);for(let j=0;j<4;j++)random[i*4+j]=Math.random();}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(positions,3));g.setAttribute('aRand',new THREE.BufferAttribute(random,4));
 const vs=`attribute vec4 aRand;uniform float uTime,uReveal,uPx,uMouseStr,uMouseRad;uniform vec2 uMouse;varying vec3 vColor;varying float vAlpha,vSpark;${noise}
 void main(){vec3 o=position,p=o;float t=uTime;float rv=smoothstep(aRand.x*.45,aRand.x*.45+.55,uReveal);vSpark=step(.92,aRand.y);
 ${spray?`float life=fract(t*(.045+.07*aRand.x)+aRand.y);float tuft=pow(.5+.5*noise(o*3.2+vec3(0,t*.02,0)),1.6);float reach=.015+.42*pow(aRand.z,1.7)*(.25+1.1*tuft);p*=1.+reach*(.35+.65*life);rv=smoothstep(.35+aRand.w*.4,1.,uReveal);vAlpha=sin(life*3.14159)*(.45+.75*tuft)*rv*(.3+.7*(1.-abs(o.z)));vColor=mix(vec3(1.,.97,1.),o.x<0.?vec3(.6,1.,.93):vec3(1.,.7,.9),.25*aRand.x);`:`vec3 q=p*1.6+vec3(0,0,t*.12);p+=vec3(noise(q),noise(q+17.1),noise(q+43.7))*.04;p*=mix(.55,1.,rv);float n=noise(o*1.25+3.);float n2=noise(o*2.6-5.+t*.03);vColor=mix(vec3(.50,.33,.84),vec3(.74,.55,.95),smoothstep(-.45,.6,n2));vColor=mix(vColor,vec3(.42,.86,.84),smoothstep(.2,.75,-o.x*.85-o.y*.25+n*.45)*.85);vColor=mix(vColor,vec3(.98,.48,.80),smoothstep(.2,.8,o.x*.85+n*.5)*.8);vColor=mix(vColor,vec3(1.),vSpark*.92);float cluster=smoothstep(-.4,.55,noise(o*2.3+t*.035));vAlpha=(.35+.65*cluster)*rv*(.7+.3*aRand.z);`}
 vec4 wp=modelMatrix*vec4(p,1.);vec2 dlt=wp.xy-uMouse;float dd=length(dlt);float push=uMouseStr*exp(-dd*dd/(uMouseRad*uMouseRad));vec2 dir=dlt/max(dd,.001);wp.xy+=(dir*.6+vec2(-dir.y,dir.x)*.4)*push*uMouseRad*.32;wp.z+=push*uMouseRad*.25;vec4 mv=viewMatrix*wp;gl_Position=projectionMatrix*mv;gl_PointSize=clamp(${spray?'.0075':'.0072'}*(.55+.9*aRand.w)*(1.+vSpark)*uPx/max(.1,-mv.z),.7,7.);}`;
 const fs=`uniform float uTime,uFade;varying vec3 vColor;varying float vAlpha,vSpark;void main(){float d=length(gl_PointCoord-.5);float a=1.-smoothstep(.08,.5,d);float tw=mix(1.,.65+.35*sin(uTime*4.+gl_FragCoord.x*.37+gl_FragCoord.y*.21),vSpark);float alpha=a*vAlpha*tw*uFade*${spray?'.38':'.24'};gl_FragColor=vec4(vColor*alpha,alpha*mix(.92,.6,vSpark));}`;
 const points=new THREE.Points(g,material(vs,fs));points.frustumCulled=false;points.renderOrder=spray?3:1;return points;
}
const surfaceVertex=`varying vec3 vPos,vNormal,vObj;void main(){vObj=position;vec4 p=modelViewMatrix*vec4(position,1.);vPos=p.xyz;vNormal=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}`;
function init(){
 renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(devicePixelRatio,phone?1.25:1.6));
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(35,width/height,.1,100);camera.position.z=10;
 orb=new THREE.Group();spin=new THREE.Group();orb.add(spin);scene.add(orb);
 spin.add(buildParticles(phone?45000:110000,false));spin.add(buildParticles(phone?9000:24000,true));
 const shell=material(surfaceVertex,`uniform float uTime,uReveal,uFade;varying vec3 vPos,vNormal,vObj;void main(){vec3 N=normalize(vNormal),V=normalize(-vPos);float f=1.-abs(dot(N,V)),fr=pow(f,2.6);vec3 irid=.5+.5*cos(6.28318*(f*1.15+atan(vObj.y,vObj.x)*.16+uTime*.025+vec3(0,.33,.67)));irid=mix(irid,vec3(1.),.5);float edge=smoothstep(.78,.96,f)*(1.-smoothstep(.992,1.,f));vec3 col=mix(vec3(.98,.95,1.),irid,smoothstep(.35,.95,f));col=mix(col,vec3(1.),edge*.6);float a=(.025+fr*.42+edge*.6)*uReveal*uFade;gl_FragColor=vec4(col*a,a);}`);
 const sphere=new THREE.Mesh(new THREE.SphereGeometry(1,96,64),shell);sphere.renderOrder=2;spin.add(sphere);
 crystal=new THREE.Group();crystalSpin=new THREE.Group();crystal.add(crystalSpin);scene.add(crystal);
 const geo=new THREE.IcosahedronGeometry(1,1),bary=new Float32Array(geo.attributes.position.count*3);for(let i=0;i<geo.attributes.position.count;i++)bary[i*3+i%3]=1;geo.setAttribute('aBary',new THREE.BufferAttribute(bary,3));
 const cv=`attribute vec3 aBary;varying vec3 vBary,vPos,vObj;void main(){vBary=aBary;vObj=position;vec4 p=modelViewMatrix*vec4(position,1.);vPos=p.xyz;gl_Position=projectionMatrix*p;}`;
 const cf=back=>`uniform float uTime,uFade,uHover;varying vec3 vBary,vPos,vObj;${noise}void main(){vec3 N=normalize(cross(dFdx(vPos),dFdy(vPos))),V=normalize(-vPos);float fres=pow(1.-abs(dot(N,V)),2.2),b=min(vBary.x,min(vBary.y,vBary.z));float edge=1.-smoothstep(0.,.03,b),bevel=1.-smoothstep(.03,.12,b),fringe=bevel*(1.-edge);float h=dot(N,normalize(vec3(.35,.65,.6)))*1.3+b*4.+vObj.y*.35+uTime*.04;vec3 rainbow=.55+.45*cos(6.28318*(h+vec3(0,.33,.67)));float caustic=pow(1.-abs(noise(vObj*2.6+vec3(0,uTime*.18,uTime*.07))),14.);vec3 halfV=normalize(V+normalize(vec3(-.45,.7,.55)));float spec=pow(max(dot(N,halfV),0.),48.);vec3 col=vec3(.92,.9,1.)*(.22+.4*fres)+rainbow*(.14*fres+.5*fringe+.12*caustic)+vec3(1.,.97,1.)*(edge+caustic*.25+spec);float a=clamp((.06+fres*.26+edge*.9+fringe*.26+caustic*.14+spec*.8)*(1.+.35*uHover),0.,1.)*${back?'.5':'1.'}*uFade;gl_FragColor=vec4(col*a,a);}`;
 [true,false].forEach((back,i)=>{const mesh=new THREE.Mesh(geo,material(cv,cf(back),{side:back?THREE.BackSide:THREE.FrontSide}));mesh.renderOrder=5+i;crystalSpin.add(mesh);});
 halo=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),material(`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`uniform float uTime,uFade,uHover;varying vec2 vUv;void main(){float d=length((vUv-.5)*2.);float a=(exp(-5.*d*d)*.75+exp(-1.6*d*d)*.25)*(1.-smoothstep(.55,1.,d))*(.85+.1*sin(uTime*.8)+.2*uHover)*uFade;gl_FragColor=vec4(vec3(1.,.94,.99)*a,a);}`));halo.renderOrder=4;scene.add(halo);
 document.documentElement.dataset.scene='ready';measure();
}
function measure(){width=innerWidth;height=innerHeight;phone=width<=820;sizes=sections.map(el=>{const r=el.getBoundingClientRect();return{top:r.top+scrollY,bottom:r.bottom+scrollY};});const [m,tr,fo]=sizes,w=width/1440;
 const hero=phone?{x:width*.5,y:height-Math.min(width*.8,height*.4)*.38,r:Math.min(width*.8,height*.4),fade:1}:{x:width*.5,y:height/2+425*Math.max(width/1440,height/900),r:427*Math.max(width/1440,height/900),fade:1};
 keys=[{at:0,...hero},{at:m.top,x:phone?width*.1:330*w,y:height*(phone?.18:.47),r:phone?width*.62:560*w,fade:1},{at:tr.top,x:phone?width*.08:290*w,y:height*(phone?.2:.5),r:phone?width*.62:600*w,fade:phone?.5:.75},{at:fo.top-height*.15,x:-width*.5,y:height*.2,r:width*.4,fade:0},{at:fo.bottom-height*.55,x:-width*.5,y:height*.2,r:width*.4,fade:0},{at:fo.bottom-height*.2,x:width*.76,y:height*.7,r:width*.25,fade:.7}].sort((a,b)=>a.at-b.at);
 if(renderer){renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();}wake();}
function lerpLayout(s){let a=keys[0],b=keys[keys.length-1];for(let i=1;i<keys.length;i++){if(s<=keys[i].at){a=keys[i-1];b=keys[i];break;}a=keys[i];}const t=smooth(ramp(s,a.at,b.at));return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,r:a.r+(b.r-a.r)*t,fade:a.fade+(b.fade-a.fade)*t};}
function place(object,x,y,r){const k=vh/height,rs=r*k,R=rs*10/Math.sqrt(100+rs*rs);object.position.set((x-width/2)*k,-(y-height/2)*k,0);object.scale.setScalar(R);return R;}
function update(now){const dt=Math.min((now-last)/1000||.016,.05);last=now;if(!reduced.matches)time+=dt;scroll=reduced.matches?scrollY:scroll+(scrollY-scroll)*(1-Math.pow(.0015,dt));const [,tr,fo]=sizes;const foIn=ramp(scroll,fo.top-height*.8,fo.top-height*.1),foOut=ramp(scroll,fo.bottom-height*.8,fo.bottom-height*.2);bg[0].style.opacity=String(ramp(scroll,height*.35,height)*(1-foIn));bg[1].style.opacity=String(foIn*(1-foOut));bg[2].style.opacity=String(foOut);document.querySelector('.glow').style.opacity=String(1-ramp(scroll,0,height*.5));document.querySelector('.pager').classList.toggle('show',scroll>fo.top-height*.3&&scroll<fo.bottom-height*.45);
 if(!renderer)return;
 const layout=lerpLayout(scroll),radius=place(orb,layout.x,layout.y,layout.r);orb.visible=layout.fade>.003;
 const fade2=foIn*(1-foOut);const cr=phone?width*.36:305*width/1440,cx=phone?width*.5:979*width/1440,cy=phone?height*.25:height*434/900;
 const R2=place(crystal,cx,cy+height*.35*(1-foIn),cr);place(halo,cx,cy+height*.35*(1-foIn),cr);crystal.visible=halo.visible=fade2>.003;
 const strengthTarget=!reduced.matches&&now-mouse.last<900?1:0;strength+=(strengthTarget-strength)*(1-Math.pow(.02,dt));const k=vh/height;pointer.lerp(new THREE.Vector2((mouse.x-width/2)*k,-(mouse.y-height/2)*k),reduced.matches?1:1-Math.pow(.0001,dt));const hover=clamp(1-Math.hypot(mouse.x-cx,mouse.y-cy)/cr);
 const reveal=reduced.matches?1:smooth(clamp((now-start)/2200));materials.forEach(m=>{m.uniforms.uTime.value=time;m.uniforms.uReveal.value=reveal;m.uniforms.uMouse.value.copy(pointer);m.uniforms.uMouseStr.value=strength;m.uniforms.uMouseRad.value=radius*.3;m.uniforms.uPx.value=height*renderer.getPixelRatio()/vh*10*Math.sqrt(radius*heroRadius);m.uniforms.uHover.value=hover;m.uniforms.uFade.value=layout.fade;});
 crystalSpin.children.forEach(o=>o.material.uniforms.uFade.value=fade2);halo.material.uniforms.uFade.value=fade2;
 spin.rotation.y=time*.045+scroll*.0004;orb.rotation.x=(!reduced.matches?(mouse.y/height-.5)*.16:0);orb.rotation.y=(!reduced.matches?(mouse.x/width-.5)*.28:0);orb.position.y-=(1-reveal)*radius*.28;crystal.rotation.copy(orb.rotation);crystalSpin.rotation.set(.32+time*.025,time*.11+scroll*.0007,0);renderer.render(scene,camera);
}
const start=performance.now();let heroRadius=2.5;
function draw(now){raf=0;if(document.hidden)return;update(now);if(!reduced.matches)raf=requestAnimationFrame(draw);}
function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(draw);}
function fallback(){document.documentElement.dataset.scene='fallback';renderer=null;measure();wake();}
try{init();}catch(error){console.warn('项目视觉使用静态兼容模式',error);fallback();}
addEventListener('pointermove',e=>{if(reduced.matches||e.pointerType!=='mouse')return;mouse.x=e.clientX;mouse.y=e.clientY;mouse.last=performance.now();},{passive:true});
addEventListener('scroll',wake,{passive:true});addEventListener('resize',measure);addEventListener('projectlayout',measure);document.fonts.ready.then(measure);
reduced.addEventListener('change',()=>{last=performance.now();wake();});document.addEventListener('visibilitychange',()=>{last=performance.now();wake();});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(raf)cancelAnimationFrame(raf);raf=0;fallback();});
