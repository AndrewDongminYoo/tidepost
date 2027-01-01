uniform float starlight;
// Project a field of virtual stars onto the reflected ray. Small capillary
// waves ripple the projection instead of translating the whole sky.
vec3 spark(vec2 at, float spacing, float seed, vec2 ripple){
 vec2 grid=at*spacing+seed;
 vec2 k=floor(grid);
 float id=hash(k+seed*.273);
 if(id<.41)return vec3(0.);
 vec2 center=vec2(hash(k+3.),hash(k-3.))* .72+.14;
 vec2 d=fract(grid)-center;
 d+=ripple*spacing;
 d.x*=1.16;
 d.y*=.83;
 float size=.009+.011*id+.016*smoothstep(.91,.998,id);
 float r2=dot(d,d)/(size*size);
 float core=exp(-r2*1.839);
 float halo=exp(-.042*r2)*.157;
 float crosslight=exp(-abs(d.x*d.y)*12000.-r2*.058)*max(0.,id-.85)*3.5;
 float gleam=.57+.26*sin(seconds*(.83+id*.52)+id*167.)
              +.17*cos(seconds*2.075+seed+id*401.13);
 vec3 tint=mix(vec3(.577,.864,1.0),vec3(1.,.86,.571),step(.79,hash(k+.421)));
 return tint*(core+halo+crosslight)*gleam*(.69+id*.895);
}
vec3 reflectionOfStars(vec3 view,vec2 p,vec2 n,float caustic){
 vec3 ray=reflect(-view,vec3(0.,1.,0.));
 vec2 sky=ray.xz/(.94+ray.y);
 vec2 ripple=n*mix(.003,.017,waves)+vec2(.00081*sin(p.x*3.77+seconds),.00136*sin(p.y*4.17+seconds*1.72));
 float strand=exp(-pow(abs(sky.y+.41+sky.x*.366)*9.615,2.));
 vec3 stars=spark(sky,17.4,.5,ripple)+spark(sky,32.1,11.31,ripple)*.714;
 stars+=strand*(spark(sky,57.2,22.13,ripple)*.65+vec3(.027,.036,.097));
 return stars*starlight*(.76+caustic*.226);
}
