// Christmas Stories — live photographic atmosphere. Original still artwork.
// Source masks: red = foliage/curtain, green = clear window glass, blue = sky.
// All time functions turn a whole number of cycles over LOOP.
const vec2 CS_SIZE=vec2(1920.,1080.);
float cs_wave(float k,float ph){return sin(TAU*k*T/LOOP+ph);}
float cs_hash(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453);}
float cs_soft(vec2 p, vec2 c, vec2 radius){vec2 d=(p-c)/radius;return exp(-2.2*dot(d,d));}
float cs_warm(vec3 c){return smoothstep(.035,.22,c.r-c.b)*smoothstep(.15,.55,max(c.r,max(c.g,c.b)));}
// Seamless, tiled multi-depth snow: falling in a slanted field, periodic rows.
float cs_snow(vec2 p,float cell,float rows,float salt,float radius,float density){
  float t=T/LOOP;
  vec2 q=vec2((p.x-.13*p.y+9.*cs_wave(2.,salt)+4.*cs_wave(3.,p.y*.006+salt))/cell,
       p.y/cell-rows*t);
  vec2 id=floor(q);
  vec2 key=vec2(id.x,mod(id.y,rows))+vec2(salt*17.,salt*31.);
  float a=cs_hash(key),b=cs_hash(key+vec2(7.21,3.8)),h=cs_hash(key+vec2(19.3,1.9));
  if(h>density) return 0.;
  vec2 center=vec2(.17+.66*a,.18+.64*b);
  vec2 d=(fract(q)-center)*cell;
  d.x*=.93;d.y*=.82;
  float r=radius*(.66+.8*h);
  float core=exp(-dot(d,d)/max(r*r,.18));
  return core*(.52+.48*a);
}
float cs_snowfall(vec2 p){
  return .44*cs_snow(p,64.,14.,1.3,1.6,.47)
       + .58*cs_snow(p,102.,12.,4.6,2.6,.66)
       + .48*cs_snow(p,188.,10.,7.1,4.2,.78);
}
// Minute twinkling stars stay in fixed sky locations between frames.
float cs_stars(vec2 p){
  vec2 q=p/63., id=floor(q);float h=cs_hash(id+2.6),a=cs_hash(id+7.7),b=cs_hash(id+3.1);
  if(h<.40)return 0.;
  vec2 center=vec2(.16+.68*a,.16+.68*b);
  vec2 d=(fract(q)-center)*63.;
  float size=.55+pow(h,6.)*1.05;
  float k=1.+floor(b*4.);
  float tw=.38+.62*(.5+.5*cs_wave(k,a*TAU));
  return exp(-dot(d,d)/(size*size))*tw;
}
float cs_smoke(vec2 p,vec2 foot,float height,float spread,float seed){
  float up=(foot.y-p.y)/height;
  if(up<0.||up>1.)return 0.;
  float x=foot.x+up*height*.39
       + up*(6.+10.*up)*cs_wave(2.,up*6.+seed)
       + up*7.*cs_wave(3.,up*11.+seed);
  float width=spread*(.55+1.6*up);
  float billow=.70+.30*cs_wave(3.,up*13.+seed)*cs_wave(2.,up*7.+seed*2.);
  return exp(-pow((p.x-x)/max(1.,width),2.))*sin(up*3.14159265)*billow*(1.-up*.58);
}
float cs_pulse(float phase){
 return .55*cs_wave(3.,phase)+.30*cs_wave(7.,phase*1.4)+.15*cs_wave(11.,phase+1.6);
}
vec3 cs_lamp(vec3 color,vec2 p,vec2 c,vec2 size,float gain,float phase){
 float f=cs_pulse(phase)*gain;
 float local=cs_soft(p,c,size), bounce=cs_soft(p,c+vec2(0.,size.y*.4),size*2.9);
 return color*(1.+f*(.058*local+.021*bounce)*cs_warm(color))+
       c_glow*f*(.014*local+.005*bounce);
}
vec3 cs_star(vec3 color,vec2 p,vec2 center,float amount){
 vec2 d=p-center;
 float pulse=.60*cs_wave(2.,.8)+.4*cs_wave(5.,2.1);
 float halo=cs_soft(p,center,vec2(84.,84.));
 float core=cs_soft(p,center,vec2(14.,14.));
 float cross=exp(-abs(d.x)/18.-abs(d.y)*1.3)+exp(-abs(d.y)/18.-abs(d.x)*1.3);
 return color+c_glow*amount*(.037*halo+.028*core+.022*cross)*(1.+pulse*.58);
}

