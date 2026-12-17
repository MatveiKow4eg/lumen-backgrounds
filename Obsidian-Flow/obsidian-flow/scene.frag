// Abstract liquid-metal painting, moving reflected light and particles.
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float h(vec2 p){return fract(sin(dot(mod(p,1024.),vec2(127.1,311.7)))*43758.5453);}
vec3 art(vec2 p){return texture2D(tex_art,1.-abs(mod(p,2.)-1.)).rgb;}
float dust(vec2 uv,vec2 grid,float a,float seed){
 vec2 p=uv*grid+vec2(.5*sin(a+seed),T/LOOP*grid.y);
 vec2 id=mod(floor(p),grid);
 float v=h(id+seed),v2=h(id+seed+27.1);
 vec2 d=(fract(p)-vec2(.25+.50*v,.25+.50*v2))*vec2(1920.,1080.)/grid;
 float r=1.+1.8*v2;
 return exp(-dot(d,d)/(r*r))*(.4+.6*abs(sin(a+v*TAU)))*step(.70,v);
}
void main(){
 vec2 uv=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R;
 float a=TAU*T/LOOP;
 // The liquid folds move continuously, with no duplicate/ghosted stills.
 // Keep the dark text area and frame edges relatively stable.
 float edge=smoothstep(0.,.07,uv.x)*(1.-smoothstep(.93,1.,uv.x))*smoothstep(0.,.06,uv.y)*(1.-smoothstep(.94,1.,uv.y));
 float ribbon=smoothstep(.36,.88,uv.x+uv.y*.70);
 vec2 shift=vec2(.035*sin(a+uv.y*5.)+.012*sin(a*2.+uv.x*8.),.020*sin(a+uv.x*5.)+.008*cos(a*2.+uv.y*7.))*p_drift*edge*ribbon;
 vec3 src=art(uv+shift);
 float Y=lum(src);
 float nearby=0.;
 nearby+=lum(art(uv+shift+vec2(.003,0.)));
 nearby+=lum(art(uv+shift-vec2(.003,0.)));
 nearby+=lum(art(uv+shift+vec2(0.,.005)));
 nearby+=lum(art(uv+shift-vec2(0.,.005)));
 nearby*=.25;
 float fine=smoothstep(.015,.16,Y-nearby);
 float veins=max(smoothstep(.27,.75,Y),fine*.85);
 // At the original swatches the painting is unmodified. At new swatches
 // luminance selects the new pigment ramp rather than overlaying colours.
 float wShadow=1.-smoothstep(.045,.19,Y);
 float wSilver=smoothstep(.30,.70,Y);
 float wPigment=1.-wShadow-wSilver;
 float cShadow=smoothstep(.001,.025,distance(c_shadow,vec3(10.,17.,25.)/255.));
 float cPigment=smoothstep(.001,.025,distance(c_pigment,vec3(39.,71.,91.)/255.));
 float cSilver=smoothstep(.001,.025,distance(c_silver,vec3(197.,213.,219.)/255.));
 vec3 sd=c_shadow*clamp(Y/.13,0.,1.4);
 vec3 pd=mix(c_pigment*clamp(Y/.30,0.,1.),mix(c_pigment,vec3(1.),clamp((Y-.30)/.70,0.,1.)),step(.30,Y));
 vec3 md=c_silver*clamp(Y/.72,0.,1.35);
 vec3 col=src*(1.-wShadow*cShadow-wPigment*cPigment-wSilver*cSilver)+sd*wShadow*cShadow+pd*wPigment*cPigment+md*wSilver*cSilver;
 float axis=uv.x*.82+uv.y*.39;
 float center=.57+.55*sin(a);
 float sheen=exp(-pow((axis-center)/.17,2.));
 float streak=exp(-pow((axis-center+.09)/.035,2.));
 float pulse=1.+p_pulse*(.35*sin(a*2.)+.15*sin(a*5.));
 col+=c_reflection*veins*p_glow*pulse*.10;
 col+=c_reflection*veins*(sheen*.36+streak*.14)*p_sweep;
 float d=dust(uv,vec2(25.,17.),a,1.)+dust(uv,vec2(19.,12.),a,8.)*.50;
 col+=c_reflection*d*p_particles*(.025+sheen*.20);
 col=(col-.5)*p_contrast+.5;
 gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
