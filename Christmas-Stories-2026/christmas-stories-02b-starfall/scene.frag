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
void main(){
 vec2 uv=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R;
 vec2 p=uv*CS_SIZE;
 vec3 mask=texture2D(tex_fx,uv).rgb;
 // Soft, local warping of foliage/curtain edges only — no whole image movement.
 float sway=cs_wave(2.,p.y*.007+p.x*.004)+.42*cs_wave(3.,p.x*.008-p.y*.005+1.7);
 vec2 delta=vec2(sway, .28*cs_wave(2.,p.x*.007+p.y*.005+1.2))*mask.r*p_air*2.9;
  delta.x+=p_air*cs_soft(p,vec2(911.77,633.07),vec2(27.00,56.26))*7.*cs_wave(2.,p.y*.054+0.00);
  delta.x+=p_air*cs_soft(p,vec2(1050.72,690.13),vec2(25.00,42.34))*7.*cs_wave(2.,p.y*.054+2.70);
 vec3 col=texture2D(tex_photo,clamp(uv+delta/CS_SIZE,vec2(.001),vec2(.999))).rgb;
  col+=vec3(.76,.87,1.)*cs_stars(p)*mask.b*.20*p_light;
  float flake=cs_snowfall(p)*p_atmo; col=mix(col,vec3(.83,.90,1.),clamp(flake,0.,.70));
  col=mix(col,vec3(.57,.62,.68), .18*p_air*cs_smoke(p,vec2(895.69,692.07),111.33,10.33,1.00));
  col=mix(col,vec3(.57,.62,.68), .18*p_air*cs_smoke(p,vec2(1034.64,734.54),83.78,8.04,3.70));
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