// Cutout animation: the real source photograph is always sampled at the unchanged UV.
// Only separately extracted RGBA foreground layers rotate around their actual branch roots.
vec4 cs_patch(sampler2D image, vec2 p, vec2 origin, vec2 size) {
    vec2 uv=(p-origin)/size;
    if(uv.x<0. || uv.y<0. || uv.x>1. || uv.y>1.) return vec4(0.);
    return texture2D(image,uv);
}
vec4 cs_branch(sampler2D image,vec2 p,vec2 origin,vec2 size,vec2 pivot,float angle) {
    float a=sin(angle),b=cos(angle);
    // Inverse rigid rotation of the isolated layer, NOT deformation of the background.
    vec2 d=p-pivot;
    vec2 q=vec2(b*d.x+a*d.y,-a*d.x+b*d.y)+pivot;
    return cs_patch(image,q,origin,size);
}
// Smoke is made of independent expanding, buoyant puffs with continuous age.
// The cap is the fixed emitter; puffs advect upwards and disperse as they age.
float cs_vnoise(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(cs_hash(i),cs_hash(i+vec2(1.,0.)),f.x),mix(cs_hash(i+vec2(0.,1.)),cs_hash(i+vec2(1.,1.)),f.x),f.y);
}
float cs_smoke_puffs(vec2 p,vec2 foot,float height,float drift,float radius,float seed) {
    vec2 v=p-foot;
    if(v.y>3. || v.y < -height-50. || v.x < -radius*4. || v.x>drift+radius*5.) return 0.;
    float phase=T/LOOP;
    float density=0.;
    for(int n=0;n<11;n++){
        float i=float(n);
        float h=cs_hash(vec2(i+seed*3.1,seed+4.4));
        float a=fract(phase*2.+i/11.+seed*.157);
        float rise=a*height;
        float spread=mix(radius*.26,radius*1.65,a);
        float wav=sin(TAU*(a*1.7+h)+seed)*a*radius*.54;
        vec2 center=foot+vec2(drift*pow(a,1.25)+wav,-rise);
        vec2 d=(p-center)/vec2(spread*(.85+.28*h),spread*(1.12+.32*h));
        float swirl=1.+.16*sin(d.x*3.4+d.y*2.7+h*TAU+a*11.)
                         +.09*sin(d.x*5.7-d.y*4.4+a*17.+h*8.);
        float fade=smoothstep(0.,.065,a)*(1.-smoothstep(.48,1.,a));
        float detail=cs_vnoise(d*2.35+vec2(h*14.,a*5.5))*.66+cs_vnoise(d*5.2+vec2(h*27.,a*8.6))*.34;
        float puff=exp(-dot(d,d)*max(.68,swirl))*fade*(.080+.070*h)*(.36+.94*detail);
        density += puff;
    }
    return min(density,.48)*(1.-smoothstep(-2.,3.,v.y));
}
vec3 cs_smoke_over(vec3 col,vec2 p,vec2 foot,float height,float drift,float radius,float seed,float amount){
    float dens=cs_smoke_puffs(p,foot,height,drift,radius,seed)*amount;
    return mix(col,vec3(.62,.67,.73),clamp(dens,0.,.6));
}

