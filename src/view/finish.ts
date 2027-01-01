import * as T from 'three'
const vertexShader = `
varying vec2 tex;
void main(){
 tex=uv;
 gl_Position=vec4(position,1.);
}`
const fragmentShader = `
varying vec2 tex;
uniform sampler2D base,depth;
uniform vec2 px;
uniform float near,far,focus,aperture,warmth,night,orthogonal;
float depthAt(vec2 uv) {
 float d=texture2D(depth,uv).r;
 if(orthogonal>.5)return near+d*(far-near);
 return near*far/(far-d*(far-near));
}
float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*.1031);
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
void main(){
 float z=depthAt(tex);
 vec3 c=texture2D(base,tex).rgb;
 float angle=hash(gl_FragCoord.xy)*6.2832;
 vec2 v=vec2(cos(angle),sin(angle));
 mat2 spin=mat2(-.737,-.676,.676,-.737);
 float ao=0.;
 vec2 screen=vec2(px.x/px.y,1.);
 vec2 grad=vec2(dFdx(z)/px.x,dFdy(z)/px.y);
 float blur=smoothstep(.215,.901,abs(1.-focus/z))*aperture;
 vec3 blurColor=vec3(0.);
 float weight=0.;
 float radius=.024*min(1.5,43./z);
 for(int i=0;i<10;i++){
   v=spin*v;
   float u=(float(i)+.68)/10.;
   vec2 offset=v*(radius*u*u+.0019)*screen;
   float difference=z-depthAt(tex+offset);
   float f=max(.0,difference+clamp(dot(grad,offset),-.69,.69)-.03);
   ao+=f/(.15+f+u*.193)*(1.-smoothstep(.38,1.24,abs(difference)));
   vec2 sampleUV=tex+v*sqrt(u)*max(blur,.00045)*screen;
   vec3 neighbor=texture2D(base,sampleUV).rgb;
   float w=1.+pow(max(max(neighbor.x,neighbor.y),neighbor.z),5.)*.54;
   blurColor+=neighbor*w;
   weight+=w;
 }
 c=mix(c,blurColor/weight,.93*smoothstep(.00016,.0028,blur));
 c*=1.-min(.4,ao*.087)*(1.-smoothstep(.00032,.009,blur))*vec3(.87,1.,.936);
 vec2 edge=tex-.5;
 float vig=smoothstep(.086,.56,dot(edge,edge));
 c*=1.-vig*.124;
 c+=(vec3(1.02,.85,.34)-c)*(1.-smoothstep(.0,.5,length(tex-vec2(.2,1.14))))*.093*(1.-night);
 c=(c-.5)*1.027+.5;
 c+=vec3(.008,.006,.001);
 c+=warmth*vec3(.07,.015,-.048);
 c+=(hash(gl_FragCoord.yx+328.9)-.5)*.021;
 gl_FragColor=vec4(c,orthogonal>.5?texture2D(base,tex).a:1.);
}`
export class Finish {
  private target = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1), samples: 4 })
  private camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private material = new T.ShaderMaterial({
    uniforms: {
      base: { value: this.target.texture },
      depth: { value: this.target.depthTexture },
      px: { value: new T.Vector2() },
      near: { value: 0 },
      far: { value: 0 },
      focus: { value: 40 },
      orthogonal: { value: 0 },
      aperture: { value: 0.009 },
      warmth: { value: 0 },
      night: { value: 0 },
    },
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
  })
  private quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.material)
  render(
    renderer: T.WebGLRenderer,
    scene: T.Scene,
    camera: T.PerspectiveCamera | T.OrthographicCamera,
    focus: T.Vector3,
    night: number,
    aperture = 0.01,
  ) {
    const w = renderer.domElement.width,
      h = renderer.domElement.height
    this.target.setSize(w, h)
    const u = this.material.uniforms
    u.px.value.set(1 / w, 1 / h)
    u.near.value = camera.near
    u.far.value = camera.far
    u.focus.value = camera.position.distanceTo(focus)
    u.night.value = night
    u.aperture.value = aperture
    u.orthogonal.value = camera instanceof T.OrthographicCamera ? 1 : 0
    renderer.setRenderTarget(this.target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(this.quad, this.camera)
  }
}
