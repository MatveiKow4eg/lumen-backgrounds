vec2 xy(){return vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R*vec2(1920.,1080.);}
float sat(float x){return clamp(x,0.,1.);}
float hash2(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
float bell(vec2 q){return exp(-dot(q,q));}
float g2(vec2 q,vec2 sz){return bell(q/sz);}
vec3 tint(vec3 col,vec3 source,vec3 target,float amt){return col*mix(vec3(1.),(target+.12)/(source+.12),amt);}
vec3 star(vec2 q,float size,vec3 hue){
 q/=size;
 float d=length(q);
 float h=exp(-abs(q.y)*.105)*exp(-abs(q.x)*.012);
 float v=exp(-abs(q.x)*.16)*exp(-abs(q.y)*.008);
 float diamond=1.-smoothstep(.88,1.02,abs(q.x)/108.+abs(q.y)/7.);
 diamond+=1.-smoothstep(.88,1.02,abs(q.y)/162.+abs(q.x)/7.);
 vec2 r=vec2(q.x+q.y,q.y-q.x)*.7071;
 diamond+=.36*(1.-smoothstep(.8,1.,abs(r.x)/76.+abs(r.y)/4.));
 diamond+=.36*(1.-smoothstep(.8,1.,abs(r.y)/76.+abs(r.x)/4.));
 return hue*(.19*g2(q,vec2(142.,170.))+.38*g2(q,vec2(37.))+.42*(h+v)+diamond*.55)+vec3(1.,.96,.81)*g2(q,vec2(12.))*.95;
}

void main(){
 vec2 p=xy(); float t=T/LOOP*TAU;
 vec3 c=texture2D(tex_plate,p/vec2(1920.,1080.)).rgb*.90;
 vec2 origin=vec2(1450.+p_travel*260.*sin(t),-310.);
 vec2 q=p-origin;
 float a=atan(q.x,q.y)+.41+.12*p_travel*cos(t);
 float cone=exp(-a*a*8.); float fall=exp(-p.y/770.);
 float streak=.0;
 for(int i=0;i<15;i++){
  float n=float(i),center=(hash2(vec2(n,4.))-.5)*1.6+.06*sin(t+n);
  float w=.012+.032*hash2(vec2(n,7.));
  streak+=exp(-pow((a-center)/w,2.))*(.48+.38*sin(t*(1.+mod(n,3.))+n));
 }
 c+=c_glow*p_rays*fall*cone*(.068*streak+.10);
 c+=c_glow*(.20*g2(p-vec2(1612.,168.),vec2(252.,240.))+.10*g2(p-vec2(1100.,62.),vec2(520.,188.)))*p_rays;
 vec2 cell=floor((p+vec2(0.,35.*sin(t)))/34.);
 vec2 r=vec2(hash2(cell),hash2(cell+23.))*.68+.16;
 vec2 f=fract((p+vec2(0.,35.*sin(t)))/34.)-r;
 float mote=exp(-dot(f,f)*765.)*pow(max(0.,sin(t*3.+hash2(cell+28.)*TAU)),3.);
 c+=c_glow*mote*cone*p_dust*.84;
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}