void main(){
 vec2 uv=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R;
 vec2 p=uv*CS_SIZE;
 vec3 mask=texture2D(tex_fx,uv).rgb;
 vec3 col=texture2D(tex_photo,uv).rgb;
 float activeAir=smoothstep(0.,.12,p_air);
 vec4 skyPlate=cs_patch(tex_clean,p,vec2(347.,0.),vec2(1573.,735.));
 col=mix(col,skyPlate.rgb,skyPlate.a*activeAir);
 float turn0=p_air*0.0180*(.70*cs_wave(3.,0.800)+.30*cs_wave(5.,2.400));
 vec4 leaf0=cs_branch(tex_branch0,p,vec2(346.,0.),vec2(479.,392.),vec2(375.502,66.567),turn0);
 col=mix(col,leaf0.rgb,leaf0.a*activeAir);
 float turn1=p_air*0.0290*(.70*cs_wave(3.,2.650)+.30*cs_wave(5.,4.250));
 vec4 leaf1=cs_branch(tex_branch1,p,vec2(804.,0.),vec2(240.,114.),vec2(901.435,0.000),turn1);
 col=mix(col,leaf1.rgb,leaf1.a*activeAir);
 float turn2=p_air*0.0180*(.70*cs_wave(3.,4.200)+.30*cs_wave(5.,5.800));
 vec4 leaf2=cs_branch(tex_branch2,p,vec2(1510.,0.),vec2(410.,430.),vec2(1882.105,87.226),turn2);
 col=mix(col,leaf2.rgb,leaf2.a*activeAir);
 col=cs_smoke_over(col,p,vec2(893.397,690.925),120.510,67.751,16.077,2.000,p_air);
 col=cs_smoke_over(col,p,vec2(992.153,731.095),87.226,39.043,11.483,5.000,p_air);
  col+=vec3(.76,.87,1.)*cs_stars(p)*mask.b*.20*p_light;
  float flake=cs_snowfall(p)*p_atmo; col=mix(col,vec3(.83,.90,1.),clamp(flake,0.,.70));
  col=cs_lamp(col,p,vec2(199.81,475.15),vec2(125.17,137.73),p_light,0.40);
  col=cs_lamp(col,p,vec2(336.46,728.80),vec2(82.68,91.82),p_light,1.61);
  col=cs_lamp(col,p,vec2(481.15,801.11),vec2(86.12,89.52),p_light,2.82);
  col=cs_lamp(col,p,vec2(1093.21,834.39),vec2(94.16,114.77),p_light,4.03);
  col=cs_lamp(col,p,vec2(1329.76,667.97),vec2(103.35,103.29),p_light,5.24);
  col=cs_lamp(col,p,vec2(1770.72,597.96),vec2(114.83,114.77),p_light,6.45);

  // The bright star disappears into a falling trail and returns gently at the loop boundary.
  float cycle=T/LOOP;
  vec2 origin=vec2(1212.63,165.27);
  float gone=smoothstep(.13,.21,cycle)*(1.-smoothstep(.78,.97,cycle))*min(1.,p_light);
  float erase=(1.-smoothstep(20.,78.,length(p-origin)))*gone;
  vec3 clean=texture2D(tex_photo,clamp((p+vec2(-110.,-22.))/CS_SIZE,vec2(.001),vec2(.999))).rgb;
  col=mix(col,clean,erase);
  float prog=smoothstep(.15,.55,cycle);
  vec2 motion=vec2(280.,330.), head=origin+motion*prog, axis=normalize(motion);
  vec2 dd=p-head;
  float behind=-dot(dd,axis), side=abs(dot(dd,vec2(-axis.y,axis.x)));
  float vis=smoothstep(.13,.18,cycle)*(1.-smoothstep(.47,.59,cycle));
  float tail=exp(-side*side/5.5)*smoothstep(0.,14.,behind)*(1.-smoothstep(50.,180.,behind));
  float core=exp(-dot(dd,dd)/22.), halo=exp(-dot(dd,dd)/630.);
  col+=(c_glow*(.65*tail+.32*halo)+vec3(1.,.98,.91)*core)*vis*p_light;
  col=cs_star(col,p,origin,p_light*(1.-gone)*.8);
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
