// Still Small Light — a hand-painted atmosphere, not a photorealistic cloud field.
float sslLum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float sslGauss(vec2 p,vec2 s){vec2 q=p/s;return exp(-dot(q,q));}
vec3 sslPaint(vec3 src,float contrast){
    float l=clamp((sslLum(src)-.16)/.69,0.,1.);
    l=clamp(.5+(l-.5)*mix(.35,1.3,contrast),0.,1.);
    return mix(c_sky,c_cloud,pow(l,1.22));
}
void main(){
    vec2 uv=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R;
    vec2 p=uv*vec2(1.7777778,1.);
    float a=TAU*T/LOOP;
    // Organic cyclic movement across the actual painted texture. Near ground it stops.
    float settle=1.-smoothstep(.76,.97,uv.y);
    vec2 warp=vec2(sin(uv.y*8.+uv.x*3.+a),cos(uv.x*6.-uv.y*4.-a))*.018*p_drift*settle;
    vec2 shift=vec2(sin(a),cos(a))*.015*p_drift*settle;
    vec2 q=(uv-.5)*.93+.5+warp+shift;
    vec3 plate=texture2D(tex_sky,q).rgb;
    vec3 col=sslPaint(plate,p_clouds);
    float familyOn=step(1.5,p_layout);
    float starOn=step(.5,p_layout);
    float cx=.50;
    if(p_layout>2.5)cx=.25;
    if(p_layout>3.5)cx=.75;
    float sx=mix(.50,cx,familyOn);
    vec2 sp=p-vec2(sx*1.7777778,.19);
    float tw=.94+.06*sin(a*2.);
    // The paint grain breaks up the light like a dry brush rather than a lens flare.
    float grain=clamp(sslLum(plate)*1.5+.25,0.,1.);
    float core=sslGauss(sp,vec2(.008,.010));
    float v=exp(-abs(sp.x)*150.)*exp(-abs(sp.y)*23.);
    float h=exp(-abs(sp.y)*170.)*exp(-abs(sp.x)*29.);
    float ray=(v+h)*.65+core*.80;
    float haze=sslGauss(sp,vec2(.105,.13))*.13+sslGauss(sp,vec2(.035,.05))*.16;
    float starMask=clamp((haze+ray)*p_glow*tw*grain,0.,1.);
    col=mix(col,c_light,starOn*starMask);
    // Keep the family grounded and brush edges integrated with the surrounding paint.
    vec2 fuv=(uv-vec2(cx,.746))/vec2(.385,.39)+.5;
    float bounds=step(0.,fuv.x)*step(fuv.x,1.)*step(0.,fuv.y)*step(fuv.y,1.);
    vec4 fig=texture2D(tex_family,clamp(fuv,0.,1.));
    float fl=clamp((sslLum(fig.rgb)-.15)/.72,0.,1.);
    vec3 robes=mix(c_sky*.75,c_cloud,fl*.92);
    // A restrained pigment tint retains the warm/cold structure of the brush strokes.
    vec3 warm=c_light-c_cloud;
    float redPigment=clamp((fig.r-fig.b)*1.5,0.,.42);
    robes+=warm*redPigment*.42;
    robes+=(fig.rgb-vec3(sslLum(fig.rgb)))*.50;
    vec2 cr=fuv-vec2(.50,.55);
    float holy=sslGauss(cr,vec2(.245,.24));
    robes=mix(robes,c_light,clamp(p_glow*holy*.55*pow(fl,1.1),0.,.9));
    float halo=sslGauss(p-vec2(cx*1.7777778,.77),vec2(.22,.16));
    col=mix(col,c_light,clamp(familyOn*halo*p_glow*.24,0.,.7));
    float edgeAlpha=smoothstep(.04,.40,fig.a)*fig.a;
    col=mix(col,robes,familyOn*bounds*edgeAlpha*.94);
    // A subtle painterly falloff, derived from the chosen dark pigment.
    float edge=length((uv-.5)*vec2(.94,1.06));
    col=mix(col,c_sky,.13*smoothstep(.42,.76,edge));
    gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
