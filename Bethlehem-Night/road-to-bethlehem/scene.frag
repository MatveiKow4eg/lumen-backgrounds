// The Road to Bethlehem — moving brush-painted clouds above a still landscape.
vec2 mirrorUV(vec2 v){return 1.-abs(mod(v,2.)-1.);}
// Select a new ink/pigment colour using the source's luminance as a tone map.
 // At the original swatch we retain the unmodified painting.
 vec3 tint(vec3 src,vec3 tone,vec3 reference){
   float y=dot(src,vec3(.2126,.7152,.0722));
   vec3 shade=tone*clamp(y/.42,0.,1.);
   vec3 high=mix(tone,vec3(1.),clamp((y-.42)/.58,0.,1.)*.86);
   vec3 replacement=y<.42?shade:high;
   return mix(src,replacement,smoothstep(.001,.025,distance(tone,reference)));
 }
float luma(vec3 x){return dot(x,vec3(.2126,.7152,.0722));}
float g(vec2 p,vec2 sz){vec2 q=p/sz;return exp(-dot(q,q));}
void main(){
 vec2 uv=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R;
 float a=TAU*T/LOOP;
 vec2 star=vec2(.580,.116);
 // The source painting is never warped. A second sample of the sky moves by
 // one constant horizontal offset; soft alpha compositing preserves the star and terrain.
 vec2 sd=(uv-star)*vec2(1.7778,1.);
 float protect=(1.-smoothstep(.045,.100,abs(uv.x-star.x)))*(1.-smoothstep(.27,.34,uv.y));
 float skyMask=1.-smoothstep(.54,.65,uv.y);
 float edge=smoothstep(.0,.045,uv.x)*(1.-smoothstep(.955,1.,uv.x));
 float weight=skyMask*(1.-protect)*edge;
 float offset=.014*p_clouds*sin(a);
 vec3 original=texture2D(tex_art,uv).rgb;
 vec3 movingSky=texture2D(tex_art,clamp(uv+vec2(offset,0.),0.,1.)).rgb;
 vec3 src=mix(original,movingSky,weight);
 float landMask=texture2D(tex_landmask,uv).r;
 float warm=clamp((src.r-src.b)*2.8+.11,0.,1.);
 float horizonMask=(1.-landMask)*warm;
 float skyColourMask=1.-warm;
 vec3 col=mix(tint(src,c_sky,vec3(49.,85.,112.)/255.)*p_sky_light,tint(src,c_horizon,vec3(244.,206.,152.)/255.)*p_horizon_light,warm);
 col=mix(col,tint(src,c_land,vec3(76.,98.,117.)/255.)*p_land_light,landMask);
 float starMask=g(sd,vec2(.047,.075))*smoothstep(.18,.84,luma(src))*smoothstep(.02,.24,src.r-src.b);
 col=mix(col,tint(src,c_starlight,vec3(255.,229.,173.)/255.),starMask);
 float pulse=1.+p_star_pulse*(.24*sin(a*2.)+.07*sin(a*5.));
 float glow=g(sd,vec2(.045,.065))*.09+g(sd,vec2(.012,.017))*.14;
 col=mix(col,col*pulse,starMask);
 col+=c_starlight*glow*p_star_glow*pulse;
 gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
