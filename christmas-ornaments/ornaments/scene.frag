// Classic Ornament Argyle — Christmas ornaments in an argyle lattice. VARIANT is set per background.
// p_variant: 1 Badge · 2 Float Up · 3 Scroll · 4 Slow Morph · 5 Side Borders · 6 Rise · 7 Argyle
// One colour (c_ornColor) drives everything: the dark ground and the three ornament tones come from it.
const float SW=1920.,SH=1080.;
float wv(float k,float ph){return sin(TAU*k*T/LOOP+ph);}
vec3 ground(){return c_ornColor*.2+.012;}
float aa(float d){return clamp(.5-d/1.4,0.,1.);}

// ornament lattice: columns of pointed drops, every other column shifted by half a drop
float dropW(float t,float wmax){float c=cos(clamp(t,-1.,1.)*1.5708);return wmax*pow(max(c,0.),.95);}
vec3 lattice(vec2 p,float s,float breathe,float rings){
  float H=s*1.62,Hh=H*.5;
  vec3 orn=c_ornColor,gold=c_goldColor,bg=ground();
  vec3 col=mix(bg,orn,.06);
  float i0=floor(p.x/s);
  for(int k=-1;k<=1;k++){
    float i=i0+float(k);float odd=mod(i,2.);
    float yo=p.y+odd*Hh;float j=floor(yo/H);
    vec2 id=vec2(i,j);vec2 l=vec2(p.x-(i+.5)*s,yo-(j+.5)*H);
    float h=h21(id),h2=h21(id+19.7),h3=h21(id+5.3);
    float t=l.y/Hh;
    float wmax=s*.5*(1.+breathe*.05*wv(1.+floor(h*2.),h2*TAU));
    float d=abs(l.x)-dropW(t,wmax);
    if(d>1.5)continue;
    float tone=fract(h+.14*wv(1.,h3*TAU)*breathe+.05*wv(2.,h*TAU));
    vec3 c=tone<.34?orn*.42:tone<.67?orn*.68:orn*.95;
    c*=.97+.05*clamp(-l.x/wmax,-1.,1.);
    // ring: the same drop, smaller, drawn as a lighter outline
    float rOn=step(.7,h2)*smoothstep(-.2,.6,wv(1.,h*TAU))*rings;
    float ti=l.y/(Hh*.74),di=abs(l.x)-dropW(ti,wmax*.74);
    float ringA=rOn*aa(abs(di)-s*.045)*step(abs(ti),1.);
    c=mix(c,max(c,orn*.9),ringA*.85);
    // four-point star in the heart of the drop, with a tiny gold spark
    vec2 q=abs(l)/(s*.14);float st=sqrt(q.x)+sqrt(q.y);
    c=mix(c,bg*.9,aa((st-1.)*s*.07));
    float spark=exp(-dot(l,l)/(s*s*.0003))*(.6+.4*wv(3.,h*TAU));
    c+=gold*spark*.5*p_shine;
    col=mix(col,c,aa(d));
  }
  // argyle: thin dashed gold diagonals through the hearts of the drops
  float u=p.x/s-2.*p.y/H,v=p.x/s+2.*p.y/H;
  float g=length(vec2(1./s,2./H));
  float du=abs(fract(u)-.5)/g,dv=abs(fract(v)-.5)/g;
  float dashU=step(.45,fract(v*7.)),dashV=step(.45,fract(u*7.));
  float line=max(aa(du-.7)*dashU,aa(dv-.7)*dashV);
  col=mix(col,gold*.8,line*.45);
  return col;
}

// the badge: a dark plaque with bracket-shaped sides
float plaque(vec2 p,vec2 c,vec2 hs,float r,float bump){
  vec2 q=p-c;float ny=abs(q.y)/hs.y;
  float bx=bump*pow(max(0.,1.-abs(q.y)/(hs.y*.38)),2.2);
  vec2 d=abs(q)-vec2(hs.x+bx,hs.y)+r;
  return length(max(d,0.))+min(max(d.x,d.y),0.)-r;
}
vec3 panel(vec3 col,vec2 p,float dd){
  vec3 bg=ground(),orn=c_ornColor;
  col*=1.-.55*clamp(1.-dd/60.,0.,1.)*step(0.,dd);            // shadow around the plaque
  vec3 pc=mix(bg,orn,.07)*(1.+.04*(noise(p*.02)-.5));
  col=mix(col,mix(bg,orn,.16)*.8,aa(dd));                    // rim
  col=mix(col,pc,aa(dd+7.));                                 // face
  col=mix(col,orn*.55,aa(abs(dd+19.)-1.4));                  // inner line
  return col;
}

void main(){
  vec2 p=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y)*vec2(SW,SH);
  float s=200.*p_size;float H=s*1.62;
  vec3 col;float u=T/LOOP;float V=floor(p_variant+.5);
  if(V<1.5){
    col=lattice(p,s,1.,1.);
    col=panel(col,p,plaque(p,vec2(960.,540.),vec2(720.,405.),22.,52.));
  }else if(V<2.5){
    col=lattice(p+vec2(0.,2.*H*u),s,.6,.8);
  }else if(V<3.5){
    col=lattice(p+vec2(4.*s*u,0.),s,.6,.6);
    float dd=(375.-abs(p.y-540.));
    if(dd>0.){vec3 pc=mix(ground(),c_ornColor,.07);col*=1.-.5*clamp(1.-dd/40.,0.,1.);
      col=mix(col,pc,aa(-(dd-8.)));col=mix(col,c_ornColor*.62,aa(abs(dd-22.)-1.6));}
  }else if(V<4.5){
    col=lattice(p,s*1.12,2.2,.5);
  }else if(V<5.5){
    col=lattice(p+vec2(0.,-H*u),s,.8,.8);
    float dd=(780.-abs(p.x-960.));
    if(dd>0.){vec3 pc=mix(ground(),c_ornColor,.07);col*=1.-.5*clamp(1.-dd/40.,0.,1.);
      col=mix(col,pc,aa(-(dd-8.)));col=mix(col,c_ornColor*.62,aa(abs(dd-22.)-1.6));}
  }else if(V<6.5){
    col=lattice(p+vec2(0.,1.62*s*1.7*u),s*1.7,1.4,1.);
  }else{
    col=lattice(p+vec2(2.*s*u,0.),s,1.,1.6);
  }
  // paper grain and a gentle vignette
  col*=1.+(h21(floor(p*.75))-.5)*.07+(noise(p*.012)-.5)*.05;
  col*=1.-.35*smoothstep(.55,1.25,length((p-vec2(960.,540.))/vec2(960.,700.)));
  col*=.75+.25*p_shine+.1;
  gl_FragColor=vec4(col,1.);
}
