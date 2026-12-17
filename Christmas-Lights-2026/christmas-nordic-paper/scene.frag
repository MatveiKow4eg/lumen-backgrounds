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

float shape(vec2 p,float r,float phi,out float ang,out float depth){
 float yaw=.90+.08*p_swing*cos(phi),roll=.096*p_swing*sin(phi);
 p=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*p;
 p.x/=yaw;p.y+=.10*p.x;
 float a=atan(p.x,-p.y)+TAU;
 float interval=TAU/9.;
 float f=fract(a/interval);
 float a1=(f<.5?0.:.5)*interval;
 float a2=a1+interval*.5;
 float len1=f<.5?r:r*.385; float len2=f<.5?r*.385:r;
 float theta=f*interval;
 float radius=len1*len2*sin(interval*.5)/(len2*sin(a2-theta)+len1*sin(theta-a1));
 ang=f; depth=length(p)/max(1.,radius);
 return radius-length(p);
}
vec3 paperStar(vec3 base,vec2 p,vec2 center,float size,float phi){
 float f0,d0;
 float s=shape(p-center+size*vec2(.30,-.34),size,phi,f0,d0);
 base=mix(base,base*.56,smoothstep(-31.,31.,s)*p_light*.53);
 float f,d;
 float z=shape(p-center,size,phi,f,d);
 float m=smoothstep(-1.,1.,z);
 float pleat=cos(f*TAU*12.);
 float face=(f<.5?.96:.56)+.055*pleat;
 float fold=cos(f*TAU*8.+.4)*.045;
 vec3 milk=mix(vec3(.54,.42,.27),vec3(1.,.953,.82),sat(face+fold));
 milk=mix(milk,vec3(1.,.97,.86),.79*exp(-d*d*6.)*p_light);
 float rim=smoothstep(0.,2.,z);
 milk=mix(vec3(.84,.72,.54),milk,rim);
 if(p.y<center.y-size*.89&&abs(p.x-center.x)<1.15)base=mix(base,vec3(.95,.91,.77),.61);
 return mix(base,milk,m);
}
void main(){
 vec2 p=xy();float t=T/LOOP*TAU;
 vec3 c=c_glow*(.83+.14*p.x/1920.);

 vec2 r=mat2(.8,-.6,.6,.8)*p+vec2(46.*sin(t),20.*cos(t));
 float bars=exp(-pow((mod(r.y+90.,407.)-203.)/38.,2.));
 bars+=.72*exp(-pow((mod(r.x+96.,934.)-467.)/69.,2.));
 c*=1.-.26*p_light*bars;
 c+=vec3(1.,.90,.69)*.13*p_light*g2(p-vec2(990.,440.),vec2(880.,645.));
 c=paperStar(c,p,vec2(200.+26.*p_swing*sin(t+2.),325.),194.*p_size,t+2.);
 c=paperStar(c,p,vec2(430.+13.*p_swing*sin(2.*t+1.),180.),83.*p_size,2.*t+1.);
 c=paperStar(c,p,vec2(1740.+54.*p_swing*sin(t),504.+13.*p_swing*cos(t)),525.*p_size,t);
 c+=vec3((hash2(floor(p))-.5)*.045);
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}

