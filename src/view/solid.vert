attribute vec4 ink;
varying vec3 wp,wn,paint;
varying float kind;
uniform float seconds;
uniform vec2 wind;
void main(){
 vec4 pos=modelMatrix*vec4(position,1.);
 kind=ink.w*255.;
 if(kind>35.){
   float s=sin(pos.x*1.35+pos.z*.72+seconds*1.65);
   if(kind<55.) pos.xz+=wind*s*.04;
   else if(kind<75.) pos.xz+=wind*.043*s;
   else {
     pos.xz+=vec2(-wind.y,wind.x)*.054*sin(pos.x*4.+pos.z*5.+seconds*5.);
     pos.y+=.025*sin(pos.x*2.+seconds*3.);
   }
 }
 paint=ink.rgb;
 wp=pos.xyz;
 wn=mat3(modelMatrix)*normal;
 gl_Position=projectionMatrix*viewMatrix*pos;
}
