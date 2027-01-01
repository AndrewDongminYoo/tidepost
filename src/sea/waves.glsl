uniform vec2 flow;
uniform float waves;
float seaHeight(vec2 p, float t){
 float a=(.72+.51*flow.x)*sin(.65*p.x+.308*p.y-1.731*t)
        +(.72-.51*flow.x)*sin(-.58*p.x+.231*p.y-1.456*t+.131);
 float b=(.58+.451*flow.y)*sin(.244*p.x+.838*p.y-2.051*t)
        +(.58-.451*flow.y)*sin(-.422*p.x-.755*p.y-2.23*t);
 float ripple=sin(1.73*p.y-.46*p.x+1.71*t)+.357*sin(3.73*p.x+2.1*t);
 return (a+b)*(.012+.132*waves)+ripple*(.007+.029*waves);
}
