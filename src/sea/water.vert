varying vec3 wp;
uniform float seconds;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 vec2 d=p.xz;
 float t=seconds;
 p.y+=.055*sin(.82*d.x+.58*d.y+1.25*t)+.034*sin(1.73*d.y-.46*d.x+1.71*t)+.012*sin(3.73*d.x+2.1*t);
 wp=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}
