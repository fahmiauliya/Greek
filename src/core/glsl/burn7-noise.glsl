vec2 bh2(vec2 x){ x=vec2(dot(x,vec2(127.1,311.7)),dot(x,vec2(269.5,183.3))); return -1.+2.*fract(sin(x)*43758.5453123); }
float bh1(vec2 x){ return fract(sin(dot(x,vec2(12.9898,78.233)))*43758.5453); }
float bgn(vec2 x){ vec2 i=floor(x), f=fract(x); vec2 u=f*f*(3.-2.*f);
  return mix(mix(dot(bh2(i),f),dot(bh2(i+vec2(1,0)),f-vec2(1,0)),u.x), mix(dot(bh2(i+vec2(0,1)),f-vec2(0,1)),dot(bh2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y); }
float bfbm4(vec2 x){ float s=0., a=.5; for(int k=0;k<5;k++){ s+=a*bgn(x); x=x*2.03+vec2(1.7,9.2); a*=.5; } return s; }
float bridge(vec2 x){ return 1.-abs(bgn(x)*1.6); }
float bss(float a,float b,float x){ return smoothstep(a,b,x); }
