// Knit Stars — Fair Isle wool waving like a flag. index: which yarn, relief: R shade / G height, fuzz: stray hairs.
const float SW=1920.,SH=1080.,PERIOD=504.;
vec3 lin(vec3 c){return c*c;}
vec3 yarn(float v){
  vec3 a=lin(c_baseColor),b=lin(c_starColor),c=lin(c_accentColor),d=lin(c_dotColor);
  float x=clamp(v*3.,0.,3.);
  if(x<1.)return mix(a,b,x);if(x<2.)return mix(b,c,x-1.);return mix(c,d,x-2.);
}
vec4 tap(sampler2D s,vec2 uv,float lod){
#ifndef LUMEN_GL2
  uv.x=fract(uv.x);
#endif
  return texture2D(s,uv,lod);
}
void main(){
  vec2 vUv=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y);
  vec2 p=vUv*vec2(SW,SH);
  float A=30.*p_wave,lam=900.*p_waveLength,u=T/LOOP;
  float k1=TAU/lam,k2=TAU/(lam*.57);
  vec2 d1=vec2(k1,k1*.3),d2=vec2(k2*.8,-k2*.42);
  float a1=dot(d1,p)-TAU*2.*u,a2=dot(d2,p)+TAU*3.*u+1.3;
  float h=A*(sin(a1)+.35*sin(a2))+A*.25*sin(TAU*u);
  vec2 g=A*(cos(a1)*d1+.35*cos(a2)*d2);
  vec2 q=p-vec2(0.,h);
  vec2 ts=texsize_index;
  float z=max(p_stitch,.5);
  vec2 tp=vec2((q.x-SW*.5)/z+PERIOD*1.5+floor(p_drift+.5)*PERIOD*u,(q.y-SH*.5)/z+ts.y*.5);
  vec2 tc=tp/ts;
  float ey=abs(vUv.y-.5)*2.,ex=abs(vUv.x-.5)*2.;
  float lod=0.;
#ifdef LUMEN_GL2
  lod=p_focus*(smoothstep(.3,1.,ey)*3.2+smoothstep(.6,1.,ex)*1.4);
#endif
  float idx=tap(tex_index,tc,lod).r;
  vec4 rf=tap(tex_relief,tc,lod);
  float shadeV=rf.r/.502,hc=rf.g;
  vec3 alb=yarn(idx)*shadeV*shadeV;
  alb+=(tap(tex_fuzz,tc,lod).r-.5)*.9*p_fuzz*(alb+.08);
  vec2 px=1./ts;
  float hx=tap(tex_relief,tc+vec2(px.x,0.),lod).g-tap(tex_relief,tc-vec2(px.x,0.),lod).g;
  float hy=tap(tex_relief,tc+vec2(0.,px.y),lod).g-tap(tex_relief,tc-vec2(0.,px.y),lod).g;
  float rl=p_relief/(1.+lod*.8);
  vec3 nY=normalize(vec3(-hx*rl*2.2,-hy*rl*2.2,1.));
  vec3 nM=normalize(vec3(-g.x*p_waveLight*1.5,-g.y*p_waveLight*1.5,1.));
  vec3 n=normalize(vec3(nM.xy+nY.xy,nM.z*nY.z));
  vec3 L=normalize(vec3(-.45,-.6,.66));
  float diff=clamp((dot(n,L)+.5)/1.5,0.,1.);
  float ao=mix(1.,mix(.18,1.,smoothstep(0.,.8,hc)),clamp(p_relief,0.,1.));
  float rim=pow(1.-clamp(n.z,0.,1.),1.6);
  float graze=pow(clamp(1.-abs(dot(nM,L)),0.,1.),4.);
  vec3 col=alb*(.10+1.15*diff*diff*p_light)*ao;
  col+=(alb*.7+vec3(.09,.08,.07))*p_sheen*(.55*rim+.25*graze)*ao;
  float pool=1.-smoothstep(0.,1.3,length((vUv-vec2(.28,.12))*vec2(1.6,1.)));
  col*=mix(.6,1.35,mix(.5,pool,clamp(p_light,0.,1.)));
  float cd=1.-smoothstep(0.,.9,length((vUv-.5)*vec2(1.,.56)*2.));col*=1.-.55*p_centerDim*cd;
  float vg=smoothstep(.45,1.08,length((vUv-.5)*vec2(1.78,1.)));col*=1.-.88*clamp(p_vignette,0.,1.2)*vg;
  col=col/(1.+col*.25)*1.12;
  gl_FragColor=vec4(sqrt(max(col,0.)),1.);
}
