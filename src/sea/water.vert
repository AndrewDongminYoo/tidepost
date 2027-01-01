varying vec3 wp;
uniform float seconds;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 p.y+=seaHeight(p.xz,seconds);
 wp=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}
