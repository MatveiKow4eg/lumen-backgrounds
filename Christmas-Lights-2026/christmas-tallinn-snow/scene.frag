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

float flake(vec2 p,float t,float n){
 float sz=55.-n*7.;
 vec2 f=p/sz+vec2(p_wind*.8*sin(t)+.4*sin(t*2.+n),-t/TAU*(17.+n*9.));
 vec2 cell=floor(f); cell.y=mod(cell.y,17.+n*9.);
 vec2 r=vec2(hash2(cell+n*12.),hash2(cell+n*77.));
 vec2 d=(fract(f)-r*.76-.12)*sz;
 float r0=hash2(cell*2.+n);
 float vis=step(r0,clamp(p_snow*.61,0.,1.));
 float rad=(.7+n*.58)*( .6+.6*r0);
 return vis*exp(-dot(d,d)/(rad*rad))*(.45+.50*r0);
}
void main(){
 vec2 p=xy(); float t=T/LOOP*TAU;
 vec3 c=texture2D(tex_plate,p/vec2(1920.,1080.)).rgb;
 c=mix(c,c*vec3(.54,.65,1.),.24);
 float s=flake(p,t,0.)+flake(p,t,1.)+flake(p,t,2.)+flake(p,t,3.)+flake(p,t,4.);
 c=mix(c,vec3(.92,.97,1.),clamp(s*.87,0.,.95));
 // The bulbs already visible in the tree are picked out independently.
 vec2 q=p-vec2(1862.,139.);
 c+=star(q,.25,c_glow)*p_lights*(.50+.32*sin(3.*t));
 for(int i=0;i<14;i++){
 float j=float(i);float y=210.+j*60.;float x=1870.-j*19.+44.*sin(j*3.);
 float b=.42+.39*cos(3.*t+j*1.8);c+=c_glow*g2(p-vec2(x,y),vec2(21.,24.))*b*p_lights*.40;
 }
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}

