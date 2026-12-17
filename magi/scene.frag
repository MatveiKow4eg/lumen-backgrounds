// The Magi — paper layers (textures) + live light, stars and sand. Scene space: 1920x1080, y down.
const float SW=1920.,SH=1080.,M=120.;
float wv(float k,float ph){return sin(TAU*k*T/LOOP+ph);}
vec4 lay(sampler2D s,vec2 p,float d,float cam){return texture2D(s,vec2((p.x+M-cam*d)/(SW+2.*M),p.y/SH));}
vec3 over(vec3 c,vec4 l){return mix(c,l.rgb,l.a);}
float soft(vec2 p,vec2 c,float r){float d=length(p-c)/r;return d>=1.?0.:exp(-4.5*d)*(1.-d*d);}
float ray(vec2 p,vec2 c,float ang,float len,float wid){
  vec2 d=p-c,dir=vec2(cos(ang),sin(ang));float a=dot(d,dir),b=abs(dot(d,vec2(-dir.y,dir.x)));
  if(a<0.||a>len)return 0.;float k=1.-a/len;float w=wid*(.25+.75*k*k);return k*k*exp(-b/max(w*.45,.5));
}
vec3 sky(float y){
  vec3 s=c_skyColor,g=c_glowColor;
  vec3 a=s*.4,b=s*.85,c=mix(s,vec3(.353,.235,.47),.4),d=mix(s,g,.45),e=mix(s,g,.8),f=g*.7;
  if(y<.32)return mix(a,b,y/.32);if(y<.55)return mix(b,c,(y-.32)/.23);if(y<.7)return mix(c,d,(y-.55)/.15);if(y<.8)return mix(d,e,(y-.7)/.1);return mix(e,f,(y-.8)/.2);
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R*vec2(SW,SH);
  float cam=p_parallax*wv(1.,0.)*M*.7;
  vec3 star=c_starColor,lamp=c_lampColor,gl=c_glowColor;
  vec3 col=sky(p.y/SH);
  col+=texture2D(tex_milky,vec2((p.x-cam*.04)/SW,p.y/SH)).rgb*p_milkyWay*.85;
  // twinkling stars: one per 46px cell, a few with four points
  {vec2 q=vec2(p.x-cam*.04,p.y);vec2 cell=floor(q/46.);float h=h21(cell),h2=h21(cell+7.1),h3=h21(cell+3.3);
   vec2 c=(cell+.15+.7*vec2(h,h2))*46.;float s=.5+pow(h3,4.)*3.;float k=1.+floor(h*5.);
   float tw=.55+.45*wv(k,h2*TAU),fade=clamp(1.-(c.y-380.)/320.,0.,1.);vec2 d=q-c;
   float dot1=exp(-dot(d,d)/(s*s*.7));
   float big=step(.965,h3)*(exp(-abs(d.x)*.9)*exp(-abs(d.y)*.07)+exp(-abs(d.y)*.9)*exp(-abs(d.x)*.07))*tw;
   col+=vec3(.92,.93,1.)*(dot1*.75*tw+big*.8)*fade*p_skyStars;}
  col+=gl*.42*p_horizon*soft(p,vec2(560.,880.),1100.)*1.6;
  // shooting star once per loop
  {float m=(T-11.5)/1.2;if(m>0.&&m<1.){vec2 h=vec2(1000.-m*560.,70.+m*170.);float a=p_meteor*sin(m*3.14159);
   col+=vec3(1.,.96,.88)*a*(ray(p,h,atan(-70.,230.),240.,2.6)*.9+soft(p,h,16.));}}
  // star of Bethlehem and the shaft of light over the town
  {float S=p_starSize,L=p_starLight,pulse=1.+.05*wv(2.,0.)+.03*wv(7.,1.);vec2 c=vec2(1500.+cam*.08,205.);
   col+=star*(.22*L*pulse*soft(p,c,520.*S*(.6+.4*L))*1.4+.45*L*pulse*soft(p,c,170.*S));
   if(p_rays>0.){vec2 tc=vec2(1500.+cam*.25,785.);float t=(p.y-c.y)/(tc.y-c.y);
     if(t>0.&&t<1.){float cx=mix(c.x,tc.x,t);float al=t<.6?mix(1.3,.7,t/.6):mix(.7,0.,(t-.6)/.4);
       for(int i=0;i<3;i++){float w=i==0?170.:i==1?80.:26.,a=i==0?.05:i==1?.08:.14;float hw=mix(6.,w*S,t);
         col+=star*a*p_rays*al*smoothstep(hw,hw*.55,abs(p.x-cx));}}
     col+=star*.16*p_rays*soft(p,vec2(tc.x,755.),260.);}
   float b=pulse*S;vec3 hot=mix(star,vec3(1.),.7);
   float r=ray(p,c,1.5708,300.*b,9.*b)+ray(p,c,-1.5708,150.*b,8.*b)+ray(p,c,0.,150.*b,8.*b)+ray(p,c,3.14159,150.*b,8.*b);
   for(int i=0;i<4;i++)r+=.8*ray(p,c,.7854+float(i)*1.5708,72.*b*(1.+.12*wv(3.,float(i))),5.*b);
   for(int i=0;i<6;i++)r+=.35*ray(p,c,TAU*T/LOOP+float(i)*1.0472,40.*b*(1.+.3*wv(5.,float(i)*1.7)),2.*b);
   col+=mix(star,hot,.5)*r*.95+vec3(1.,1.,.96)*soft(p,c,34.*b)*1.1;}
  col=over(col,lay(tex_clouds,p,.15,cam));
  col=over(col,lay(tex_far,p,.25,cam));
  {vec4 l=lay(tex_lights,p,.25,cam);float ph=l.g*TAU;float fl=.75+.25*wv(2.,ph)*wv(3.,ph*1.7);
   col+=lamp*l.r*.9*p_townLight*fl+lamp*.12*p_townLight*soft(p,vec2(1500.+cam*.25,725.),300.);}
  col=over(col,lay(tex_mid,p,.55,cam));
  col+=mix(gl,vec3(.31,.2,.43),.5)*.1*p_horizon*smoothstep(780.,870.,p.y)*smoothstep(960.,870.,p.y);
  col=over(col,lay(tex_near,p,.92,cam));
  col=over(col,lay(tex_caravan,p,.92,cam));
  // swinging lantern on the lead camel
  {float sw=.18*wv(3.,.4)+.06*wv(7.,0.);vec2 c=vec2(1035.7+cam*.92+sin(sw)*30.,760.);float fl=.88+.12*wv(9.,1.)*wv(13.,0.);
   col+=lamp*.38*p_lantern*fl*soft(p,c,200.*p_lantern)*1.5+vec3(1.,.93,.78)*.8*min(1.,p_lantern)*fl*soft(p,c,30.)
       +lamp*min(1.,p_lantern+.15)*step(abs(p.x-c.x),6.)*step(abs(p.y-c.y),8.)*.8;}
  // drifting sand and dust in the light
  if(p_sand>0.){
    for(int i=0;i<18;i++){float fi=float(i);float h=h21(vec2(fi,1.3)),h2=h21(vec2(fi,7.7)),n=1.+floor(h*2.);
      float span=SW+600.,len=80.+h2*240.;float x=mod(h*span+n*span*T/LOOP,span)-300.+cam;float y=870.+h21(vec2(fi,4.))*190.+6.*wv(1.+floor(h2*3.),h*TAU);
      float u=(p.x-x)/len;if(u>0.&&u<1.){float yy=y-6.*sin(u*3.14159*2.)*.5;col+=vec3(1.,.81,.67)*(.06+h2*.12)*p_sand*sin(u*3.14159)*exp(-pow(p.y-yy,2.)/2.2);}}
    for(int i=0;i<40;i++){float fi=float(i);vec2 b=vec2(h21(vec2(fi,2.))*SW,300.+h21(vec2(fi,5.))*700.);float k=1.+floor(h21(vec2(fi,9.))*2.);
      vec2 c=b+vec2((20.+h21(vec2(fi,3.))*60.)*wv(k,fi),(10.+h21(vec2(fi,6.))*30.)*wv(k,fi*1.3))+vec2(cam*.6,0.);
      float a=p_sand*.35*(.4+.6*wv(2.+floor(h21(vec2(fi,8.))*4.),fi))*clamp((c.y-420.)/300.,0.,1.);
      col+=vec3(1.,.86,.7)*max(a,0.)*exp(-dot(p-c,p-c)/3.);}
  }
  col=over(col,lay(tex_lip,p,1.1,cam));
  col*=1.-.5*p_centerDim*(1.-smoothstep(0.,.42*SW,length(p-vec2(.47*SW,.4*SH))));
  col*=1.-.5*smoothstep(.42*SH,1.08*SH,length(p-vec2(SW*.5,SH*.48)));
  gl_FragColor=vec4(col,1.);
}
