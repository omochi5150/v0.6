const dynamics={middle:{x:0,v:0},tip:{x:0,v:0},ticks:0,
 reset(){this.ticks=0;if(typeof studio!=="undefined"){studio.inertia=studio.lastDrive=0;studio.locks=null}for(let s of [this.middle,this.tip])s.x=s.v=0},
 update(ms){while(this.ticks<Math.floor(ms*.12+1e-8)){
 this.ticks++;let goal=typeof studio==="undefined"?.052*Math.sin(this.ticks/48):studio.fringe(this.ticks);
 if(typeof studio!=="undefined"){
 studio.locks??=profile.bands.map(()=>({x:0,v:0}));
 studio.locks.forEach((s,i)=>rigMath.spring(s,goal,[2.7,2.25,2.05][i],.67))
 }
 rigMath.spring(this.middle,goal,2.3,.55);
 rigMath.spring(this.tip,this.middle.x*1.38,1.8,.50)
 }},
 shift(y,p){let u=Math.min(1,Math.max(0,(y-p)/(202-p)));
 return -u*(202-p)*((1-u)*this.middle.x+u*this.tip.x)},
 paint(g,img,p){for(let y=118;y<=205;y++)g.drawImage(img,470,y,75,1,470+this.shift(y,p),y,75,1)}
};
if(typeof module!=='undefined')module.exports=dynamics;
