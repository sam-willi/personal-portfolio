// WHOLE-SITE ASCII STUDY ONLY. One engine: draw something, match every small patch to the best-fitting character.
(function(){
 var SX=5,SY=8,FONT='"JetBrains Mono",ui-monospace,Menlo,monospace',CH=[],G=null,scenes=[],still=matchMedia('(prefers-reduced-motion:reduce)').matches,page=(location.pathname.split('/').pop()||'index.html').replace('.html','')||'index';
 for(var i=33;i<127;i++)if('?7'.indexOf(String.fromCharCode(i))<0)CH.push(String.fromCharCode(i));
 function glyphs(){var k=6,w=SX*k,h=SY*k,c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d',{willReadFrequently:true}),out=[],max=0;
  CH.forEach(function(ch){x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='800 '+(h*1.14)+'px '+FONT;x.textAlign='center';x.fillText(ch,w/2,h*.86);
   var d=x.getImageData(0,0,w,h).data,g=new Float32Array(SX*SY),s=0;for(var y=0;y<h;y++)for(var q=0;q<w;q++)g[((y/k)|0)*SX+((q/k)|0)]+=d[(y*w+q)*4]/255/(k*k);for(var j=0;j<g.length;j++)s+=g[j];max=Math.max(max,s);out.push({ch:ch,g:g,m:s/(SX*SY)})});
  out.max=max/(SX*SY);return out}
 function hash(c,r){return((c*7919+r*104729+(c*r)*31)%1009)/1009}
 var POW=new Float32Array(8193);for(i=0;i<8193;i++)POW[i]=Math.pow(i/8192,.6);
 // prev: last frame's pick per cell. Trying it first, and skipping characters that can't win, gives the same picture much faster
 function match(d,sw,C,R,photo,prev){var n=SX*SY,t=new Float32Array(n),cells=[],GM=G.M||(G.M=Float32Array.from(G,function(g){return g.m}));
  for(var r=0;r<R;r++)for(var c=0;c<C;c++){var m=0,mx=0,br=0,bg=0,bb=0,bw=0,x,y,i,o,pk=0;
   for(y=0;y<SY;y++)for(x=0,o=((r*SY+y)*sw+c*SX)*4;x<SX;x++,o+=4)pk=Math.max(pk,d[o],d[o+1],d[o+2]);if(pk<31)continue;
   for(y=0;y<SY;y++)for(x=0;x<SX;x++){o=((r*SY+y)*sw+c*SX+x)*4;var a=d[o],b=d[o+1],e0=d[o+2],L=(.45*(.32*a+.56*b+.12*e0)+.55*Math.max(a,b,e0))/255;L=Math.max(0,L-.06)/.94;var v=POW[(L*8192+.5)|0];t[y*SX+x]=v;m+=v;if(v>mx)mx=v;var w=L*L+.0004;br+=a*w;bg+=b*w;bb+=e0*w;bw+=w}
   m/=n;var hz=photo&&m<.5&&mx-m<.13&&r<R*.46;if(mx<.2||(photo&&((hz&&hash(c,r)>.08+Math.max(0,m-.2)*1.5)||(m<.3&&mx-m<.11&&hash(c,r)>(m-.13)*2.6))))continue;
   br/=bw;bg/=bw;bb/=bw;var best=null,bs=1e9,tm=Math.min(1,m*(hz?.45:1.2))*G.max;
   for(var j=0;j<n;j++)t[j]=tm+(t[j]-m)*1.15;
   var pi=r*C+c,first=prev?prev[pi]:0,bi=0;for(var ii=-1;ii<G.length;ii++){if(ii===first)continue;i=ii<0?first:ii;var dm=GM[i]-tm,dd=dm*dm*2.2;if(dd>=bs)continue;var g=G[i],gg=g.g;var e=0,lim=(bs-dd)*n;for(j=0;j<n;j+=5){var q0=t[j]-gg[j],q1=t[j+1]-gg[j+1],q2=t[j+2]-gg[j+2],q3=t[j+3]-gg[j+3],q4=t[j+4]-gg[j+4];e+=q0*q0+q1*q1+q2*q2+q3*q3+q4*q4;if(e>lim)break}e=e/n+dd;if(e<bs){bs=e;best=g;bi=i}}if(prev)prev[pi]=bi;
   var top=Math.max(br,bg,bb,1),lv=Math.min(1,.12+1.22*Math.pow(mx,1.5)*(.62+.55*m))*(hz?.8:1),f=lv*255/top;
   cells.push({c:c,r:r,ch:best.ch,m:m,R:Math.min(255,br*f)|0,G:Math.min(255,bg*f)|0,B:Math.min(255,bb*f)|0})}
  return cells}
 function paint(x,q,cells){x.font='800 '+(q.h*1.14)+'px '+FONT;x.textAlign='center';for(var i=0;i<cells.length;i++){var e=cells[i];x.fillStyle='rgb('+e.R+','+e.G+','+e.B+')';x.fillText(e.ch,(e.c+.5)*q.w,(e.r+.86)*q.h)}}
 function sharpen(id,from,k){var s=id.data,w=id.width,h=id.height,d=new Uint8ClampedArray(s);for(var y=(h*from)|0;y<h;y++)for(var x=0;x<w;x++)for(var a=0;a<3;a++){var o=(y*w+x)*4+a,f=function(yy){return s[(Math.max(0,Math.min(h-1,yy))*w+x)*4+a]};d[o]=s[o]+(s[o]-(f(y-7)+f(y+7)+f(y-3)+f(y+3))/4)*k}return d}
 function Scene(host,o){this.host=host;this.o=o;this.a=document.createElement('canvas');this.b=document.createElement('canvas');host.insertBefore(this.b,host.firstChild);host.insertBefore(this.a,this.b);this.key='';this.on=false;scenes.push(this);var me=this;new IntersectionObserver(function(e){me.on=e[0].isIntersecting;if(me.on){me.size();kick()}},{rootMargin:'120px'}).observe(host)}
 Scene.prototype.size=function(){var W=this.host.clientWidth,H=this.host.clientHeight,dpr=Math.min(2,devicePixelRatio||1),k=W+'x'+H+dpr;if(!W||!H||k===this.key||(this.o.img&&!this.o.img.naturalWidth))return;this.key=k;
  var cw=this.o.cell(W),C=Math.ceil(W/cw);cw=W/C;var ch=cw*SY/SX,R=Math.ceil(H/ch);ch=H/R;this.q={w:cw,h:ch};this.C=C;this.R=R;this.W=W;this.H=H;
  [this.a,this.b].forEach(function(c){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);c.getContext('2d').setTransform(dpr,0,0,dpr,0,0)});
  var s=this.s=document.createElement('canvas');s.width=C*SX;s.height=R*SY;this.sx=s.getContext('2d',{willReadFrequently:true});
  if(this.o.photo){this.sx.imageSmoothingQuality='high';this.o.photo(this.sx,s.width,s.height,this);var id=this.sx.getImageData(0,0,s.width,s.height),d=this.o.sharp?sharpen(id,this.o.sharp[0],this.o.sharp[1]):id.data;
   this.cells=match(d,s.width,C,R,!this.o.keyed);paint(this.a.getContext('2d'),this.q,this.cells);var me=this;
   this.road=this.o.road?this.cells.filter(function(e){return e.r>R*me.o.road&&e.m>.4&&e.R>120}):[];this.win=this.cells.filter(function(e){return e.m>.34&&e.r<R*(me.o.road||1)&&hash(e.c,e.r+3)<.09})}
  this.frame(performance.now(),true)};
 Scene.prototype.frame=function(now,first){if(!this.q)return;var x=this.b.getContext('2d'),t=now/1000,q=this.q,i,e;x.clearRect(0,0,this.W,this.H);
  if(this.o.raw){this.o.raw(x,this.W,this.H,still?5:t);return}
  if(this.o.gen){this.sx.globalAlpha=1;this.sx.fillStyle='#000';this.sx.fillRect(0,0,this.s.width,this.s.height);this.o.gen(this.sx,this.s.width,this.s.height,still?2.4:t);if(!this.prev||this.prev.length!==this.C*this.R)this.prev=new Uint8Array(this.C*this.R);paint(x,q,match(this.sx.getImageData(0,0,this.s.width,this.s.height).data,this.s.width,this.C,this.R,false,this.prev));return}
  if(still)return;x.font='800 '+(q.h*1.14)+'px '+FONT;x.textAlign='center';
  // traffic: brightness slides along the trails, white one way and red the other. Characters stay put.
  var sp=this.o.speed||1;for(i=0;i<this.road.length;i++){e=this.road[i];var red=e.R>e.G*1.7,p=e.c*(red?.085:-.085)+Math.floor(e.r/2)*2.1+hash(0,e.r>>1)*6+t*(red?-1.5:1.9)*sp*(.8+.4*hash(1,e.r>>1)),k=Math.pow(.5+.5*Math.sin(p),7);if(k<.12)continue;x.globalAlpha=k*.8;x.fillStyle=red?'#FFA070':'#FFFBEF';x.fillText(e.ch,(e.c+.5)*q.w,(e.r+.86)*q.h)}
  // a few windows and bulbs come up and settle
  for(i=0;i<this.win.length;i++){e=this.win[i];var z=(t*.16+hash(e.r,e.c)*9)%9;if(z>1)continue;x.globalAlpha=Math.sin(z*Math.PI)*.75;x.fillStyle='#FFF3DC';x.fillText(e.ch,(e.c+.5)*q.w,(e.r+.86)*q.h)}
  x.globalAlpha=1};
 var raf=0,last=0;function kick(){if(!raf&&!document.hidden)raf=requestAnimationFrame(loop)}
 function loop(now){raf=0;var any=false;if(now-last>80){last=now;scenes.forEach(function(s){if(s.on&&!still)s.frame(now)})}scenes.forEach(function(s){any=any||s.on});if(any&&!still)kick()}
 document.addEventListener('visibilitychange',kick);var tm;addEventListener('resize',function(){clearTimeout(tm);tm=setTimeout(function(){scenes.forEach(function(s){if(s.on)s.size();else s.key=''})},140)});
 function load(src){return new Promise(function(ok){var m=new Image();m.onload=function(){ok(m)};m.onerror=function(){ok(null)};m.src=src})}
 function el(host,cls,before){var d=document.createElement('div');d.className='scene '+cls;d.setAttribute('aria-hidden','true');host.insertBefore(d,before||host.firstChild);return d}
 function cover(m,px,py,z){return function(x,w,h){var s=Math.max(w/m.naturalWidth,h/m.naturalHeight)*(z||1),vw=w/s,vh=h/s;x.drawImage(m,(m.naturalWidth-vw)*px,(m.naturalHeight-vh)*py,vw,vh,0,0,w,h)}}
 var big=function(W){return Math.max(4.6,Math.min(7,W/200))},fine=function(W){return Math.max(4.1,Math.min(6,W/290))};
 function glow(x,c,w){x.strokeStyle=c;x.lineWidth=w;x.lineJoin='round';x.lineCap='round'}
 // one scene per project, each from what that project actually is
 var GEN={
  // her guitar, lying down: the TV, the birch neck, a finger sliding along the ribbon, and the sound coming off the speaker
  // the idea, not the object: the whole hero is the tube, and its scanlines are guitar strings. Each pluck rings as a standing wave,
  // split into two colours like a TV picture pulled out of line, while the refresh band rolls down the screen.
  'crt-tv-guitar':function(x,w,h,t){var ph=w<620,cv=ph?.11:.2,N=6,top=h*.17,bot=h*.93,gap=(bot-top)/(N-1),mid=(top+bot)/2,ord=[5,3,1,2,0,2,1,4],beat=.95,b=Math.floor(t/beat),amp=[],har=[],k,j;
   for(k=0;k<N;k++){amp[k]=0;har[k]=1}
   for(j=0;j<7;j++){var n=b-j,s=ord[((n%8)+8)%8],age=t-n*beat,A=Math.min(1,age/.07)*Math.exp(-age*.4);if(A>amp[s]){amp[s]=A;har[s]=2+(5-s>>1)+(((n%3)+3)%3)}}
   function base(k,u){var y=top+k*gap;return y+(mid-y)*cv*Math.pow(Math.abs(u-.5)*2,2.4)}
   // refresh band: faint scanlines that brighten as it passes
   var band=((t*.13)%1.3-.15)*h;for(var y=h*.04;y<h;y+=16){var d=Math.max(0,1-Math.abs(y-band)/(h*.13));if(d<=0)continue;x.fillStyle='rgba(127,214,200,'+(.34*d)+')';x.beginPath();for(j=0;j<=24;j++){var u=j/24,q=y+(mid-y)*cv*Math.pow(Math.abs(u-.5)*2,2.4);x.lineTo(u*w,q)}for(j=24;j>=0;j--){u=j/24;q=y+(mid-y)*cv*Math.pow(Math.abs(u-.5)*2,2.4);x.lineTo(u*w,q+3)}x.fill()}
   for(k=0;k<N;k++){var a=amp[k],M=gap*(ph?.4:.5)*a,H=har[k],lw=h*(.0082+.0013*k),sw=Math.cos(t*7.3+k*1.7);
    function wave(sg){x.beginPath();for(j=0;j<=150;j++){var u=j/150;x.lineTo(u*w,base(k,u)+sg*M*Math.sin(u*Math.PI*H)+M*.10*Math.sin(u*Math.PI*H*3+t*9)*sg)}}
    if(a>.06){// the blur of a moving string
     x.beginPath();for(j=0;j<=150;j++){u=j/150;x.lineTo(u*w,base(k,u)-M*Math.abs(Math.sin(u*Math.PI*H)))}for(j=150;j>=0;j--){u=j/150;x.lineTo(u*w,base(k,u)+M*Math.abs(Math.sin(u*Math.PI*H)))}x.fillStyle='rgba(92,240,238,'+(.17*a)+')';x.fill();
     x.lineJoin='round';x.lineWidth=lw*(1+.5*a);x.strokeStyle='rgba(240,120,62,'+Math.min(1,.35+a)+')';wave(-(.45+.55*Math.abs(sw)));x.stroke();x.strokeStyle='rgba(92,240,238,'+Math.min(1,.4+a)+')';wave(.45+.55*Math.abs(sw));x.stroke();
     x.lineWidth=lw*1.1;x.strokeStyle='rgba(255,246,226,'+Math.min(1,.25+a)+')';wave(sw*.55);x.stroke()}
    else{x.lineWidth=lw;x.strokeStyle='rgba(214,182,140,.8)';wave(0);x.stroke()}}},
  'foosball-table':function(x,w,h,t){var ph=w<620,n=ph?2:4,gap=w/n,B=h*(ph?.115:.165),P=1.9,ys=[h*(ph?.215:.262),h*.79],N=Math.floor(t/P),f=t/P-N,px=function(k){var q=hash(k&1023,5);return gap*(.5+Math.floor(q*n))+(hash(k&1023,17)-.5)*gap*.5},side=N%2,a=px(N),b=px(N+1),ea=ys[side]+B*.84,eb=ys[1-side]+B*.84,foot=B*.5;
   function slot(X){var m=((X-gap*.5)%gap+gap)%gap;return m>gap/2?m-gap:m}
   // painted field and the wood rails
   x.strokeStyle='#3FA65A';x.lineWidth=h*.011;x.beginPath();x.ellipse(w/2,h*.5,w*(ph?.44:.3),h*.25,0,0,7);x.stroke();x.beginPath();x.moveTo(0,h*.5);x.lineTo(w*(ph?.06:.2),h*.5);x.moveTo(w*(ph?.94:.8),h*.5);x.lineTo(w,h*.5);x.stroke();
   [[h*.965,h*.035],[h*.012,h*.045]].forEach(function(q){x.fillStyle='#A5613A';x.fillRect(0,q[0],w,q[1]);x.fillStyle='#E0915A';x.fillRect(0,q[0],w,h*.008)});
   for(var k=7;k>=0;k--){var g2=Math.max(0,f-k*.028),X2=a+foot+(b-a)*g2,Y2=ea+(eb-ea)*(1-Math.pow(1-g2,1.35));x.fillStyle=k?'rgba(255,200,140,'+(.34-.04*k)+')':'#FFFFFF';x.beginPath();x.arc(X2,Y2,h*.032*(k?1-k*.09:1),0,7);x.fill()}
   ys.forEach(function(y,s){var recv=s!==side,from=recv?slot(px(N-1)):slot(a),to=recv?slot(b):slot(a),e=Math.min(1,f*1.3);e=e*e*(3-2*e);var sl=from+(to-from)*e;
    // the rod that just kicked follows through a full turn; the other one winds up
    var th=recv?-.75*Math.pow(Math.max(0,(f-.45)/.55),2):(f<.62?-.75+(Math.PI*2+.75)*(1-Math.pow(1-f/.62,2.6)):0);if(!recv&&f>=.62)th=0;
    x.fillStyle='#8F867A';x.fillRect(0,y-h*.0085,w,h*.017);x.fillStyle='#EFE6D6';x.fillRect(0,y-h*.0085,w,h*.006);
    for(var i=-1;i<=n;i++){var X=gap*(i+.5)+sl;man(X,y,s?th:-th,s,s?1:-1)}});
   function man(X,y,th,team,dir){var c=Math.cos(th),sn=Math.sin(th),K=1.2,parts=[[-.98,-.52,.24,'h'],[-.5,.42,.34,'b'],[.42,.72,.2,'l'],[.7,1,.27,'f']],Y=team?['#FFC93C','#D99A1C','#8A5C0C']:['#5f5a55','#46423e','#2d2a28'];if(!team)c=c;
    parts.map(function(p){return{p:p,z:(p[0]+p[1])/2*sn}}).sort(function(m,q){return m.z-q.z}).forEach(function(o){var p=o.p,s0=1+p[0]*sn*.28,s1=1+p[1]*sn*.28,y0=y+(p[0]*c)*B*s0,y1=y+(p[1]*c)*B*s1,th2=B*.2*Math.abs(sn),lo=Math.min(y0,y1)-th2,hi=Math.max(y0,y1)+th2,W=p[2]*B*K*(s0+s1)/2,lit=team?Y[o.z>.15?0:o.z<-.3?2:0]:Y[o.z>.15?0:1];
     x.fillStyle='#000';x.fillRect(X-W-3,lo-3,W*2+6,hi-lo+6);x.fillStyle=lit;x.strokeStyle=team?'#FFE9A8':'#EDE4D6';x.lineWidth=Math.max(3,h*.0075);
     if(p[3]==='h'){x.beginPath();x.ellipse(X,(lo+hi)/2,W,(hi-lo)/2,0,0,7);x.fill();x.stroke()}else{x.fillRect(X-W,lo,W*2,hi-lo);x.strokeRect(X-W,lo,W*2,hi-lo)}});
    x.fillStyle='#EFE6D6';x.fillRect(X-B*.5,y-h*.014,B*.12,h*.028);x.fillRect(X+B*.38,y-h*.014,B*.12,h*.028)}},
  // the parade: bulb-outlined floats rolling down Main Street
  'festival-of-lights-floats':function(x,w,h,t){var s=h/488*(w<620?.74:1.12),base=h*.9,gap=70*s,F=[[300,train],[250,wheel],[230,tree],[270,carousel],[250,organ]],L=0,i;F.forEach(function(f){L+=f[0]*s+gap});var C={r:'#FF6B4A',g:'#62D67E',a:'#FFC85C',b:'#6FB9FF',w:'#FFF3DA',v:'#C58BFF'};
   x.lineJoin='round';x.lineCap='round';
   // street
   for(var q=0;q<w/(26*s)+2;q++){var X=q*26*s-(t*34*s)%(26*s);x.fillStyle='#7A5636';x.fillRect(X,h*.945,13*s,4)}
   var x0=-((t*34*s)%L);for(var rep=0;rep<3;rep++){var X0=x0+rep*L;F.forEach(function(f){if(X0<w&&X0+f[0]*s>-40*s){x.save();x.translate(X0,base+Math.sin(t*2.2+X0*.002)*1.2);x.scale(s,s);f[1]();x.restore()}X0+=f[0]*s+gap})}
   function line(c,pts,close,wd){x.strokeStyle=c;x.lineWidth=wd||4.4;x.beginPath();pts.forEach(function(p,j){j?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])});if(close)x.closePath();x.stroke()}
   function ring(c,X,Y,r,wd){x.strokeStyle=c;x.lineWidth=wd||4.4;x.beginPath();x.arc(X,Y,r,0,7);x.stroke()}
   function bulb(c,X,Y,r,j){var v=.55+.45*Math.sin(t*3.4+j*1.7);x.globalAlpha=v;x.fillStyle=c;x.beginPath();x.arc(X,Y,r||5,0,7);x.fill();x.globalAlpha=1}
   function tyre(X,r){x.fillStyle='#000';x.beginPath();x.arc(X,-r,r,0,7);x.fill();ring('#FFF3DA',X,-r,r);var a=t*34/r;for(var k=0;k<2;k++)line('#FFC85C',[[X-Math.cos(a+k*1.57)*r*.8,-r-Math.sin(a+k*1.57)*r*.8],[X+Math.cos(a+k*1.57)*r*.8,-r+Math.sin(a+k*1.57)*r*.8]],0,3)}
   function bed(W,c){line(c,[[0,-22],[W,-22],[W,-42],[0,-42]],1);for(var j=0;j<W/22;j++)bulb([C.r,C.g,C.a,C.b][j%4],11+j*22,-32,5,j);tyre(W*.2,13);tyre(W*.8,13)}
   function train(){for(var k=0;k<7;k++){var a=((t*.42+k/7)%1),R=9+a*26;x.globalAlpha=(1-a)*.8;x.fillStyle='#CFC6B8';x.beginPath();x.arc(52+a*130+Math.sin(k*3+t)*5,-150-a*92,R,0,7);x.fill()}x.globalAlpha=1;
    line(C.r,[[30,-40],[30,-106],[170,-106],[170,-40]],1);for(k=0;k<3;k++)line(C.a,[[66+k*36,-104],[66+k*36,-42]],0,3);ring(C.w,30,-76,15);line(C.w,[[42,-106],[38,-142],[68,-142],[62,-106]],1);line(C.a,[[100,-106],[104,-124],[124,-124],[128,-106]],1);
    line(C.g,[[170,-40],[170,-152],[258,-152],[258,-40]],1);line(C.a,[[158,-154],[270,-154]],0,6);line(C.w,[[188,-134],[240,-134],[240,-94],[188,-94]],1);line(C.a,[[30,-36],[0,-8],[34,-8]],1);[62,112].forEach(function(X){tyre(X,20)});tyre(206,30);line(C.w,[[62+Math.cos(-t*1.7)*12,-20+Math.sin(-t*1.7)*12],[206+Math.cos(-t*1.7)*18,-24+Math.sin(-t*1.7)*12]],0,4);for(k=0;k<6;k++)bulb(k%2?C.g:C.r,44+k*22,-114,4.5,k)}
   function wheel(){bed(250,C.b);var X=125,Y=-150,R=86,a=t*.5;line(C.w,[[X,Y],[X-52,-44]],0);line(C.w,[[X,Y],[X+52,-44]],0);ring(C.a,X,Y,R);ring(C.r,X,Y,R*.62,3);for(var k=0;k<8;k++){var q=a+k*Math.PI/4,cx=X+Math.cos(q)*R,cy=Y+Math.sin(q)*R;line(C.v,[[X,Y],[cx,cy]],0,3);x.fillStyle='#000';x.fillRect(cx-12,cy-2,24,20);line([C.r,C.g,C.a,C.b][k%4],[[cx-10,cy+2],[cx+10,cy+2],[cx+7,cy+16],[cx-7,cy+16]],1,4)}bulb(C.w,X,Y,9,0)}
   function tree(){bed(230,C.r);for(var k=0;k<3;k++){var y=-46-k*52,W=84-k*20;line(C.g,[[115-W,y],[115,y-76],[115+W,y]],1)}for(k=0;k<12;k++)bulb([C.r,C.a,C.b,C.w][k%4],115+(hash(k,3)-.5)*(118-Math.floor(k/4)*32),-56-Math.floor(k/4)*52-hash(k,8)*14,5.5,k);x.fillStyle=C.w;x.beginPath();for(k=0;k<10;k++){var r=k%2?7:18,q=-1.57+k*.628;x.lineTo(115+Math.cos(q)*r,-236+Math.sin(q)*r)}x.closePath();x.fill()}
   function carousel(){bed(270,C.v);line(C.r,[[14,-150],[135,-206],[256,-150]],1);for(var k=0;k<6;k++)line(C.a,[[135,-206],[14+k*48.4,-150]],0,3);for(k=0;k<11;k++)bulb(k%2?C.w:C.a,20+k*23,-142,5,k);line(C.w,[[135,-206],[135,-224],[156,-216],[135,-210]],0);
    for(k=0;k<5;k++){var q=(t*.16+k/5)%1,X=26+q*218,up=Math.sin(t*2+k*2.5)*9,Y=-86+up;line(C.w,[[X,-140],[X,-46]],0,3);x.fillStyle=[C.w,C.a,C.b,C.w,C.r][k];x.beginPath();x.ellipse(X,Y,17,8,0,0,7);x.fill();x.beginPath();x.moveTo(X-12,Y-2);x.lineTo(X-24,Y-20);x.lineTo(X-30,Y-12);x.lineTo(X-16,Y+6);x.fill();x.fillRect(X-13,Y+4,4,16);x.fillRect(X+9,Y+4,4,16)}}
   function organ(){bed(250,C.a);var H=[88,112,136,160,136,112,88];for(var k=0;k<7;k++){var X=54+k*21,v=.5+.5*Math.sin(t*4+k*1.3);line(C.a,[[X,-44],[X,-44-H[k]],[X+14,-44-H[k]],[X+14,-44]],1,4);bulb(C.r,X+7,-62-v*(H[k]-34),5,k)}[20,226].forEach(function(X,j){x.fillStyle=C.r;x.fillRect(X-10,-96,20,30);x.fillStyle=C.b;x.fillRect(X-8,-66,6,22);x.fillRect(X+2,-66,6,22);x.fillStyle=C.w;x.beginPath();x.arc(X,-104,9,0,7);x.fill();x.fillStyle='#6b6157';x.fillRect(X-10,-138,20,26)});for(k=0;k<3;k++){var a=(t*.3+k/3)%1,nx=80+k*46+Math.sin(a*6+k)*10,ny=-206-a*60;x.globalAlpha=1-a;x.fillStyle=C.w;x.beginPath();x.ellipse(nx,ny,8,6,-.3,0,7);x.fill();x.fillRect(nx+4,ny-28,4,28);x.fillRect(nx+4,ny-28,14,5);x.globalAlpha=1}}},
  // the arena at Worlds: stage lights over the field, red alliance on one side, blue on the other
  'frc-contributions':function(x,w,h,t){var ph=w<620,n=ph?5:9,i,k,top=h*.055,fl=h*.79;x.globalCompositeOperation='lighter';
   for(i=0;i<n;i++){var X=w*(i+.5)/n,side=(i+.5)/n*2-1,a=side*-.1+Math.sin(t*(.42+.07*(i%3))+i*1.9)*.42,L=h*.86,ex=X+Math.sin(a)*L*1.05,ey=top+Math.cos(a)*L,W=h*.085,col=Math.abs(side)<.12?'255,226,182':side<0?'255,84,58':'76,142,255';if(i%3===1)col='255,226,182';var g=x.createLinearGradient(X,top,ex,ey),v=.62+.3*Math.sin(t*.8+i*2.4);g.addColorStop(0,'rgba('+col+','+v+')');g.addColorStop(.45,'rgba('+col+','+v*.42+')');g.addColorStop(1,'rgba('+col+',0)');x.fillStyle=g;x.beginPath();x.moveTo(X-5,top);x.lineTo(X+5,top);x.lineTo(ex+W*Math.cos(a),ey-W*Math.sin(a));x.lineTo(ex-W*Math.cos(a),ey+W*Math.sin(a));x.closePath();x.fill()}
   x.globalCompositeOperation='source-over';
   // truss and lamps
   x.strokeStyle='#8f8578';x.lineWidth=4;x.beginPath();x.moveTo(0,top-16);x.lineTo(w,top-16);x.moveTo(0,top+4);x.lineTo(w,top+4);for(X=0;X<w;X+=26){x.moveTo(X,top+4);x.lineTo(X+13,top-16);x.lineTo(X+26,top+4)}x.stroke();for(i=0;i<n;i++){x.fillStyle='#FFF8EA';x.beginPath();x.arc(w*(i+.5)/n,top+8,9,0,7);x.fill()}
   // stands on both sides, phones up
   var s=Math.max(13,h*.03);for(var r=0;r<6;r++)for(var c=-1;c<w/s+1;c++){var X2=(c+(r%2)*.5)*s,e=Math.abs(X2/w*2-1),y=fl-h*.03-r*s*.98+(1-e)*h*.2;if(y>fl-h*.02||e<.12)continue;var hh=hash(c+2,r+3),red=X2<w/2,b=.5+.35*hh+.16*Math.sin(t*2.2+c*.5);x.fillStyle='rgba('+(red?'232,104,76':'98,146,228')+','+b+')';x.beginPath();x.arc(X2,y+Math.abs(Math.sin(t*3+hh*9))*-3,s*.37,0,7);x.fill();if(hh>.9&&Math.sin(t*1.3+hh*400)>.2){x.fillStyle='#FFFFFF';x.fillRect(X2-3,y-s*.8,6,7)}}
   // field in perspective, a tape line each side
   var vy=h*.5,by=h*.985;x.fillStyle='#000';x.beginPath();x.moveTo(w*.17,fl);x.lineTo(w*.83,fl);x.lineTo(w*1.02,by);x.lineTo(-w*.02,by);x.fill();function P(u,v){var y=fl+(by-fl)*v,k=.33+.19*v;return[w*(.5+(u-.5)*2*k),y]}function ln(a,b,c,W){x.strokeStyle=c;x.lineWidth=W;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
   for(k=1;k<4;k++)ln(P(0,Math.pow(k/4,1.5)),P(1,Math.pow(k/4,1.5)),'#6f665b',3);for(k=1;k<10;k++)ln(P(k/10,0),P(k/10,1),'#6f665b',3);ln(P(0,0),P(1,0),'#E9DFCE',5);ln(P(.24,0),P(.24,1),'#FF5A3C',7);ln(P(.76,0),P(.76,1),'#4C8EFF',7);ln(P(0,0),P(0,1),'#FF5A3C',7);ln(P(1,0),P(1,1),'#4C8EFF',7);ln(P(.5,0),P(.5,1),'#FFF3DA',5)},
  // the same kind of figure her laser drew: two waves at right angles
  'lissajous-darkroom-prints':function(x,w,h,t){var cx=w/2,cy=h*.52,a=w*.31,b=h*.41,p=t*.16;[[9,'rgba(70,190,90,.28)'],[3.2,'#A6F09A']].forEach(function(g){glow(x,g[1],g[0]);x.beginPath();for(var i=0;i<=420;i++){var u=i/420*Math.PI*2,X=cx+a*Math.sin(3*u+p),Y=cy+b*Math.sin(4*u);i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()})},
  // speech: words with pauses between them
  'saylo':function(x,w,h,t){var y=h*.82,s=7;for(var X=0;X<w;X+=s){var u=X/w*9+t*.55,word=Math.max(0,Math.sin(u*1.7)+.35*Math.sin(u*3.1+1)),v=word*(.35+.65*Math.abs(Math.sin(u*13.7)*Math.cos(u*7.9))),a=Math.max(1.6,v*h*.115);var g=Math.min(1,v);x.fillStyle='rgb('+[Math.round(150+105*g),Math.round(74+140*g),Math.round(70+110*g)]+')';x.fillRect(X,y-a,s*.56,a*2)}},
  // LEGO-style bricks getting built, since the camp ran on LEGO SPIKE Prime kits
  'spartan-robotics-camp':function(x,w,h,t){var U=w/64,bh=U*1.35,base=h*.95,P=['#F0A65A','#E2603A','#FFE2B6','#7FB8AA'],T=(t+8)%30,fade=T>28.5?Math.max(0,1-(T-28.5)/1.2):1;x.globalAlpha=fade;for(var r=0;r<5;r++){var c=r%2?-1:0;while(c<64){var L=2+2*(hash(c+5,r+2)*2|0)+(hash(c,r)>.7?2:0),H=5-r-(hash(c>>3,3)*3|0);if(H>0||r===0){var at=r*2.4+hash(c+9,r+9)*4.2,k=Math.max(0,Math.min(1,(T-at)/.7));if(k>0){var e=1-Math.pow(1-k,3),y=base-(r+1)*bh-(1-e)*h*.12;x.fillStyle=P[(hash(c+1,r*3+1)*4)|0];x.fillRect(c*U+1.5,y+1.5,L*U-3,bh-3);for(var i=0;i<L;i++)x.fillRect((c+i+.28)*U,y-bh*.16,U*.44,bh*.2)}}c+=L}}x.globalAlpha=1},
  // a night sky for the About page: her stars, far away
  'about':function(x,w,h,t){for(var i=0;i<170;i++){var a=hash(i,7),b=hash(i*3+1,11),k=hash(i,29),v=.35+.65*Math.pow(.5+.5*Math.sin(t*(.2+.5*k)+i),2),X=a*w,Y=b*h*.98;if(k>.93){var L=14*v+6;x.fillStyle='rgba(255,226,182,'+v+')';x.fillRect(X-1.5,Y-L,3,L*2);x.fillRect(X-L,Y-1.5,L*2,3);x.fillRect(X-4,Y-4,8,8)}else{x.fillStyle='rgba(240,199,154,'+(.4+.6*v)+')';x.fillRect(X,Y,3.6,3.6)}}}};
 // Lingotile: letters from all five languages it teaches, moving as one current
 var LET='abcdefghijklmnopqrstuvwxyzáéíóúñüàâçèêëîïôûœäöß学语说听你我好人天水火山日月中文あいうえおかきくさしすたちつなにのはひふまみもやゆよらりるれわをんアカサタナ',MARK='·.,;:!¿¡«»„“”’、。・~-',CJK=/[\u3000-\u9fff]/;
 function lingo(x,W,H,t){var cw=Math.max(8.5,Math.min(12,W/118)),ch=cw*1.42,C=Math.ceil(W/cw),R=Math.ceil(H/ch),c,r,k,N=6,LF='800 '+(cw*1.32)+'px '+FONT,CF='700 '+(cw*1.12)+'px "PingFang SC","Hiragino Sans","Noto Sans CJK SC","Yu Gothic",sans-serif';
  x.textAlign='center';x.textBaseline='alphabetic';
  for(c=0;c<C;c++){var u0=(c+.5)/C,e=Math.abs(2*u0-1),base=.79-.33*Math.pow(e,1.7),amp=.05+.2*Math.pow(e,1.2),ys=[],pw=[];
   for(k=0;k<N;k++){var sp=.055+.018*k,ph=k*1.047;ys.push(base+amp*(.72*Math.sin(6.283*(u0*(1.15+.13*k)-t*sp)+ph)+.28*Math.sin(6.283*(u0*2.7-t*sp*1.9)+ph*2.3)));pw.push(.62+.38*Math.sin(6.283*(u0*1.6-t*.22)+k*2.1))}
   for(r=0;r<R;r++){var y=(r+.5)/R,I=0,hot=0,bk=0;for(k=0;k<N;k++){var d=(y-ys[k])/.026,g=Math.exp(-d*d/2)*pw[k];I+=g;if(g>hot){hot=g;bk=k}}if(I<.1)continue;
    // each strand carries its letters along; a letter keeps its shape while it travels, then turns into another
    var lane=Math.floor(t*(3.2+bk*.9)),id=c-lane,h=hash(id&1023,r*3+bk),g2=hash((id&1023)+7,r+Math.floor(t*.35+h*4)),gl;
    if(I<.34){if(h>.55)continue;gl=MARK[(g2*MARK.length)|0]}else{gl=LET[(g2*LET.length)|0]}
    var J=Math.min(1,I),q=Math.pow(J,1.25),A=bk%3===0?[255,226,182]:bk%3===1?[244,138,76]:[127,196,181],w2=Math.max(0,I-.8)*.9;
    x.globalAlpha=.16+.84*q;x.fillStyle='rgb('+A.map(function(v){return Math.round(v+(255-v)*Math.min(.8,w2))})+')';x.font=CJK.test(gl)?CF:LF;x.fillText(gl,(c+.5)*cw,(r+.78)*ch)}}
  x.globalAlpha=1}
 // homepage ending: Sam's own car, a 2008 BMW 135i convertible, traced from the graduation photo (three-quarter front, top down).
 // Units below are that photo's pixels. The road and everything beside it run to the photo's own vanishing point (918,171).
 // Pointing at "Say hello" flashes the high beams and speeds it up.
 var DR={d:40,v:1,to:1,last:0,hi:-9,t:0};
 function rnd(a,b){var v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
 function poly(x,p,close){x.beginPath();for(var i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);if(close)x.closePath()}
 // smooth line through points
 function curve(x,p,keep){if(!keep)x.beginPath();x[keep?'lineTo':'moveTo'](p[0],p[1]);for(var i=2;i<p.length-2;i+=2)x.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);x.lineTo(p[p.length-2],p[p.length-1])}
 // Sam and her goldendoodle, side on, driving right. Units: 436 long like the real car, ground at 0, up is negative
 function car(x,t,D,hi){var lw=function(c,n){glow(x,c,n)},i,dot=function(c,X,Y,rx,ry,a){x.fillStyle=c;x.beginPath();x.ellipse(X,Y,rx,ry||rx,a||0,0,7);x.fill()};
  var body=function(){x.beginPath();x.moveTo(14,-26);x.quadraticCurveTo(0,-50,10,-78);x.quadraticCurveTo(18,-90,56,-91);x.quadraticCurveTo(150,-82,258,-86);x.quadraticCurveTo(334,-84,362,-64);x.quadraticCurveTo(380,-50,372,-26);x.closePath()};
  var b1=Math.sin(t*2.6)*1.5,b2=Math.sin(t*2.1+1),fl=Math.sin(t*6)*3;
  // Sam: sweater, hair streaming back, face
  var sx=122,sy=-129+b2;dot('#000',sx-10,sy+4,48,34);
  x.fillStyle='#EDE6DA';x.beginPath();x.moveTo(sx-24,-80);x.quadraticCurveTo(sx-22,-107,sx,-108);x.quadraticCurveTo(sx+22,-106,sx+24,-80);x.closePath();x.fill();
  x.fillStyle='#A9713F';x.beginPath();x.moveTo(sx+8,sy-22);x.quadraticCurveTo(sx-24,sy-26,sx-36,sy-6);x.quadraticCurveTo(sx-48,sy+6+fl,sx-72,sy+2+fl*1.6);x.quadraticCurveTo(sx-48,sy+22+fl,sx-22,sy+20);x.lineTo(sx-2,sy+16);x.closePath();x.fill();
  dot('#FFE0C4',sx+5,sy+1,15,18);x.fillStyle='#A9713F';x.beginPath();x.moveTo(sx+20,sy-13);x.quadraticCurveTo(sx+4,sy-28,sx-14,sy-14);x.lineTo(sx-16,sy+18);x.lineTo(sx-5,sy+16);x.quadraticCurveTo(sx-4,sy-7,sx+20,sy-13);x.fill();dot('#060505',sx+12,sy-1,3.2,4.2);
  // the co-pilot: chest, fluffy head, snout, nose, tongue, ear in the wind
  var gx=192,gy=-132+b1;dot('#000',gx+6,gy+4,38,34);
  x.fillStyle='#B0662B';x.beginPath();x.moveTo(gx-22,-80);x.quadraticCurveTo(gx-18,-112,gx,-114);x.quadraticCurveTo(gx+18,-110,gx+18,-80);x.closePath();x.fill();
  dot('#DB8C42',gx,gy,19,18);dot('#DB8C42',gx-5,gy-15,11,9);dot('#DB8C42',gx+7,gy-14,9,8);dot('#FF7F8E',gx+20,gy+17,4.6,7);dot('#F6C486',gx+20,gy+5,14,8);
  dot('#7E4116',gx-15,gy+2-fl*.5,16,8,.15+fl*.06);dot('#000',gx+33,gy+1,6,5.4);dot('#060505',gx+9,gy-5,4,4.8);
  // windshield
  lw('#D9CBB5',4.6);x.beginPath();x.moveTo(272,-86);x.lineTo(240,-126);x.stroke();
  // body: one dark shape, one outline
  x.fillStyle='#000';x.fillRect(4,-80,372,80);x.fillStyle='#2f2c35';body();x.fill();lw('#E6DAC6',4.4);body();x.stroke();
  // lights
  x.fillStyle='#FF4A2C';x.fillRect(7,-74,13,12);dot('#FFF6E2',356,-56,10,7);
  // wheels
  [78,300].forEach(function(X){dot('#000',X,-30,40,39);lw('#B9AE9F',5);x.beginPath();x.arc(X,-30,28,0,7);x.stroke();for(i=0;i<5;i++){var a=D*4.6+i*1.2566;lw('#8a8176',3.6);x.beginPath();x.moveTo(X,-30);x.lineTo(X+Math.cos(a)*19,-30+Math.sin(a)*19);x.stroke()}dot('#E6DAC6',X,-30,5)})}
 function step(t){var dt=DR.last?Math.min(.2,Math.max(0,t-DR.last)):0;DR.last=t;DR.t=t;DR.v+=(DR.to-DR.v)*Math.min(1,dt*2.6);DR.d+=dt*DR.v;return DR.v-1}
 function drive(x,w,h,t){var b=step(t),ph=w<620,D=DR.d,i,hz=h;
  // sky
  for(i=0;i<(ph?60:170);i++){var a=rnd(i,5),b=rnd(i*3+2,13),z=rnd(i,31),v=.35+.65*Math.pow(.5+.5*Math.sin(t*(.25+.6*z)+i),2),X=a*w,Y=b*hz*.94;if(z>.955){var L=(ph?9:15)*(.75+.25*v);Y=h*(ph?.035:.045)+b*h*(ph?.03:.05);x.fillStyle='rgba(255,226,182,'+(.55+.45*v)+')';x.beginPath();x.moveTo(X,Y-L*1.5);x.quadraticCurveTo(X,Y,X+L,Y);x.quadraticCurveTo(X,Y,X,Y+L*1.5);x.quadraticCurveTo(X,Y,X-L,Y);x.quadraticCurveTo(X,Y,X,Y-L*1.5);x.fill();x.fillRect(X-3,Y-3,6,6)}else{x.fillStyle='rgba(240,205,165,'+(.3+.6*v)+')';x.fillRect(X,Y,3.4,3.4)}}
  var sh=(t%11)/11*9;if(sh<1){var sx=w*(.2+.5*rnd(Math.floor(t/11),3))+sh*w*.22,sy=hz*(.12+.3*sh),g=x.createLinearGradient(sx-w*.11,sy-hz*.09,sx,sy);g.addColorStop(0,'rgba(255,226,182,0)');g.addColorStop(1,'rgba(255,250,238,'+Math.sin(sh*3.14)+')');x.strokeStyle=g;x.lineWidth=5;x.beginPath();x.moveTo(sx-w*.11,sy-hz*.09);x.lineTo(sx,sy);x.stroke()}
  roadEnd(x,w,h,t,b,ph,D)}
 function roadEnd(x,w,h,t,b,ph,D){var hy=h-(ph?w*.4:w*.165),vx=w*(.5+.03*Math.sin(D*.25)),i;
  for(i=0;i<(ph?90:260);i++){var e=rnd(i,41),q=rnd(i*7+3,19);x.fillStyle=e>.8?'#FFF3DA':e>.35?'#F2A24E':'#D8663A';x.globalAlpha=(.45+.55*(.5+.5*Math.sin(t*(.5+e)+i)));x.fillRect(rnd(i*5+1,23)*w,hy-3-q*q*h*.05,4.6,4.4)}x.globalAlpha=1;
  x.fillStyle='#000';x.fillRect(0,hy,w,h-hy);var H=h-hy,P=function(o,d){var s=1/d;return[vx+(w*.5-vx)*s+o*w*s,hy+H*s]};
  [-.46,.46].forEach(function(k){var p=P(k,1),z=P(k*1.03,1);x.fillStyle='#D9CFBF';poly(x,[vx-1,hy,vx+1,hy,z[0],z[1],p[0],p[1]],1);x.fill()});
  for(i=0;i<14;i++){var d=.8+i*1.1-(D*2.2)%1.1;if(d<.75)continue;var A=P(-.011,d),B=P(.011,d),E=P(.011,d+.5),F=P(-.011,d+.5);x.fillStyle='#FFC04A';poly(x,[A[0],A[1],B[0],B[1],E[0],E[1],F[0],F[1]],1);x.fill()}}
 var PHOTO={'pinball-restoration':['content/images/p7-pinball-restoration/PIN_003.jpg',.5,.6]};
 function start(){G=glyphs();
  load('skyline.jpg').then(function(sky){if(!sky)return;
   var hero=document.querySelector('.skyline');if(hero)new Scene(hero,{img:sky,cell:fine,road:.6,sharp:[.5,1.5],photo:function(x,w,h){cover(sky,innerWidth<=820?.69:.5,.5)(x,w,h)}});
   var road=function(px){return function(x,w,h){var s=Math.max(1.5*w/sky.naturalWidth,1.12*h/sky.naturalHeight),vw=w/s,vh=h/s;x.drawImage(sky,(sky.naturalWidth-vw)*px,sky.naturalHeight-vh,vw,vh,0,0,w,h)}};
   var nx=document.querySelector('a.next.dark');if(nx){var sc=new Scene(el(nx,'road'),{img:sky,cell:big,road:.1,sharp:[0,1.2],speed:.7,photo:road(.3)});['mouseenter','focus'].forEach(function(v){nx.addEventListener(v,function(){sc.o.speed=1.5})});['mouseleave','blur'].forEach(function(v){nx.addEventListener(v,function(){sc.o.speed=.7})})}});
  var sky2=document.querySelector('section.dark[aria-labelledby="proj-h"]');if(sky2){var sp=el(sky2,'sparks');new Scene(sp,{cell:function(){return 4.4},gen:function(x,w,h,t){[[.17,.66,.27],[.47,.34,.2],[.8,.52,.45]].forEach(function(q,i){var X=q[0]*w,Y=q[1]*h,L=q[2]*h*(.93+.07*Math.sin(t*.5+i*2)),W=Math.max(2.2,L*.085);function pt(a,b,c){var g=x.createLinearGradient(X-a,Y-b,X+a,Y+b);g.addColorStop(0,'rgba(226,96,52,.25)');g.addColorStop(.5,'#FFF1DA');g.addColorStop(1,'rgba(226,96,52,.25)');x.fillStyle=g;x.beginPath();x.moveTo(X-a,Y-b);x.quadraticCurveTo(X,Y,X-c*(b?1:0),Y-c*(a?1:0));x.lineTo(X+a,Y+b);x.quadraticCurveTo(X,Y,X+c*(b?1:0),Y+c*(a?1:0));x.closePath();x.fill()}pt(0,L,W);pt(L*.72,0,W);x.fillStyle='#FFF8EC';x.beginPath();x.arc(X,Y,W*1.05,0,7);x.fill()})}})}
  var title=document.querySelector('.bokeh');if(title){var host=el(title.parentElement,'title '+page);
   if(page==='mandarena')new Scene(host,{cell:big,raw:lingo});
   else if(GEN[page])new Scene(host,{cell:big,gen:GEN[page]});
   else if(PHOTO[page])load(PHOTO[page][0]).then(function(m){if(m)new Scene(host,{img:m,cell:big,sharp:[0,.8],photo:cover(m,PHOTO[page][1],PHOTO[page][2])})})}
  var end=document.querySelector('#contact>.dark');if(end){new Scene(el(end,'drive'),{cell:function(W){return W<620?3.9:Math.max(4.4,Math.min(6.4,W/285))},gen:drive});var hi=end.querySelector('#contact-h');['mouseenter','focus'].forEach(function(v){hi.addEventListener(v,function(){if(DR.to===1)DR.hi=DR.t;DR.to=2.6})});['mouseleave','blur'].forEach(function(v){hi.addEventListener(v,function(){DR.to=1})})}
  // homepage: the city lights up row by row from the street, then a window changes now and then
  var city=document.querySelector('.city');if(city){var rows=[].slice.call(city.children),n=rows.length;rows.forEach(function(r,i){r.style.transitionDelay=(n-1-i)*55+'ms'});var lit=[].slice.call(city.querySelectorAll('.c,.d')),seen=false;
   new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(e[0].intersectionRatio>.25)city.classList.add('on')},{threshold:[0,.25]}).observe(city);
   if(!still)setInterval(function(){if(!seen||document.hidden)return;var s=lit[Math.random()*lit.length|0];s.style.opacity=s.style.opacity==='0.25'?'':'0.25'},260)}
  // homepage: every project preview arrives as characters on hover, then settles into the real picture
  if(!still&&matchMedia('(hover:hover)').matches&&innerWidth>820)document.querySelectorAll('.wrow,.site,.bits a').forEach(function(row){var pics=[].map.call(row.querySelectorAll('img'),function(m){return{m:m,src:m.getAttribute('src')}}),tk=0;
   // draw a picture the way the page shows it: same crop, position and backing color
   function place(m,x,w,h){var c=getComputedStyle(m),q=c.objectPosition.split(' ').map(function(v){return parseFloat(v)/100}),nw=m.naturalWidth,nh=m.naturalHeight,k=c.objectFit==='contain'?Math.min(w/nw,h/nh):c.objectFit==='cover'?Math.max(w/nw,h/nh):0,a=k?nw*k:w,b=k?nh*k:h;if(c.backgroundColor!=='rgba(0, 0, 0, 0)'){if(x.globalCompositeOperation==='destination-in')return;x.fillStyle=c.backgroundColor;x.fillRect(0,0,w,h)}x.drawImage(m,(w-a)*(q[0]),(h-b)*(q[1]),a,b)}
   function prep(){pics.forEach(function(p){if(p.f||!p.m.naturalWidth)return;var W=p.m.offsetWidth||200,H=p.m.offsetHeight||150;p.f=[9,5].map(function(cw){var C=Math.ceil(W/cw),R=Math.ceil(H/(cw*1.6)),s=document.createElement('canvas');s.width=C*SX;s.height=R*SY;var x=s.getContext('2d',{willReadFrequently:true});place(p.m,x,s.width,s.height);var o=document.createElement('canvas');o.width=W*2;o.height=H*2;var y=o.getContext('2d');y.fillStyle='#151312';y.fillRect(0,0,W*2,H*2);y.scale(2,2);paint(y,{w:W/C,h:H/R},match(x.getImageData(0,0,s.width,s.height).data,s.width,C,R,false));y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='destination-in';place(p.m,y,W*2,H*2);return o.toDataURL('image/webp',.8)})})}
   function done(){pics.forEach(function(p){p.m.src=p.src})}
   row.addEventListener('mouseenter',function(){var id=++tk;prep();pics.forEach(function(p){if(p.f)p.m.src=p.f[0]});setTimeout(function(){if(id===tk)pics.forEach(function(p){if(p.f)p.m.src=p.f[1]})},190);setTimeout(function(){if(id===tk)done()},460)});
   row.addEventListener('mouseleave',function(){tk++;done()})})}
 (document.fonts&&document.fonts.load?document.fonts.load('800 12px "JetBrains Mono"'):Promise.resolve()).then(start,start);
})();
