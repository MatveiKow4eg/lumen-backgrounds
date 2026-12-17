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
 vec2 p=xy(),uv=p/vec2(1920.,1080.); float t=T/LOOP*TAU;
 vec3 c=texture2D(tex_plate,uv).rgb;
 float a=1.+.055*sin(7.*t)+.026*sin(19.*t)+.012*sin(34.*t);
 float y=(427.-p.y)/(264.*a*p_flame);
 float yy=sat(y);
 float wind=p_wind*(18.*sin(4.*t)+9.*cos(7.*t+.9)+4.*sin(13.*t));
 float cx=337.+12.*yy+wind*yy*yy;
 float width=51.*pow(max(.0001,sin(3.14159265*yy)),.56)*(.18+1.6*pow(1.-yy,1.55));
 float z=abs(p.x-cx)/max(.6,width);
 float mask=smoothstep(-.012,.045,y)*(1.-smoothstep(.95,1.015,y));
 float core=exp(-4.4*z*z)*smoothstep(.11,.38,y);
 float outer=exp(-1.6*z*z)*mask;
 vec3 flame=c_glow*(outer*.88+core*.52)+vec3(1.,.96,.77)*core*mask;
 c+=flame+vec3(.12,.25,.88)*g2(p-vec2(337.,418.),vec2(36.,23.))*.29;
 c+=c_glow*(.23*g2(p-vec2(337.,427.-120.*p_flame),vec2(182.,245.))+.09*g2(p-vec2(337.,520.),vec2(293.,168.)))*a;
 for(int i=0;i<17;i++){
   float n=float(i); vec2 q=vec2(1582.+hash2(vec2(n,22.))*400.,hash2(vec2(n,51.))*1015.);
   q+=vec2(16.*sin(t+n),13.*cos(2.*t+n));
   float r=22.+58.*hash2(vec2(n,31.));
   float b=(.5+.5*cos(t*(1.+mod(n,3.))+n*1.63))*p_lights;
   c+=c_glow*(.055*g2(p-q,vec2(r*1.4))+.09*(1.-smoothstep(.75,1.06,length(p-q)/r)))*b;
 }
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}

