varying vec3 wp,wn,paint;
varying float kind;
uniform float reflection;
void main(){
 if(reflection>.5&&(wp.y<.018||distance(cameraPosition,wp)>74.+focusOffset))discard;
 vec3 n=normalize(wn);
 if(!gl_FrontFacing)n=-n;
 vec3 eye=normalize(cameraPosition-wp);
 float facing=dot(n,sunDir);
 float light=shadow(wp,n);
 float diff=max(facing,0.)*light;
 vec3 indirect=mix(bounce,skyLight,n.y*.49+.51);
 vec3 color=paint*(indirect+sunlight*sqrt(diff));
 color+=vec3(.02,.068,.07)*(1.-night)*pow(1.-max(n.y,0.),2.)*exp(-max(wp.y,0.)*.38);
 float fres=1.-sat(dot(n,eye));
 vec3 h=normalize(eye+sunDir);
 float rim=pow(fres,3.)*smoothstep(-.32,.16,facing)*light;
 color+=sunlight*(pow(max(0.,dot(n,h)),21.)*.072*diff+rim*.19);
 if(kind>5.&&kind<25.){
   vec3 lamp=vec3(1.,.79,.37)+paint*.19;
   color=mix(color,lamp,kind>15.?1.:max(night,sunset*.55));
 }else if(kind>35.&&kind<75.){
  color+=paint*vec3(.15,.117,.05)*sat(1.-facing)*light*(1.-night);
 }
 color*=mix(.76,1.,smoothstep(-.09,.46,wp.y));
 color+=vec3(.014,.012,.018)*(hash(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(haze(color,distance(wp,cameraPosition)),1.);
}
