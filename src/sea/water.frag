varying vec3 wp;
uniform sampler2D coast,mirror,coral;
uniform vec3 gardens[GARDEN_COUNT];
uniform mat4 reflectVP;
uniform vec2 ship;
uniform float heading;
uniform float span,cutout;
uniform vec2 center;

vec3 seaColor(vec2 p,float t,vec3 view,float dist){
 vec2 a=vec2(.60,.82);
 vec2 b=vec2(-.82,.60);
 vec2 w=vec2(dot(p,a),dot(p,b));
 vec4 uv=texture2D(grain,w*vec2(.032,.075)+t*vec2(.006,.022));
 vec4 chop=texture2D(grain,p*vec2(.043,.173)-t*vec2(.004,.037));
 vec4 swell=texture2D(grain,p*.018+t*vec2(.001,.005));
 float soft=(swell.r-.5);
 float shore=texture2D(coast,p/span+.5).r*16.-2.+(uv.g-.5)*.28;
 // Isolated rock sprites are rescaled to different reef radii. Use normalized
 // distance so nearby rocks in the source height map cannot wash out their edges.
 if(cutout>0.&&cutout<8.){
    shore=(distance(p,center)/cutout-.81)*4.8+(uv.g-.5)*.62;
 }
 float depth=shore+soft*2.+(swell.b-.5)*1.8;
 float patches=noise(p*.0044+.2)+soft*.26;
 float sand=1.-smoothstep(-.8,5.5,depth);
 float shallow=1.-smoothstep(1.,14.,depth);
 float wn=uv.r*.6+chop.b*.26+uv.g*.14;
 vec3 day=mix(vec3(.037,.344,.555),vec3(.07,.653,.735),sat(patches*1.31+(wn-.5)*.18));
 day=mix(day,vec3(.058,.771,.755),shallow*.79);
 day=mix(day,vec3(.443,.902,.801),sand);
 day=mix(day,vec3(.829,.943,.731),1.-smoothstep(-1.1,1.33,shore+soft*.36));
 vec3 dusk=mix(vec3(.166,.311,.521),vec3(.442,.686,.656),shallow);
 vec3 dark=mix(vec3(.028,.075,.217),vec3(.04,.434,.501),sand*.64+shallow*.31);
 vec3 water=mix(mix(day,dusk,sunset),dark,night);
 // The broad patterns are the sandy bottom. Shorter, moving strokes break up
 // both the reflected scene and the highlights on the surface.
 float caustic=1.-smoothstep(.014,.065,abs(chop.g*.34+uv.b*.66-.45));
 water+=vec3(.164,.164,.09)*caustic*sand*(.3+swell.r*.67)*(1.-.73*night);
 vec2 n=vec2(wn,uv.b*.37+chop.g*.46+swell.g*.17)-.5;
 float crest=seaHeight(p,t);
 float fury=smoothstep(.04,.91,waves);
 float sw=sin(dot(w,vec2(.83,2.25))+2.3*t+soft*2.5);
 n+=.055*vec2(sw,sin(p.y*3.73+t*2.+p.x*.81));
 n*=mix(.31,1.42,fury);
 n+=vec2(crest,.21*crest+sw*.074)*waves;
 vec3 normal=normalize(vec3(n.x*.59,1.,n.y*.85));
 // The coral bed lies below the reflection and foam. Its refracted color
 // is dimmer when looking along the surface, and vanishes under opaque hulls.
 for(int j=0;j<GARDEN_COUNT;j++){
   vec3 bed=gardens[j];
   vec2 q=(p-bed.xy)/bed.z;
   if(dot(q,q)<1.06){
     vec4 reef=texture2D(coral,q*.5+.5+n*.032);
     vec3 tint=reef.rgb*mix(vec3(.974,1.,1.),vec3(.38,.513,.742),night);
     tint+=vec3(.013,.097,.081)*caustic;
     water=mix(water,tint,reef.a*(.44+.398*sat(view.y*1.31)));
   }
 }
 float fresnel=pow(1.-sat(dot(view,normal)),2.);
 vec3 sky=mix(vec3(.472,.846,.945),vec3(1.,.694,.51),sunset);
 sky=mix(sky,vec3(.14,.263,.447),night);
 water=mix(water,sky,.042+fresnel*.46);
 float glitter=dot(normal,normalize(view+sunDir));
 water+=sky*pow(sat(glitter),15.)*.195;
 vec4 pos=reflectVP*vec4(p.x,0.,p.y,1.);
 vec2 screen=pos.xy/pos.w*.5+.5;
 vec2 stretch=(vec2(n.x,n.y)+soft*.21)*vec2(.033,.07);
 vec4 reflected=texture2D(mirror,screen+stretch*min(1.,43./dist));
 vec3 reflectedWater=reflected.rgb*.91+water*(1.-reflected.a*.91);
 float reflection=sat(.32+fresnel*.74+(.5-wn)*.21);
 water=mix(water,reflectedWater,reflection);
 if(starlight>.005)water+=reflectionOfStars(view,p,n,caustic)*(1.-reflected.a);
 water+=max(0.,crest)*vec3(.05,.25,.31)*(1.-.71*night);
 float shade=shadow(wp,vec3(0.,1.,0.));
 water*=mix(vec3(.43,.703,.801),vec3(1.),shade);
 vec2 q=p-ship;
 vec2 hull=vec2(q.x*cos(heading)-q.y*sin(heading),dot(q,vec2(sin(heading),cos(heading))));
 float footing=length(hull*vec2(.72,.36));
 water*=1.-.38*(1.-smoothstep(.57,1.46,footing));
 float light=pow(sat(glitter),98.)*sat(shade+.08);
 float shine=smoothstep(.36,.46,(uv.g+chop.g)*.47+soft*.15-.338);
 water+=(.26+fury)*mix(vec3(1.,1.,.9),vec3(1.,.618,.34),sunset)
         *(light*.92+shine*(.37+light*1.1)*(.45+.55*sw*sw))*mix(1.,.48,night);
 water+=vec3(.37,.75,.83)*smoothstep(.68,.92,wn)*(.13+.61*abs(sw))*(.27+fury);
 float coastWave=shore+uv.r*.28+sin(shore*3.-t*1.68+soft*5.)*.25;
 float foam=1.-smoothstep(.18,.31+chop.r*.29+.39*fury,coastWave);
 foam+=fury*.76*smoothstep(.21,.49,crest)*smoothstep(.52,.71,wn);
 float edge=sin(shore*6.26-t*2.65+soft*4.8+uv.r*2.)*.5+.5;
 foam+=smoothstep(.64,.745,edge*.37+uv.r*.31+chop.b*.32)*max(0.,1.-shore*.47);
 float lip=sin(footing*16.-t*2.25+wn*2.)*.5+.5;
 foam+=smoothstep(.65,.85,lip*.39+chop.b*.61)*(1.-smoothstep(.76,1.36,footing));
 vec3 white=mix(vec3(.947,1.,.95),vec3(.41,.839,1.),night)*(.81+.19*shade);
 water=mix(water,white,sat(foam)*.95);
 if(moonLight!=0.)water+=guideLight(p,chop.rg+uv.rg-1.,t);
 float border=length(p)-169.;
 water=mix(water,sky,.5*smoothstep(-1.,3.,border)+.38*smoothstep(.58,.72,sin(border*5.-t))*smoothstep(-2.,1.,border));
 return water;
}
void main(){
 float d=distance(wp,cameraPosition);
 vec3 v=normalize(cameraPosition-wp);
 vec3 col=seaColor(wp.xz,seconds,v,d);
 col+=(hash(gl_FragCoord.xy)-.5)*.015;
 float a=1.;
 if(cutout>.0){
  float r=distance(wp.xz,center);
  float depth=texture2D(coast,wp.xz/span+.5).r*16.-2.;
  if(cutout<8.)depth=clamp((r/cutout-.87)*5.9,.0,7.);
  a=(1.-smoothstep(.53,6.5,depth))*(1.-smoothstep(cutout+3.,cutout+5.,r));
 }
 gl_FragColor=vec4(haze(col,d),a);
}
