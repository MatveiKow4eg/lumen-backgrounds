// Original screenprint texture, independently recoloured inks, cyclic light and movement.
float eiHash(vec2 p){return fract(sin(dot(mod(p,4096.),vec2(127.1,311.7)))*43758.5453);}
void main(){
 vec2 uv=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R;
 float a=TAU*T/LOOP;
 // Integer-period motion; preserve the detailed printed contours.
 float breathe=.5+.5*sin(a);
 vec2 center=vec2(.5,.5);
 vec2 q=(uv-center)*(1.-p_motion*(.022+.018*breathe))+center;
 q+=p_motion*vec2(.009*sin(a),.007*sin(a+1.57));
 vec3 src=texture2D(tex_art,clamp(q,0.,1.)).rgb;
 float l=dot(src,vec3(.2126,.7152,.0722));
 float warm=smoothstep(.055,.25,src.r-src.b)*smoothstep(.12,.48,src.r);
 float ratio=src.g/max(.025,src.r);
 float red=warm*(1.-smoothstep(.37,.69,ratio));
 float gold=max(0.,warm-red);
 // Dark ink controls the shadows and every cool pigment, not merely a hue overlay.
 float tone=clamp(.24+1.92*l,0.,1.18);
 vec3 darkInk=c_dark*tone;
 vec3 redInk=c_accent*clamp(.47+.80*src.r,.0,1.3);
 vec3 lightInk=c_light*clamp(.54+.45*src.r,0.,1.);
 vec3 paperInk=mix(lightInk,min(vec3(1.),c_light*1.68),smoothstep(.64,.88,l));
 vec3 col=darkInk*(1.-warm)+redInk*red+paperInk*gold;
 // Light sweeps through the printed dawn at a whole number of cycles.
 vec2 v=(uv-vec2(0.8800,0.3100))*vec2(1.7778,1.);
 float angle=atan(v.y,v.x+0.00001);
 float sweep=.46+.54*pow(.5+.5*cos(angle*5.+a),3.);
 float halo=exp(-dot(v,v)*5.5)*(.76+.24*sin(a*2.));
 float lightMask=clamp(gold*.75+smoothstep(.05,.4,l)*.24,0.,1.);
 col=mix(col,min(vec3(1.),c_light*1.6),clamp(p_sweep*halo*sweep*lightMask*.45,0.,.85));
 // Frame-accurate looping grain on top of the original physical print grain.
 float phase=floor(mod(T,LOOP)*24.);
 float grain=eiHash(floor(uv*R*.75)+vec2(phase*13.,phase*31.))-.5;
 col+=grain*p_grain*.15*(.35+.65*max(warm,l));
 gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
