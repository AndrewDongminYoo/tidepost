uniform vec3 sunlight,skyLight,bounce,sunDir,mist;
uniform float seconds,night,sunset,focusOffset;
uniform mat4 shadowMatrix;
uniform sampler2D shadowDepth,grain;
uniform float shadowStep;
const float tau=6.283185307;
float sat(float a){return clamp(a,0.,1.);}
float noise(vec2 p){return texture2D(grain,p).r;}
float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*.1031);
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float shadow(vec3 p,vec3 normal){
 vec3 q=(shadowMatrix*vec4(p+normal*.035+sunDir*.013,1.)).xyz*.5+.5;
 float edge=max(abs(q.x-.5),abs(q.y-.5));
 if(edge>=.5||q.z<=0.||q.z>=1.)return 1.;
 float lit=0.;
 #if SOFT == 1
  float a=hash(gl_FragCoord.xy)*tau;
  vec2 v=vec2(cos(a),sin(a));
  mat2 spin=mat2(-.737,-.676,.676,-.737);
  for(int i=0;i<10;i++){
    v=spin*v;
    lit+=step(q.z-.00020,texture2D(shadowDepth,q.xy+v*(.45+float(i)*.182)*shadowStep).r);
  }
  lit*=.1;
 #else
  lit=step(q.z-.00038,texture2D(shadowDepth,q.xy).r);
 #endif
 return mix(lit,1.,smoothstep(.415,.5,edge));
}
vec3 haze(vec3 c, float d){
 float distancePastFocus=d-focusOffset;
 float t=max(0.,distancePastFocus-38.)*.011;
 float fog=max(1.-exp(-t*t),smoothstep(132.,199.,distancePastFocus));
 return mix(c,mist,fog);
}
