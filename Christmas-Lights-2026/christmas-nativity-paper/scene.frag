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
 vec2 p=xy();float t=T/LOOP*TAU;
 vec2 q=(p-vec2(960.,540.))/(1.024+.012*p_motion*sin(t))+vec2(960.,540.)+p_motion*vec2(12.*sin(t),6.*cos(t));
 vec3 c=texture2D(tex_plate,clamp(q/vec2(1920.,1080.),.001,.999)).rgb;
 float pulse=.80+.13*sin(3.*t)+.06*cos(5.*t);
 c+=star(q-vec2(1560.,226.),p_star,c_glow)*pulse;
 c+=c_glow*g2(q-vec2(1560.,905.),vec2(365.,241.))*p_light*.16*pulse;
 c*=1.-(1.-min(p_light,1.))*g2(q-vec2(1560.,903.),vec2(266.,235.))*.62;
 vec2 cell=floor(q/76.),h=vec2(hash2(cell+4.),hash2(cell+11.));
 vec2 d=fract(q/76.)-h*.82-.09;
 float spot=exp(-dot(d,d)*2420.)*pow(max(0.,sin(t*2.+hash2(cell)*TAU)),2.);
 c+=vec3(.65,.78,1.)*spot*.34*(1.-smoothstep(600.,920.,q.y));
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}

