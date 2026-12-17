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

vec4 rider(vec2 uv,float idx,float frame){
 float f=mod(frame,16.);
 vec2 ij=vec2(mod(f,4.),floor(f/4.)+4.*idx);
 vec2 p=(ij*240.+clamp(uv*240.,vec2(1.),vec2(239.)))/vec2(960.,2880.);
 return texture2D(tex_riders,p);
}
void main(){
 vec2 p=xy(); float t=T/LOOP*TAU;
 vec3 c=texture2D(tex_plate,p/vec2(1920.,1080.)).rgb;
 c+=star(p-vec2(1507.,245.),1.,c_glow)*p_star*(.75+.16*sin(3.*t));
 for(int i=0;i<3;i++){
  float n=float(i),x=440.+(n-1.)*255.*p_size*p_spacing+5.*sin(2.*t+n);
  float y=858.+.000093*(x-472.)*(x-472.)-23.*sin((x+44.)*.0042);
  float scl=p_size*(.97+n*.063); vec2 q=(p-vec2(x,y))/scl+vec2(114.,215.);
  if(q.x>0.&&q.y>0.&&q.x<240.&&q.y<240.){
    float f=fract(t/TAU*9.+n*.32)*16.;
    vec4 a=rider(q/240.,n,floor(f)),b=rider(q/240.,n,floor(f)+1.);
    vec4 k=mix(a,b,fract(f));

    c=mix(c,tint(k.rgb,vec3(.898,.718,.345),c_glow,.85),k.a);
  }
 }
 c+=c_glow*g2(p-vec2(960.+850.*sin(t),1000.),vec2(315.,92.))*.08;
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}

