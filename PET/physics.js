const rigMath={
 step(s,g,k,c){let a=k*(g-s.x)-c*s.v;s.v+=a/120;s.x+=s.v/120;return a},
 spring(s,g,f,z){let w=2*Math.PI*f;this.step(s,g,w*w,2*z*w)},
 area([x,y],[u,v],[a,b]){return (u-x)*(b-y)-(v-y)*(a-x)},
 weight(t){t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
};
if(typeof module!=='undefined')module.exports=rigMath;
