// A beacon is light on the water, so the reflected star and all the small
// wavelets around it pass beneath the hull and nearby wildlife.
uniform sampler2D skyChart;
uniform vec4 chartBox;
uniform vec4 beacons;
uniform float moonLight;

vec3 seaBeacon(vec2 delta,vec2 ripple,float t){
 if(max(abs(delta.x),abs(delta.y))>4.45)return vec3(0.);
 vec2 p=delta+ripple*.123;
 float radius=length(p);
 float phase=fract((radius-1.)/3.-t*.358);
 float rings=(1.-smoothstep(.002,.028,abs(phase-.5)))*(1.-smoothstep(.95,4.,radius));
 float pulse=.86+.14*sin(t*2.63);
 vec2 a=abs(p)/pulse;
 float glyph=1.-smoothstep(.97,1.16,a.x+.597*a.y+7.4*a.x*a.y);
 float trail=smoothstep(0.,.35,p.y)*(1.-smoothstep(.19,2.96,p.y))
            *(1.-smoothstep(.077,.31,abs(p.x+ripple.y*.89)))
            *smoothstep(.25,.94,sin(p.y*28.+2.*t));
 return vec3(1.,.62,.24)*(.54*pulse*exp(-radius*radius*.475)+trail*.8)
       +vec3(1.,.86,.54)*(rings*.774+glyph*1.7);
}
vec3 guideLight(vec2 p,vec2 ripple,float t){
 if(moonLight<0.){
   return seaBeacon(p-beacons.xy,ripple,t)+.34*seaBeacon(p-beacons.zw,ripple,t);
 }
 vec2 uv=(p-chartBox.xy+ripple*.212)/chartBox.zw+.5;
 vec4 chart=texture2D(skyChart,uv);
 return moonLight*chart.rgb*chart.a;
}
