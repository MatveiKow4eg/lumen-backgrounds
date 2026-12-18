// Animated treatment of the user-supplied reference; pixel layout retained.
float rrHash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
vec3 rrHSV(vec3 c){
 vec4 K=vec4(0.,-1./3.,2./3.,-1.);
 vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));
 vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));
 float d=q.x-min(q.w,q.y);
 return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-8)),d/(q.x+1e-8),q.x);
}
vec3 rrRGB(vec3 c){
 vec3 p=abs(fract(c.xxx+vec3(0.,2./3.,1./3.))*6.-3.);
 return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);
}
// A true material recolor instead of an RGB overlay. Neutralize old hue, then shade the target.
vec3 rrRecolor(vec3 rgb,vec3 source,vec3 target){
 float changed=smoothstep(.001,.12,length(target-source));
 float luminance=max(rgb.r,max(rgb.g,rgb.b));
 float ref=max(source.r,max(source.g,source.b));
 float shade=clamp(luminance/max(.16,ref),0.,1.7);
 vec3 colored=target*pow(min(shade,1.),.78);
 colored=mix(colored,vec3(1.),smoothstep(1.,1.7,shade)*.65*max(target.r,max(target.g,target.b)));
 return mix(rgb,colored,changed);
}
vec2 rrMotion(vec2 q,vec2 center,float r,float a,float s){
 vec2 p=(q-center)*vec2(635.,357.);
 float f=1.-smoothstep(r*.83,r*1.22,length(p));
 return vec2(sin(a+s)*1.5,cos(a*2.+s)*1.15)/vec2(635.,357.)*f*p_motion;
}
float rrStar(vec2 q,vec2 c,float r,float phase,float a){
 vec2 p=(q-c)*vec2(635.,357.);float d=length(p);
 return exp(-d*d/(r*r))*(p_stars-1.+.21*p_sparkle*sin(a*3.+phase));
}
void main(){
 vec2 uv=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y);
 float a=TAU*fract(T/LOOP);
 vec2 shift=rrMotion(uv,vec2(0.116627,0.230606),19.36902,a,1.0000)+rrMotion(uv,vec2(0.166268,0.144527),14.43182,a,2.1000)+rrMotion(uv,vec2(0.612440,0.164718),14.05203,a,3.2000)+rrMotion(uv,vec2(0.826555,0.228480),13.29246,a,4.3000);
 vec3 src=texture2D(tex_art,clamp(uv+shift,0.,1.)).rgb;
 vec3 ma=texture2D(tex_maska,clamp(uv+shift,0.,1.)).rgb;
 vec3 mb=texture2D(tex_maskb,clamp(uv+shift,0.,1.)).rgb;
 float sum=dot(ma+mb,vec3(1.));
 float bg=max(0.,1.-sum);
 float denom=max(1.,sum);
 vec3 col=(rrRecolor(src,vec3(32.,21.,35.)/255.,c_backdrop)*bg
 +rrRecolor(src,vec3(36.,21.,92.)/255.,c_centerball)*ma.r
 +rrRecolor(src,vec3(36.,24.,200.)/255.,c_sapphire)*ma.g
 +rrRecolor(src,vec3(232.,29.,119.)/255.,c_ruby)*ma.b
 +rrRecolor(src,vec3(242.,118.,24.)/255.,c_amber)*mb.r
 +rrRecolor(src,vec3(42.,28.,57.)/255.,c_darkball)*mb.g
 +rrRecolor(src,vec3(255.,211.,118.)/255.,c_gild)*mb.b)/denom;
 float b=ma.r+ma.g,m=ma.b,o=mb.r;
 float shine=rrStar(uv,vec2(0.076555,0.168969),6.83612,0.0000,a)+rrStar(uv,vec2(0.309809,0.047821),11.77333,0.6500,a)+rrStar(uv,vec2(0.488636,0.097768),15.95096,1.3000,a)+rrStar(uv,vec2(0.646531,0.049947),14.05203,1.9500,a)+rrStar(uv,vec2(0.522727,0.144527),4.55742,2.6000,a)+rrStar(uv,vec2(0.855263,0.072264),7.21591,3.2500,a)+rrStar(uv,vec2(0.949163,0.263549),7.21591,3.9000,a)+rrStar(uv,vec2(0.921053,0.741764),6.45634,4.5500,a)+rrStar(uv,vec2(0.034689,0.907545),17.09031,5.2000,a)+rrStar(uv,vec2(0.740431,0.912859),8.35526,5.8500,a);
 col*=1.+shine;
 // Moving highlights on the illuminated spheres, not a global zoom.
 float lightwave=sin(a+uv.x*9.+uv.y*5.)*.17*p_lightshift;
 col*=1.+lightwave*(b+m+o)*.65;
 float frame=floor(fract(T/LOOP)*720.+.00001);
 float noise=rrHash(floor(gl_FragCoord.xy)+vec2(frame*9.31,frame*2.7))-.5;
 float coarse=rrHash(floor(gl_FragCoord.xy/2.)+frame)-.5;
 col=col*(1.+p_grain*(noise*.20+coarse*.1))+noise*.018*p_grain;
 col*=1.+(rrHash(vec2(frame,19.))-.5)*.045*p_flicker;
 col*=1.-p_darkness*.69;
 col*=1.-p_vignette*.75*smoothstep(.24,.89,length((uv-.5)*vec2(1.15,1.)));
 vec2 q=uv*vec2(140.,79.);vec2 cell=floor(q);float hash=rrHash(cell);
 float mote=(1.-smoothstep(.025,.12,length(fract(q)-vec2(.5+sin(a+hash*6.28)*.24,.5+cos(a+hash*6.28)*.24))))*step(.986,hash);
 col+=c_gild*mote*(.4+.3*sin(a*2.+hash*40.))*p_dust*.19;
 gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
