/* SAFE 차트 (트레이딩 › 차트) : Lightweight Charts + 자체 그리기 · 트레이딩뷰 배치 */
(function(){
  if(window.SXTVC)return;
  var TT=function(a,b){return typeof T==="function"?T(a,b):a};
  var LSK="safe_tvc_v1";
  var S={sym:null,tf:"D",magnet:1,magMode:1,tool:null,draw:{},ma:{20:1,60:1,120:0,200:0},ind:{},vol:1,ct:"c",grp:{line:"trend"},hideD:0,lockD:0,sc:{log:0,pct:0},rg:null,recent:[],names:{},lay:"1",pan:[],autoY:0,fav:[],at:0,bg:""};
  var IPDEF=function(){return{ma20:{n:20,c:"#EC4899"},ma60:{n:60,c:"#8B5CF6"},ma120:{n:120,c:"#10B981"},ma200:{n:200,c:"#0EA5E9"},bb:{n:20,k:2,c:"#7C8BA1"},rsi:{n:14,c:"#8B5CF6"},macd:{f:12,s:26,g:9},vwap:{c:"#14B8A6"},vp:{n:28},ichi:{a:9,b:26,c:52}}};
  var CDLDEF=function(){return{pc:0,body:1,bu:"#00FF00",bd:"#FF0000",bor:1,ou:"#FFFFFF",od:"#FFFFFF",wick:1,wu:"#FFFFFF",wd:"#FFFFFF"}};
  try{var sv=JSON.parse(LSX.getItem(LSK)||"null");if(sv)Object.assign(S,sv,{tool:null})}catch(e){}
  if(!S.grp)S.grp={line:"trend"};(function(){var d=IPDEF();S.ip=Object.assign(d,S.ip||{});if(!S.ih||typeof S.ih!=="object")S.ih={};if(!S.iscope)S.iscope="all";S.gx=S.gx&&S.gx.ind?S.gx:{ind:S.ind,ma:S.ma,vol:S.vol,ih:S.ih,ip:S.ip}})();if(!S.cdl||typeof S.cdl!=="object")S.cdl=CDLDEF();if(!Array.isArray(S.fav))S.fav=[];if(!S.ind||typeof S.ind!=="object")S.ind={};if(!Array.isArray(S.recent))S.recent=[];if(!S.names)S.names={};if(!S.sc)S.sc={log:0,pct:0};if(!S.magMode)S.magMode=1;
  var save=function(){if(typeof cur!=="undefined"&&cur){cur.cfg.sym=S.sym;cur.cfg.tf=S.tf;cur.cfg.ct=S.ct;cur.cfg.rg=S.rg;cur.cfg.sc=S.sc}try{LSX.setItem(LSK,JSON.stringify({sym:S.sym,tf:S.tf,magnet:S.magnet,magMode:S.magMode,draw:S.draw,ma:S.ma,ind:S.ind,autoY:S.autoY,vol:S.vol,ct:S.ct,grp:S.grp,hideD:S.hideD,lockD:S.lockD,sc:S.sc,rg:S.rg,recent:S.recent,names:S.names,lay:S.lay,pan:PN.length?PN.map(function(P){return P.cfg}):S.pan,defFib:S.defFib||null,defRay:S.defRay||null,fav:S.fav,lgFold:S.lgFold||0,cdl:S.cdl,ih:S.ih,ip:S.ip,iscope:S.iscope,gx:S.iscope==="each"?S.gx:{ind:S.ind,ma:S.ma,vol:S.vol,ih:S.ih,ip:S.ip},bg:S.bg||"",at:S.at=Date.now()}))}catch(e){}srvPush()};
  var FLV=[[0,"#787B86",1],[0.236,"#F23645",1],[0.382,"#FF9800",1],[0.5,"#4CAF50",1],[0.618,"#089981",1],[0.786,"#00BCD4",1],[1,"#787B86",1],[1.618,"#2962FF",1],[2.618,"#F23645",1],[3.618,"#9C27B0",1],[4.236,"#E91E63",1],[1.272,"#F7C97E",0],[1.414,"#F2A1A8",0],[2.272,"#F7C97E",0],[2.414,"#A3D3A0",0],[2,"#7FCBB8",0],[3,"#7ADCE4",0],[3.272,"#B4B4B4",0],[3.414,"#8EA9F6",0],[4,"#F29BA8",0],[4.272,"#C690D4",0],[4.414,"#F08CB0",0],[4.618,"#F7C97E",0],[4.764,"#7FCBB8",0]];
  var FIBDEF=function(){return{lw:1,ls:0,extL:1,extR:1,lv:FLV.map(function(x){return{v:x[0],c:x[1],on:x[2]}}),one:"",bg:1,bgA:20,price:1,lvl:1,lvm:"v",labH:"l",labV:"m",fs:12}};
  var RAYDEF=function(){return{c:"",lw:2,ls:0}};
  var NPT={trend:2,ray:2,hline:1,vline:1,fibch:3};
  var NM={trend:["추세선","Trend line"],ray:["레이","Ray"],hline:["수평선","Horizontal line"],vline:["수직선","Vertical line"],fibch:["피보나치 채널","Fib channel"]};
  var nm=function(t){var x=NM[t]||[t,t];return TT(x[0],x[1])};
  var stOf=function(d){if(!d.st)d.st=JSON.parse(JSON.stringify(d.type==="fibch"?(S.defFib||FIBDEF()):(S.defRay||RAYDEF())));return d.st};
  var DASH=function(ls,w){return ls===1?[6,4]:ls===2?[Math.max(1,w),3]:[]};
  var root,card,chart,cs,vs,maS={},data=[],times=[],sym=null,curSym=null,prim=null,sel=null,place=null,drag=null,hover=null,HIST={},PN=[],cur=null,pel=null,ACT=null;
  function stash(){if(!cur)return;cur.chart=chart;cur.cs=cs;cur.vs=vs;cur.maS=maS;cur.data=data;cur.times=times;cur.sym=sym;cur.prim=prim;cur.sel=sel;cur.place=place;cur.drag=drag;cur.hover=hover;cur.cfg.sym=S.sym;cur.cfg.tf=S.tf;cur.cfg.ct=S.ct;cur.cfg.rg=S.rg;cur.cfg.sc=S.sc;if(S.iscope==="each")cur.cfg.ix={ind:S.ind,ma:S.ma,vol:S.vol,ih:S.ih,ip:S.ip}}
  function use(P){if(!P||P===cur)return;stash();cur=P;pel=P.el;chart=P.chart||null;cs=P.cs||null;vs=P.vs||null;maS=P.maS||{};data=P.data||[];times=P.times||[];sym=P.sym||null;prim=P.prim||null;sel=P.sel||null;place=P.place||null;drag=P.drag||null;hover=P.hover||null;S.sym=P.cfg.sym;S.tf=P.cfg.tf;S.ct=P.cfg.ct;S.rg=P.cfg.rg;S.sc=P.cfg.sc||(P.cfg.sc={log:0,pct:0});ixLoad(P)}
  var clone=function(o){return JSON.parse(JSON.stringify(o))};
  function ixLoad(P){var X;if(S.iscope==="each"){if(!P.cfg.ix)P.cfg.ix=clone(S.gx);X=P.cfg.ix}else X=S.gx;S.ind=X.ind||(X.ind={});S.ma=X.ma||(X.ma={});S.vol=X.vol;S.ih=X.ih||(X.ih={});S.ip=Object.assign(IPDEF(),X.ip||{});X.ip=S.ip}
  function scopeSet(m){if(m===S.iscope)return;if(m==="each"){S.gx={ind:S.ind,ma:S.ma,vol:S.vol,ih:S.ih,ip:S.ip};PN.forEach(function(P){P.cfg.ix=clone(S.gx)})}else{var src=ACT&&ACT.cfg.ix||{ind:S.ind,ma:S.ma,vol:S.vol,ih:S.ih,ip:S.ip};S.gx=clone(src);PN.forEach(function(P){delete P.cfg.ix})}S.iscope=m;var a0=ACT||cur;PN.forEach(function(P){cur===P&&(cur=null);use(P);if(chart&&data.length)paint()});if(a0){cur=null;use(a0)}save();tbUi()}
  var won=function(k){var hid=S.ih&&S.ih[k];if(/^ma\d+$/.test(k))return!!(S.ma&&S.ma[k.slice(2)])&&!hid;if(k==="vol")return!!S.vol&&!hid;return!!(S.ind&&S.ind[k])&&!hid};
  var has=function(k){if(/^ma\d+$/.test(k))return!!(S.ma&&S.ma[k.slice(2)]);if(k==="vol")return!!S.vol;return!!(S.ind&&S.ind[k])};
  function inP(P,f){var pv=cur;use(P);try{return f()}finally{if(pv)use(pv)}}
  var css=function(n,d){var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||d};
  var lum=function(h){var m=/^#?([0-9a-f]{6})$/i.exec(h||"");if(!m)return null;var n=parseInt(m[1],16);return(.299*(n>>16&255)+.587*(n>>8&255)+.114*(n&255))/255};
  var col=function(){var dk=document.documentElement.getAttribute("data-theme")==="dark",bb=document.documentElement.getAttribute("data-skin")==="bb",K=S.cdl||CDLDEF(),L0=S.bg?lum(S.bg):null;if(L0!=null){var lt=L0>.55;return{dk:!lt,bb:false,lt:lt,bgc:S.bg,up:K.bu,dn:K.bd,tx:lt?"#131722":"#d1d4dc",sub:lt?"#5d6170":"#8a91a5",grid:lt?"rgba(20,30,60,.07)":"rgba(255,255,255,.06)",bd:lt?"rgba(20,30,60,.16)":"rgba(255,255,255,.14)",pri:bb?"#fb8b1e":css("--primary","#3651c9"),font:getComputedStyle(document.body).fontFamily}}return{dk:dk,bb:bb,up:K.bu,dn:K.bd,tx:bb?"#e6e6e6":css("--text",dk?"#e8ebf2":"#1f2533"),sub:css("--text-sub",dk?"#9aa3b5":"#6b7280"),grid:dk||bb?"rgba(255,255,255,.06)":"rgba(20,30,60,.06)",bd:dk||bb?"rgba(255,255,255,.14)":"rgba(20,30,60,.14)",pri:bb?"#fb8b1e":css("--primary","#3651c9"),font:getComputedStyle(document.body).fontFamily}};
  /* ---------- data ---------- */
  var isCx=function(s){return/-USD$/.test(String(s||""))};var OFF=function(s){return isCx(s)?0:/\.(KS|KQ)$/.test(s)?9*3600:-5*3600};
  async function fetchBars1(s,iv){var d=await edgeCall("deriv-data",{action:"intra",code:s,iv:iv});return(d&&d.bars||[]).filter(function(b){return b&&b.c>0})}
  var DOK=null;async function fetchBars(s,iv){if(iv==="1d"){if(DOK!==false){var B=[];try{B=await fetchBars1(s,"1d")}catch(e){}if(B.length){DOK=true;try{var off=OFF(s),dk=function(t){return new Date(t+off*1e3).toISOString().slice(0,10)},ld=dk(B[B.length-1].t),H=await fetchBars1(s,"1h");B=B.concat(H.filter(function(h){return dk(h.t)>ld}))}catch(e){}return B}if(DOK===null)DOK=false}return fetchBars1(s,"1h")}return fetchBars1(s,iv)}
  function aggDaily(B,s){var off=OFF(s),m={},out=[];B.forEach(function(b){var k=new Date(b.t+off*1e3).toISOString().slice(0,10),x=m[k];if(!x){x=m[k]={time:k,open:b.o,high:b.h,low:b.l,close:b.c,vol:b.vol||0};out.push(x)}else{x.high=Math.max(x.high,b.h);x.low=Math.min(x.low,b.l);x.close=b.c;x.vol+=b.vol||0}});return out}
  function aggWeekly(D){var out=[],cur=null;D.forEach(function(b){var d=new Date(b.time+"T00:00:00Z"),wd=(d.getUTCDay()+6)%7,mon=new Date(d.getTime()-wd*864e5).toISOString().slice(0,10);if(!cur||cur.time!==mon){cur={time:mon,open:b.open,high:b.high,low:b.low,close:b.close,vol:b.vol};out.push(cur)}else{cur.high=Math.max(cur.high,b.high);cur.low=Math.min(cur.low,b.low);cur.close=b.close;cur.vol+=b.vol}});return out}
  async function load(q){q=String(q||"").trim().toUpperCase();if(!q)return;var cands=/^\d{6}$/.test(q)?[q+".KS",q+".KQ"]:[q];var tf=S.tf,iv={"1":"1m","5":"5m","15":"15m","60":"1h","D":"1d","W":"1d"}[tf]||"1h",B=[],s=null;
    for(var i=0;i<cands.length;i++){try{B=await fetchBars(cands[i],iv)}catch(e){B=[]}if(B.length){s=cands[i];break}}
    if(!B.length)throw new Error(TT("시세를 받지 못했습니다","No price data"));
    return{out:build(B,s,tf),s:s,q:q}}
  function build(B,s,tf){var off=OFF(s),out;
    if(tf==="D")out=aggDaily(B,s);else if(tf==="W")out=aggWeekly(aggDaily(B,s));else out=B.map(function(b){return{time:Math.round(b.t/1e3)+off,open:b.o,high:b.h,low:b.l,close:b.c,vol:b.vol||0}});
    var seen={};out=out.filter(function(b){var k=String(b.time);if(seen[k])return false;seen[k]=1;return true});
    return out}
  /* time <-> logical */
  var tnum=function(t){return typeof t==="string"?Date.parse(t+"T00:00:00Z")/1e3:t};
  function t2l(t){var n=times.length;if(!n)return 0;if(t<=times[0])return(t-times[0])/Math.max(1,times[1]-times[0]||1);if(t>=times[n-1]){var step=n>1?times[n-1]-times[n-2]:86400;return n-1+(t-times[n-1])/(step||86400)}var lo=0,hi=n-1;while(hi-lo>1){var m=(lo+hi)>>1;if(times[m]<=t)lo=m;else hi=m}return lo+(t-times[lo])/Math.max(1,times[hi]-times[lo])}
  function l2t(l){var n=times.length;if(!n)return 0;if(l<=0)return times[0]+l*(n>1?times[1]-times[0]:86400);if(l>=n-1)return times[n-1]+(l-(n-1))*(n>1?times[n-1]-times[n-2]:86400);var i=Math.floor(l),f=l-i;return times[i]+f*(times[i+1]-times[i])}
  var X=function(l){return chart.timeScale().logicalToCoordinate(l)},Yp=function(p){return cs.priceToCoordinate(p)};
  var draws=function(){return S.draw[sym]=S.draw[sym]||[]};
  /* undo / redo */
  var hs=function(){return HIST[sym]=HIST[sym]||{u:[],r:[]}};
  var snapH=function(pre){var h=hs();h.u.push(pre!=null?pre:JSON.stringify(draws()));if(h.u.length>60)h.u.shift();h.r=[]};
  function undo(){var h=hs();if(!h.u.length)return;h.r.push(JSON.stringify(draws()));S.draw[sym]=JSON.parse(h.u.pop());sel=null;save();redraw();tbUi()}
  function redo(){var h=hs();if(!h.r.length)return;h.u.push(JSON.stringify(draws()));S.draw[sym]=JSON.parse(h.r.pop());sel=null;save();redraw();tbUi()}
  /* ---------- geometry ---------- */
  function px(pt){return{x:X(t2l(pt.t)),y:Yp(pt.p)}}
  function fibLines(d){var a=px(d.pts[0]),b=px(d.pts[1]);if(!d.pts[2])return[];var st=stOf(d),c=d.pts[2],lc=t2l(c.t),la=t2l(d.pts[0].t),lb=t2l(d.pts[1].t),base=lb===la?d.pts[0].p:d.pts[0].p+(d.pts[1].p-d.pts[0].p)*(lc-la)/(lb-la),off=c.p-base;
    return st.lv.filter(function(x){return x.on&&isFinite(+x.v)}).sort(function(x,y){return x.v-y.v}).map(function(f){return{k:+f.v,c:st.one||f.c,a:{x:a.x,y:Yp(d.pts[0].p+off*f.v)},b:{x:b.x,y:Yp(d.pts[1].p+off*f.v)}}})}
  function span(a,b,W,eL,eR){if(a.x==null||b.x==null||a.y==null||b.y==null)return null;var L=a.x<=b.x?a:b,Rr=a.x<=b.x?b:a,dx=Rr.x-L.x,m=dx?(Rr.y-L.y)/dx:0;var s0=eL&&dx?{x:0,y:L.y-m*L.x}:L,e0=eR&&dx?{x:W,y:L.y+m*(W-L.x)}:Rr;return[s0,e0]}
  function extend(a,b,w){if(a.x==null||b.x==null||a.y==null||b.y==null)return null;var dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)<1e-6)return{x:a.x,y:dy>0?99999:-99999};var t=(w-a.x)/dx;if(t<1)t=1;return{x:a.x+dx*t,y:a.y+dy*t}}
  function segDist(p,a,b){var dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy,t=l2?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l2)):0;var x=a.x+t*dx,y=a.y+t*dy;return Math.hypot(p.x-x,p.y-y)}
  function hit(p){if(S.hideD||S.lockD)return null;var W=chart.paneSize(0).width,ds=draws(),best=null;
    for(var i=ds.length-1;i>=0;i--){var d=ds[i];if(d.hid)continue;var P=d.pts.map(px);for(var k=0;k<P.length;k++){if(P[k].x!=null&&P[k].y!=null&&Math.hypot(p.x-P[k].x,p.y-P[k].y)<=7)return{d:d,h:k}}
      if(d.type==="ray"){var e=extend(P[0],P[1],W);if(e&&segDist(p,P[0],e)<=5)best=best||{d:d,h:-1}}
      else if(d.type==="trend"){if(P[1]&&P[1].x!=null&&segDist(p,P[0],P[1])<=5)best=best||{d:d,h:-1}}
      else if(d.type==="hline"){if(P[0].y!=null&&Math.abs(p.y-P[0].y)<=5)best=best||{d:d,h:-1}}
      else if(d.type==="vline"){if(P[0].x!=null&&Math.abs(p.x-P[0].x)<=5)best=best||{d:d,h:-1}}
      else if(d.type==="fibch"&&d.pts.length===3){var st=stOf(d);fibLines(d).forEach(function(L){var sg=span(L.a,L.b,W,st.extL,st.extR);if(sg&&segDist(p,sg[0],sg[1])<=5)best=best||{d:d,h:-1}})}}
    return best}
  /* magnet */
  function snap(x,y){var l=chart.timeScale().coordinateToLogical(x),p=cs.coordinateToPrice(y);if(l==null||p==null)return null;var t;
    if(S.magnet){var i=Math.round(l);if(i>=0&&i<data.length){var b=data[i],best=null,bd=1e9;[b.open,b.high,b.low,b.close].forEach(function(v){var dy=Math.abs(Yp(v)-y);if(dy<bd){bd=dy;best=v}});t=times[i];var yH=Yp(b.high),yL=Yp(b.low),inC=yH!=null&&yL!=null&&y>=Math.min(yH,yL)-24&&y<=Math.max(yH,yL)+24;if(S.magnet===2||inC||bd<=48)p=best}else t=l2t(Math.round(l))}
    else t=l2t(l);return{t:t,p:p}}
  /* ---------- primitive (draws inside chart) ---------- */
  function Prim(){var self=this;this.req=null;this.attached=function(o){self.req=o.requestUpdate};this.detached=function(){};this.updateAllViews=function(){};
    this.paneViews=function(){return[{zOrder:function(){return"top"},renderer:function(){return{draw:function(target){target.useMediaCoordinateSpace(function(sc){if(self.P)inP(self.P,function(){render(sc.context,sc.mediaSize.width,sc.mediaSize.height)});else render(sc.context,sc.mediaSize.width,sc.mediaSize.height)})}}}}]};
    this.priceAxisViews=function(){var P=self.P;return[{coordinate:function(){var c=cdOf(P);return c?c.y:-100},text:function(){var c=cdOf(P);return c?c.t:""},textColor:function(){return"#ffffff"},backColor:function(){var c=cdOf(P);return c?c.c:"transparent"},visible:function(){return!!cdOf(P)},tickVisible:function(){return false}}]}}
  function sessClose(s,nowS){if(isCx(s))return Math.floor(nowS/86400)*86400+86400;var d=new Date(nowS*1e3),day=d.getUTCDay();if(day===0||day===6)return null;var base=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())/1e3,kr=/\.(KS|KQ)$/.test(s),op=base+(kr?9*3600:9.5*3600),cl=base+(kr?15.5*3600:16*3600);return nowS>=op&&nowS<cl?cl:null}
  function cdOf(P){if(!P||!P.data||!P.data.length||!P.cs||!P.sym)return null;var tf=P.cfg.tf,b=P.data[P.data.length-1],nowS=Date.now()/1e3+OFF(P.sym),end;
    if(tf==="D"||tf==="W"){end=sessClose(P.sym,nowS)}else{var st=tnum(b.time),len=(+tf)*60;end=st+len;if(end<=nowS||end-nowS>len)end=null;if(end&&!sessClose(P.sym,nowS))end=null}
    if(!end)return null;var r=Math.max(0,Math.round(end-nowS)),h=Math.floor(r/3600),m=Math.floor(r%3600/60),sc=r%60,t=(h?h+":"+("0"+m).slice(-2):("0"+m).slice(-2))+":"+("0"+sc).slice(-2);
    var y=P.cs.priceToCoordinate(b.close);if(y==null)return null;var C=col(),pv=P.data.length>1?P.data[P.data.length-2].close:b.open;return{y:y+19,t:t,c:b.close>=pv?C.up:C.dn}}
  var redraw=function(){PN.forEach(function(P){var pr=P===cur?prim:P.prim;if(pr&&pr.req)pr.req()});if(prim&&prim.req)prim.req();flUi()};
  function line(ctx,a,b,c,w,dash){ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=w||1.5;ctx.setLineDash(dash||[]);ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([])}
  function handle(ctx,p,on){if(p.x==null||p.y==null)return;ctx.beginPath();ctx.arc(p.x,p.y,on?5:4,0,Math.PI*2);ctx.fillStyle=col().dk||col().bb?"#11141c":"#ffffff";ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=col().pri;ctx.stroke()}
  function hexA(h,a){var m=/^#?([0-9a-f]{6})$/i.exec(h);if(!m)return h;var n=parseInt(m[1],16);return"rgba("+(n>>16&255)+","+(n>>8&255)+","+(n&255)+","+a+")"}
  function render(ctx,W,H){try{indDraw(ctx,W,H)}catch(e){}var C=col(),list=S.hideD?[]:draws().filter(function(d){return!d.hid||d===sel});if(place&&place.d)list.push(place.d);
    list.forEach(function(d){ctx.globalAlpha=d.hid?.3:1;var isSel=sel===d||place&&place.d===d,isHov=hover&&hover.d===d,P=d.pts.map(px);if(P.some(function(q){return q.x==null||q.y==null}))return;
      var hl=function(){if(isSel||isHov)P.forEach(function(p,k){handle(ctx,p,hover&&hover.d===d&&hover.h===k)})};
      if(d.type==="ray"||d.type==="trend"||d.type==="hline"||d.type==="vline"){var rs=stOf(d),c=rs.c||d.c||C.pri,lw=(rs.lw||2)+(isSel||isHov?.5:0),ds=DASH(rs.ls,rs.lw);
        if(d.type==="hline"){line(ctx,{x:0,y:P[0].y},{x:W,y:P[0].y},c,lw,ds);ctx.font="600 11px "+C.font;var tx=fmtP(d.pts[0].p),tw=ctx.measureText(tx).width;ctx.fillStyle=c;ctx.fillRect(W-tw-10,P[0].y-9,tw+8,18);ctx.fillStyle="#fff";ctx.textBaseline="middle";ctx.fillText(tx,W-tw-6,P[0].y);ctx.textBaseline="alphabetic";hl();return}
        if(d.type==="vline"){line(ctx,{x:P[0].x,y:0},{x:P[0].x,y:H},c,lw,ds);hl();return}
        if(P.length<2){handle(ctx,P[0],1);return}
        if(d.type==="ray"){var e=extend(P[0],P[1],W);if(e)line(ctx,P[0],e,c,lw,ds)}else line(ctx,P[0],P[1],c,lw,ds);hl()}
      else if(d.type==="fibch"){if(P.length<2){handle(ctx,P[0],1);return}if(P.length===2){line(ctx,P[0],P[1],C.sub,1.2,[4,3]);P.forEach(function(p){handle(ctx,p)});return}
        var st=stOf(d),L=fibLines(d),SG=L.map(function(x){return span(x.a,x.b,W,st.extL,st.extR)});
        if(st.bg)for(var i=0;i<L.length-1;i++){var A=SG[i],B=SG[i+1];if(!A||!B)continue;ctx.beginPath();ctx.moveTo(A[0].x,A[0].y);ctx.lineTo(A[1].x,A[1].y);ctx.lineTo(B[1].x,B[1].y);ctx.lineTo(B[0].x,B[0].y);ctx.closePath();ctx.fillStyle=hexA(L[i+1].c,(st.bgA||0)/100*.6);ctx.fill()}
        L.forEach(function(x,i){if(SG[i])line(ctx,SG[i][0],SG[i][1],x.c,st.lw||1,DASH(st.ls,st.lw))});
        if(st.lvl||st.price){ctx.font="500 "+(st.fs||12)+"px "+C.font;var used=[];L.forEach(function(x,i){var g=SG[i];if(!g)return;var fx=st.labH==="r"?g[1].x-4:st.labH==="c"?(g[0].x+g[1].x)/2:g[0].x+4,fy=g[0].y+(g[1].y-g[0].y)*((fx-g[0].x)/((g[1].x-g[0].x)||1));
          var txt=(st.lvl?(st.lvm==="p"?(+(x.k*100).toFixed(1))+"%":String(x.k)):"");var pr=cs.coordinateToPrice(fy);if(st.price&&pr!=null)txt+=(txt?" ":"")+"("+fmtP(pr)+")";if(!txt)return;
          var yy=st.labV==="t"?fy-3:st.labV==="b"?fy+3:fy;if(used.some(function(v){return Math.abs(v-yy)<(st.fs||12)*.9}))return;used.push(yy);
          ctx.textAlign=st.labH==="r"?"right":st.labH==="c"?"center":"left";ctx.textBaseline=st.labV==="t"?"bottom":st.labV==="b"?"top":"middle";
          if(st.labV==="m"){var tw=ctx.measureText(txt).width,bx=ctx.textAlign==="left"?fx-2:ctx.textAlign==="right"?fx-tw-2:fx-tw/2-2;ctx.fillStyle=C.dk||C.bb?"rgba(17,20,28,.85)":"rgba(255,255,255,.85)";ctx.fillRect(bx,yy-(st.fs||12)/2-1,tw+4,(st.fs||12)+2)}
          ctx.fillStyle=x.c;ctx.fillText(txt,fx,yy)});ctx.textAlign="left";ctx.textBaseline="alphabetic"}
        hl()}});
    ctx.globalAlpha=1;if(S.tool&&!place&&cur&&cur.ghost&&S.magnet){var g0=cur.ghost;ctx.beginPath();ctx.arc(g0.x,g0.y,3.5,0,Math.PI*2);ctx.fillStyle=C.pri;ctx.fill()}if(place&&place.ghost&&S.magnet){var g=place.ghost;ctx.beginPath();ctx.arc(g.x,g.y,3,0,Math.PI*2);ctx.fillStyle=C.pri;ctx.fill()}}
  var fmtP=function(v){if(v===0)return"0";var a=Math.abs(v);return a>=1000?Math.round(v).toLocaleString():a>=10?v.toFixed(2):v.toFixed(3)};
  /* ---------- interaction ---------- */
  function rel(e,box){var r=box.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
  function inPane(p){var s=chart.paneSize(0);return p.x>=0&&p.y>=0&&p.x<=s.width&&p.y<=s.height}
  function lock(on){chart.applyOptions({handleScroll:!on,handleScale:!on})}
  function finish(){snapH();draws().push(place.d);sel=place.d;place=null;setTool(null);lock(false);save()}
  function bindEvents(box,PP){
    box.addEventListener("wheel",function(e){use(PP);if(!chart||!cs)return;var p=rel(e,box),w=chart.paneSize(0).width,h=chart.paneSize(0).height;if(p.x<=w||p.y>h)return;e.preventDefault();e.stopPropagation();
      if(S.sc&&S.sc.log)return;var ps=cs.priceScale(),r=ps.getVisibleRange();if(!r||!isFinite(r.from)||!isFinite(r.to)||r.to<=r.from)return;var f=Math.min(1.6,Math.max(.6,Math.pow(1.0018,e.deltaY))),fr=Math.min(1,Math.max(0,p.y/h)),pc=r.to-(r.to-r.from)*fr,nf=pc-(pc-r.from)*f,nt=pc+(r.to-pc)*f;if(!isFinite(nf)||!isFinite(nt)||nt-nf<=0)return;ps.setAutoScale(false);ps.setVisibleRange({from:nf,to:nt});viewSoon(PP)},{passive:false,capture:true});
    box.addEventListener("pointerdown",function(e){use(PP);if(e.button!==0)return;var p=rel(e,box);if(!inPane(p))return;
      if(S.tool){e.preventDefault();e.stopPropagation();var sp=snap(p.x,p.y);if(!sp)return;
        if(!place){var n=NPT[S.tool]||2,d={id:Date.now(),type:S.tool,pts:[sp]};if(n>1)d.pts.push({t:sp.t,p:sp.p});place={d:d,n:n,k:1};if(n===1){finish();redraw();return}lock(true)}
        else{place.d.pts[place.k]=sp;if(place.k+1<place.n){place.k++;place.d.pts.push({t:sp.t,p:sp.p})}else finish()}
        redraw();return}
      var h=hit(p);if(h&&h.d.lk){e.preventDefault();e.stopPropagation();sel=h.d;redraw();tbUi();hint(TT("잠긴 그림이에요 · 위 막대의 자물쇠로 풀 수 있어요","Locked · unlock from the toolbar"))}else if(h){e.preventDefault();e.stopPropagation();sel=h.d;drag={d:h.d,h:h.h,start:snap(p.x,p.y),pre:JSON.stringify(draws()),orig:h.d.pts.map(function(q){return{t:q.t,p:q.p}})};lock(true);try{box.setPointerCapture(e.pointerId)}catch(x){}redraw();tbUi()}
      else if(sel){sel=null;redraw();tbUi()}},true);
    box.addEventListener("pointermove",function(e){use(PP);var p=rel(e,box);try{var nv=PP.el.querySelector(".tvc-nav"),ph=box.clientHeight-28;if(nv)nv.classList.toggle("on",!S.tool&&!place&&!drag&&p.y>ph-80&&p.y<=ph+4)}catch(x){}
      if(place){var sp=snap(p.x,p.y);if(sp){place.d.pts[place.k]=sp;place.ghost=px(sp)}redraw();return}
      if(S.tool){var sg=inPane(p)?snap(p.x,p.y):null;PP.ghost=sg?px(sg):null;box.style.cursor="crosshair";redraw();return}
      if(drag){var sp2=snap(p.x,p.y);if(!sp2||!drag.start)return;if(drag.h>=0){drag.d.pts[drag.h]=sp2}else{var dl=t2l(sp2.t)-t2l(drag.start.t),dp=sp2.p-drag.start.p;drag.d.pts=drag.orig.map(function(q){return{t:l2t(t2l(q.t)+dl),p:q.p+dp}})}drag.moved=1;redraw();return}
      if(!inPane(p)){if(hover){hover=null;redraw()}return}var h=hit(p),was=hover;hover=h;box.style.cursor=S.tool?"crosshair":h?(h.d.lk?"pointer":h.h>=0?"move":"pointer"):"";if((was&&was.d)!==(h&&h.d)||(was&&was.h)!==(h&&h.h))redraw()},true);
    var up=function(){use(PP);viewSoon(PP);if(drag){if(drag.moved)snapH(drag.pre);drag=null;lock(false);save();redraw()}};box.addEventListener("pointerup",up,true);box.addEventListener("pointercancel",up,true);
    box.addEventListener("mousedown",function(e){if(S.tool||drag)e.stopPropagation()},true);
    box.addEventListener("contextmenu",function(e){use(PP);if(place||S.tool){e.preventDefault();e.stopPropagation();place=null;lock(false);setTool(null);hint(TT("그리기를 취소했어요","Drawing cancelled"))}},true);
    box.addEventListener("dblclick",function(e){use(PP);var p=rel(e,box);if(chart&&p.x>chart.paneSize(0).width){try{chart.priceScale("right").setAutoScale(true)}catch(x){}frz();return}if(!inPane(p)||S.tool)return;var h=hit(p);if(h){e.preventDefault();e.stopPropagation();sel=h.d;redraw();tbUi();dlg(h.d)}},true);
  }
  function delSel(){if(!sel)return;var a=draws(),i=a.indexOf(sel);if(i>=0){snapH();a.splice(i,1)}sel=null;save();redraw();tbUi()}
  function key(e){if(!root||!root.offsetParent||document.getElementById("tvcDlg")||document.getElementById("tvcSD")||document.getElementById("tvcCfg"))return;if(ACT)use(ACT);if(/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||""))return;
    var k=(e.key||"").toLowerCase();
    if((e.ctrlKey||e.metaKey)&&k==="z"){e.preventDefault();if(e.shiftKey)redo();else undo();return}
    if((e.ctrlKey||e.metaKey)&&k==="y"){e.preventDefault();redo();return}
    if(e.altKey&&!e.ctrlKey&&k==="r"){e.preventDefault();resetView();return}if(e.altKey&&!e.ctrlKey){var m={t:"trend",h:"hline",v:"vline"}[k];if(m){e.preventDefault();if(m==="trend"||m==="hline"||m==="vline")S.grp.line=m;setTool(m);return}}
    if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^[a-z0-9가-힣]$/i.test(e.key||"")){e.preventDefault();sdOpen(e.key);return}
    if(e.key==="Escape"){if(place){place=null;lock(false)}setTool(null);sel=null;menuClose();redraw();tbUi()}
    if((e.key==="Delete"||e.key==="Backspace")&&sel){delSel();e.preventDefault()}}
  function chMode(){PN.forEach(function(P){var c=P===cur?chart:P.chart;try{if(c)c.applyOptions({crosshair:{mode:S.tool&&S.magnet?3:0}})}catch(e){}if(!S.tool)P.ghost=null})}
  function setTool(t){S.tool=t;place=null;setTimeout(chMode,0);if(t&&S.hideD){S.hideD=0;save()}if(chart)lock(false);tbUi();if(root)root.querySelectorAll(".tvc-ch").forEach(function(x){x.style.cursor=t?"crosshair":""});redraw()}
  /* ---------- UI ---------- */
  var sv=function(p,f){return'<svg viewBox="0 0 28 28" fill="'+(f||"none")+'" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">'+p+"</svg>"};
  var ICON={cur:sv('<path d="M14 4v8M14 16v8M4 14h8M16 14h8"/>'),
    trend:sv('<circle cx="7" cy="21" r="2"/><circle cx="21" cy="7" r="2"/><path d="M8.5 19.5l11-11"/>'),
    ray:sv('<circle cx="7" cy="21" r="2"/><circle cx="15" cy="13" r="2"/><path d="M8.5 19.5l5-5M16.5 11.5l7-7"/>'),
    hline:sv('<path d="M3 14h8M17 14h8"/><circle cx="14" cy="14" r="2"/>'),
    vline:sv('<path d="M14 3v8M14 17v8"/><circle cx="14" cy="14" r="2"/>'),
    fibch:sv('<path d="M4 20L20 6M8 24L24 10M4 14L14 5"/><circle cx="4" cy="20" r="1.6"/>'),
    mag:sv('<path d="M8 6v8a6 6 0 0012 0V6"/><path d="M8 10h4M16 10h4"/>'),
    lock:sv('<rect x="8" y="13" width="12" height="10" rx="1.5"/><path d="M10.5 13V10a3.5 3.5 0 017 0v3"/>'),
    unlock:sv('<rect x="8" y="13" width="12" height="10" rx="1.5"/><path d="M10.5 13V10a3.5 3.5 0 016.6-1.6"/>'),
    eye:sv('<path d="M3.5 14S7.5 7.5 14 7.5 24.5 14 24.5 14 20.5 20.5 14 20.5 3.5 14 3.5 14z"/><circle cx="14" cy="14" r="3"/>'),
    eyeoff:sv('<path d="M3.5 14S7.5 7.5 14 7.5 24.5 14 24.5 14 20.5 20.5 14 20.5 3.5 14 3.5 14z"/><circle cx="14" cy="14" r="3"/><path d="M5 23L23 5"/>'),
    del:sv('<path d="M6 9h16M11 9V6h6v3M8 9l1 14h10l1-14"/>'),
    gear:sv('<circle cx="14" cy="14" r="3.2"/><path d="M14 4.5v2.6M14 20.9v2.6M4.5 14h2.6M20.9 14h2.6M7.3 7.3l1.8 1.8M18.9 18.9l1.8 1.8M7.3 20.7l1.8-1.8M18.9 9.1l1.8-1.8"/>'),
    srch:sv('<circle cx="12.5" cy="12.5" r="6"/><path d="M17 17l5 5"/>'),
    h:sv('<path d="M10 5v4M10 19v4M18 3v5M18 18v4"/><rect x="7.5" y="9" width="5" height="10" rx=".6"/><rect x="15.5" y="8" width="5" height="10" rx=".6"/>'),
    ha:sv('<path d="M10 4v5M10 19v4M18 3v5M18 18v5"/><rect x="7.5" y="9" width="5" height="10" rx="2.5"/><rect x="15.5" y="8" width="5" height="10" rx="2.5" fill="currentColor"/>'),
    c:sv('<path d="M10 5v4M10 19v4M18 3v5M18 18v4"/><rect x="7.5" y="9" width="5" height="10" rx=".6"/><rect x="15.5" y="8" width="5" height="10" rx=".6" fill="currentColor"/>'),
    b:sv('<path d="M10 5v18M7 9h3M10 19h3M18 4v18M15 15h3M18 7h3"/>'),
    l:sv('<path d="M4 20l6-7 5 4 9-11"/>'),
    a:sv('<path d="M4 20l6-7 5 4 9-11"/><path d="M4 24V20l6-7 5 4 9-11v18z" fill="currentColor" stroke="none" opacity=".25"/>'),
    ind:sv('<path d="M4 21c3-9 6-12 9-6s6 3 11-9"/><path d="M4 24h20"/>'),
    undo:sv('<path d="M9 10H17a5 5 0 010 10h-5"/><path d="M12 6L8 10l4 4"/>'),
    redo:sv('<path d="M19 10H11a5 5 0 000 10h5"/><path d="M16 6l4 4-4 4"/>'),
    shot:sv('<rect x="4" y="8" width="20" height="14" rx="2"/><circle cx="14" cy="15" r="4"/><path d="M10 8l1.5-2.5h5L18 8"/>'),
    fs:sv('<path d="M5 10V5h5M18 5h5v5M23 18v5h-5M10 23H5v-5"/>'),
    dn:'<svg viewBox="0 0 10 10" class="tvc-dn"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
    lay:sv('<rect x="4" y="5" width="20" height="18" rx="1.5"/><path d="M14 5v18M4 14h20"/>'),
    ar:'<svg viewBox="0 0 6 10"><path d="M1.5 2l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>'};
  var TFS=[["1",TT("1분","1 minute"),"1m"],["5",TT("5분","5 minutes"),"5m"],["15",TT("15분","15 minutes"),"15m"],["60",TT("1시간","1 hour"),"1h"],["D",TT("1일","1 day"),"D"],["W",TT("1주","1 week"),"W"]];
  var tfShort=function(t){var x=TFS.filter(function(r){return r[0]===t})[0];return x?(t==="D"?TT("일","D"):t==="W"?TT("주","W"):x[2]):t};
  var CTS=[["c",TT("캔들","Candles")],["h",TT("속 빈 캔들","Hollow candles")],["ha",TT("하이킨 아시","Heikin Ashi")],["b",TT("바","Bars")],["l",TT("라인","Line")],["a",TT("영역","Area")]];
  function barRow(b,i){var o={time:b.time,open:b.open,high:b.high,low:b.low,close:b.close},K=S.cdl||CDLDEF();if(K.pc&&i>0&&S.ct!=="ha"){var up=b.close>=data[i-1].close,T0="rgba(0,0,0,0)";o.color=S.ct==="h"&&up||!K.body?T0:(up?K.bu:K.bd);if(S.ct!=="b"){o.borderColor=K.bor?(up?K.ou:K.od):(up?K.bu:K.bd);o.wickColor=up?K.wu:K.wd}else o.color=up?K.bu:K.bd}return o}
  function haData(){var o=[],po=null,pc=null;data.forEach(function(b){var c=(b.open+b.high+b.low+b.close)/4,op=po==null?(b.open+b.close)/2:(po+pc)/2;o.push({time:b.time,open:op,high:Math.max(b.high,op,c),low:Math.min(b.low,op,c),close:c});po=op;pc=c});return o}
  var RGS=[["1D","1D","5"],["5D","5D","15"],["1M","1M","60"],["3M","3M","D"],["6M","6M","D"],["YTD","YTD","D"],["1Y","1Y","D"],["5Y","5Y","W"],["ALL",TT("전체","All"),"W"]];
  var LINES=["trend","ray","hline","vline"];
  function tbUi(){if(!root)return;
    root.querySelectorAll("[data-tool]").forEach(function(b){var t=b.getAttribute("data-tool");b.classList.toggle("on",t==="cur"?!S.tool:S.tool===t)});
    var g=root.querySelector('[data-grp="line"]');if(g){var lt=S.grp.line||"trend";g.setAttribute("data-tool",lt);g.innerHTML=ICON[lt];g.title=nm(lt);g.classList.toggle("on",S.tool===lt)}
    var m=root.querySelector("[data-mag]");if(m){m.classList.toggle("on",!!S.magnet);m.setAttribute("data-lv",S.magnet?S.magMode:0);m.title=TT("자석: ","Magnet: ")+(S.magnet?(S.magMode===2?TT("강","Strong"):TT("약","Weak")):TT("끔","Off"))}
    var lk=root.querySelector("[data-lockd]");if(lk){lk.innerHTML=S.lockD?ICON.lock:ICON.unlock;lk.classList.toggle("on",!!S.lockD);lk.title=S.lockD?TT("그림 잠금 풀기","Unlock all drawings"):TT("모든 그림 잠그기","Lock all drawings")}
    var ey=root.querySelector("[data-hided]");if(ey){ey.innerHTML=S.hideD?ICON.eyeoff:ICON.eye;ey.classList.toggle("on",!!S.hideD);ey.title=S.hideD?TT("그림 보이기","Show drawings"):TT("모든 그림 숨기기","Hide all drawings")}
    var dl=root.querySelector("[data-del]");if(dl)dl.title=sel?TT("선택한 그림 지우기 (Delete)","Remove selected (Delete)"):TT("이 종목 그림 모두 지우기","Remove all drawings");
    var tf=root.querySelector('[data-act="tf"] b');if(tf)tf.textContent=tfShort(S.tf);
    var ct=root.querySelector('[data-act="ct"]');if(ct){ct.innerHTML=ICON[S.ct]||ICON.c;ct.title=TT("차트 종류: ","Chart type: ")+(CTS.filter(function(x){return x[0]===S.ct})[0]||CTS[0])[1]}
    var h=hs?(sym?hs():{u:[],r:[]}):{u:[],r:[]};var u=root.querySelector('[data-act="undo"]'),r=root.querySelector('[data-act="redo"]');if(u)u.disabled=!h.u.length;if(r)r.disabled=!h.r.length;
    root.querySelectorAll("[data-rg]").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-rg")===S.rg)});
    root.querySelectorAll("[data-sc]").forEach(function(b){var k=b.getAttribute("data-sc");b.classList.toggle("on",k==="auto"?!!S.autoY:!!S.sc[k])});
    flUi()}
  function flUi(){if(!root)return;root.querySelectorAll(".tvc-fl").forEach(function(x){if(!pel||x.parentNode!==pel)x.classList.remove("on")});var f=pel&&pel.querySelector(".tvc-fl");if(!f)return;var on=!!sel&&!place&&!S.hideD;f.classList.toggle("on",on);if(on){f.querySelector("b").textContent=nm(sel.type);var ln=sel.type!=="fibch",st0=stOf(sel),fc=f.querySelector(".tvc-flc"),fw=f.querySelector(".tvc-flw");fc.style.display=fw.style.display=ln?"":"none";if(ln){var cv=toHex(st0.c||col().pri);fc.querySelector("input").value=/^#[0-9a-f]{6}$/i.test(cv)?cv:"#fb8b1e";fc.style.background=cv;fw.querySelector("span").textContent=(st0.lw||2)+"px"}var eb=f.querySelector('[data-fl="eye"]');eb.innerHTML=sel.hid?ICON.eyeoff:ICON.eye;eb.title=sel.hid?TT("보이기","Show"):TT("숨기기","Hide");eb.classList.toggle("on",!!sel.hid);var lb=f.querySelector('[data-fl="lock"]');lb.innerHTML=sel.lk?ICON.lock:ICON.unlock;lb.title=sel.lk?TT("잠금 풀기","Unlock"):TT("잠그기 (움직이지 않게)","Lock");lb.classList.toggle("on",!!sel.lk)}}
  function shell(el){root=el;
    el.innerHTML='<div class="card tvc">'+
      '<div class="tvc-top">'+
        '<button type="button" class="tvc-sym" data-act="sym" title="'+TT("종목 검색","Symbol search")+'">'+ICON.srch+'<b></b></button><button type="button" class="tvc-b tvc-star" data-act="fav"></button><i class="tvc-vs"></i>'+
        '<button type="button" class="tvc-b" data-act="tf" title="'+TT("시간 간격","Interval")+'"><b></b></button><i class="tvc-vs"></i>'+
        '<button type="button" class="tvc-b" data-act="ct"></button><i class="tvc-vs"></i>'+
        '<button type="button" class="tvc-b tvc-bt" data-act="ind">'+ICON.ind+'<span>'+TT("지표","Indicators")+"</span>"+ICON.dn+'</button><i class="tvc-vs"></i>'+
        '<button type="button" class="tvc-b" data-act="undo" title="'+TT("실행 취소 (Ctrl+Z)","Undo (Ctrl+Z)")+'">'+ICON.undo+'</button><button type="button" class="tvc-b" data-act="redo" title="'+TT("다시 실행 (Ctrl+Y)","Redo (Ctrl+Y)")+'">'+ICON.redo+"</button>"+
        '<span class="tvc-sp"></span>'+
        '<button type="button" class="tvc-b" data-act="cfg" title="'+TT("차트 설정 · 캔들 · 배경","Chart settings")+'">'+ICON.gear+'</button><button type="button" class="tvc-b" data-act="lay" title="'+TT("차트 배치 (최대 4개)","Layout (up to 4)")+'"></button><i class="tvc-vs"></i><button type="button" class="tvc-b" data-act="shot" title="'+TT("차트 이미지 저장","Take a snapshot")+'">'+ICON.shot+'</button><button type="button" class="tvc-b" data-act="fs" title="'+TT("전체 화면","Fullscreen")+'">'+ICON.fs+"</button>"+
      "</div>"+
      '<div class="tvc-body"><div class="tvc-tb">'+
        '<button type="button" data-tool="cur" title="'+TT("커서 (Esc)","Cross (Esc)")+'">'+ICON.cur+"</button>"+
        '<div class="tvc-g"><button type="button" data-grp="line"></button><button type="button" class="tvc-ar" data-fo="line" title="'+TT("선 도구","Line tools")+'">'+ICON.ar+"</button></div>"+
        '<div class="tvc-g"><button type="button" data-tool="fibch" title="'+nm("fibch")+'">'+ICON.fibch+"</button></div>"+
        '<i class="tvc-sep"></i>'+
        '<div class="tvc-g"><button type="button" data-mag="1">'+ICON.mag+'<em></em></button><button type="button" class="tvc-ar" data-fo="mag" title="'+TT("자석 세기","Magnet mode")+'">'+ICON.ar+"</button></div>"+
        '<button type="button" data-lockd="1"></button><div class="tvc-g"><button type="button" data-hided="1"></button><button type="button" class="tvc-ar" data-fo="eye" title="'+TT("숨김 옵션","Visibility")+'">'+ICON.ar+"</button></div>"+
        '<i class="tvc-sep"></i><button type="button" data-del="1">'+ICON.del+"</button></div>"+
        '<div class="tvc-main"></div></div>'+
      '<div class="tvc-bot"><div class="tvc-rg">'+RGS.map(function(r){return'<button type="button" data-rg="'+r[0]+'">'+r[1]+"</button>"}).join("")+'</div><span class="tvc-sp"></span><span class="tvc-clk"></span><i class="tvc-vs"></i>'+
        '<button type="button" data-sc="pct" title="'+TT("퍼센트 눈금","Percent scale")+'">%</button><button type="button" data-sc="log" title="'+TT("로그 눈금","Log scale")+'">log</button><button type="button" data-sc="auto" title="'+TT("자동 눈금 · 켜면 화면에 맞춰 위아래가 계속 맞춰져요","Auto scale")+'">'+TT("자동","auto")+"</button></div>"+
    "</div>";
    card=el.querySelector(".card.tvc");try{card.style.setProperty("padding","0","important")}catch(e){}
    
    card.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||!card.contains(b))return;if(ACT&&!b.closest(".tvc-chw"))use(ACT);
      var a=b.getAttribute("data-act");if(a==="cfg")return cfgDlg();if(a==="sym")return sdOpen("");if(a==="fav"){favTog({s:S.sym,n:S.names[S.sym]||S.sym});return}
      if(a==="tf")return menu(b,TFS.map(function(x){return{k:x[0],t:x[1],on:S.tf===x[0]}}),function(k){S.tf=k;S.rg=null;save();open(S.sym)});
      if(a==="ct")return menu(b,CTS.map(function(x){return{k:x[0],t:x[1],ic:ICON[x[0]],on:S.ct===x[0]}}),function(k){S.ct=k;save();mkChart();paint()});
      if(a==="ind"){var I=S.ind;return menu(b,(PN.length>1?[{h:TT("적용 범위","Apply to")},{k:"sc:all",t:TT("모든 차트에 같이","All charts"),on:S.iscope!=="each"},{k:"sc:each",t:TT("선택한 차트에만","Selected chart only"),on:S.iscope==="each"}]:[]).concat([{h:TT("이동평균","Moving averages")}]).concat(["20","60","120","200"].map(function(n){return{k:"ma"+n,t:"MA "+(S.ip["ma"+n].n||n)+(n==="200"&&+S.ip.ma200.n===200?TT(" (200일선)",""):""),chk:1,on:!!S.ma[n]}})).concat([{h:TT("추세 · 변동성","Trend · volatility")},{k:"i:bb",t:TT("볼린저 밴드 (20, 2)","Bollinger Bands (20, 2)"),chk:1,on:!!I.bb},{k:"i:ichi",t:TT("일목 구름 (9, 26, 52)","Ichimoku cloud"),chk:1,on:!!I.ichi},{h:TT("오실레이터","Oscillators")},{k:"i:rsi",t:"RSI (14)",chk:1,on:!!I.rsi},{k:"i:macd",t:"MACD (12, 26, 9)",chk:1,on:!!I.macd},{h:TT("거래 · 추천","Volume · picks")},{k:"vol",t:TT("거래량","Volume"),chk:1,on:!!S.vol},{k:"i:vp",t:TT("매물대 (보이는 구간)","Volume profile"),chk:1,on:!!I.vp,sc:TT("추천","pick")},{k:"i:vwap",t:TT("VWAP (분봉: 당일 · 일봉: 올해)","VWAP"),chk:1,on:!!I.vwap,sc:TT("추천","pick")}]),function(k,it,mi){if(k.indexOf("sc:")===0){scopeSet(k.slice(3));menuClose();return}if(k==="vol"){S.vol=S.vol?0:1;delete S.ih.vol}else if(k.indexOf("i:")===0){var q=k.slice(2);S.ind[q]=S.ind[q]?0:1;delete S.ih[q]}else{var n=k.slice(2);S.ma[n]=S.ma[n]?0:1;delete S.ih["ma"+n]}indApply();mi.classList.toggle("on")},1)}
      if(a==="undo")return undo();if(a==="redo")return redo();
      if(a==="lay")return menu(b,LAYS.map(function(x){return{k:x[0],t:x[1],ic:LIC[x[0]],on:S.lay===x[0]}}),function(k){layout(k)});if(a==="shot")return shot();if(a==="fs")return fsToggle();
      if(b.hasAttribute("data-fo")){var fo=b.getAttribute("data-fo");
        if(fo==="line")return menu(b,[{h:TT("선","Lines")}].concat(LINES.map(function(t){return{k:t,t:nm(t),ic:ICON[t],on:S.tool===t,sc:{trend:"Alt+T",hline:"Alt+H",vline:"Alt+V"}[t]||""}})),function(k){S.grp.line=k;save();setTool(k)},0,"r");
        if(fo==="eye"){var nh=draws().filter(function(d){return d.hid}).length;return menu(b,[{k:"all",t:S.hideD?TT("모든 그림 보이기","Show all drawings"):TT("모든 그림 숨기기","Hide all drawings"),ic:S.hideD?ICON.eye:ICON.eyeoff},{k:"unhide",t:TT("숨긴 그림 다시 보이기","Show hidden drawings")+" ("+nh+")",ic:ICON.eye}],function(k){if(k==="all"){S.hideD=S.hideD?0:1;if(S.hideD){sel=null;hover=null}}else{if(nh){snapH();draws().forEach(function(d){d.hid=0})}S.hideD=0}save();redraw();tbUi()},0,"r")}
        if(fo==="mag")return menu(b,[{k:"1",t:TT("약한 자석 (가까울 때만)","Weak magnet"),ic:ICON.mag,on:S.magnet&&S.magMode===1},{k:"2",t:TT("강한 자석 (항상 시고저종)","Strong magnet"),ic:ICON.mag,on:S.magnet&&S.magMode===2}],function(k){S.magMode=+k;S.magnet=+k;save();tbUi();chMode()},0,"r")}
      if(b.hasAttribute("data-tool")){var t=b.getAttribute("data-tool");setTool(t==="cur"?null:S.tool===t?null:t);return}
      if(b.hasAttribute("data-mag")){S.magnet=S.magnet?0:(S.magMode||1);save();tbUi();chMode();return}
      if(b.hasAttribute("data-lockd")){S.lockD=S.lockD?0:1;if(S.lockD){sel=null;hover=null}save();redraw();tbUi();hint(S.lockD?TT("모든 그림이 잠겼습니다","Drawings locked"):"");return}
      if(b.hasAttribute("data-hided")){S.hideD=S.hideD?0:1;if(S.hideD){sel=null;hover=null}save();redraw();tbUi();return}
      if(b.hasAttribute("data-del")){if(sel)delSel();else if(draws().length&&confirmClear()){snapH();S.draw[sym]=[];save();redraw();tbUi()}return}
      if(b.hasAttribute("data-fl")){var fa=b.getAttribute("data-fl");if(fa==="eye"){if(sel){snapH();sel.hid=sel.hid?0:1;save();redraw();tbUi()}}else if(fa==="lw"){if(sel){snapH();var sl=stOf(sel);sl.lw=(sl.lw||2)%4+1;save();redraw()}}else if(fa==="lock"){if(sel){snapH();sel.lk=sel.lk?0:1;save();redraw();tbUi()}}else if(fa==="sty"){if(sel)dlg(sel)}else delSel();return}
      if(b.hasAttribute("data-nv"))return navAct(b.getAttribute("data-nv"));if(b.hasAttribute("data-rg"))return setRange(b.getAttribute("data-rg"));
      if(b.hasAttribute("data-sc")){var k2=b.getAttribute("data-sc");if(k2==="auto"){S.autoY=S.autoY?0:1;save();var a1=cur;PN.forEach(function(P){use(P);if(!chart)return;if(S.autoY)try{chart.priceScale("right").setAutoScale(true)}catch(e){}else frz()});use(a1);hint(S.autoY?TT("자동 눈금 켬 · 화면에 맞춰 위아래가 계속 맞춰져요","Auto scale on"):TT("자동 눈금 끔 · 직접 맞춘 눈금이 그대로 있어요","Auto scale off"))}else{S.sc[k2]=S.sc[k2]?0:1;if(k2==="log"&&S.sc.log)S.sc.pct=0;if(k2==="pct"&&S.sc.pct)S.sc.log=0;save();scApply()}tbUi()}});
    card.addEventListener("pointerdown",function(e){var t=e.target.closest&&e.target.closest("[data-flc]");if(t)t.__pre=JSON.stringify(draws())},true);
    card.addEventListener("input",function(e){var t=e.target;if(!t.hasAttribute||!t.hasAttribute("data-flc")||!sel)return;stOf(sel).c=t.value;t.parentNode.style.background=t.value;redraw()});
    card.addEventListener("change",function(e){var t=e.target;if(!t.hasAttribute||!t.hasAttribute("data-flc")||!sel)return;if(t.__pre)snapH(t.__pre);t.__pre=null;save();tbUi()});
    card.addEventListener("click",function(e){var ib=e.target.closest&&e.target.closest("[data-ika]");if(ib){e.preventDefault();e.stopPropagation();var rw=ib.closest("[data-ik]"),k=rw.getAttribute("data-ik"),ac=ib.getAttribute("data-ika"),pe=ib.closest(".tvc-chw"),P0=PN.filter(function(x){return x.el===pe})[0];if(P0)setActive(P0);
        if(ac==="eye"){S.ih[k]=S.ih[k]?0:1;indApply()}else if(ac==="del"){if(/^ma\d+$/.test(k))S.ma[k.slice(2)]=0;else if(k==="vol")S.vol=0;else S.ind[k]=0;delete S.ih[k];indApply()}else if(ac==="set")ipDlg(k,ib);return}
      var fb=e.target.closest&&e.target.closest("[data-lgf]");if(fb){e.preventDefault();e.stopPropagation();S.lgFold=S.lgFold?0:1;save();var a0=cur;PN.forEach(function(P){use(P);legend(null)});use(a0);return}var nb=e.target.closest&&e.target.closest(".tvc-lg .l1 b");if(!nb)return;e.preventDefault();e.stopPropagation();var pe=nb.closest(".tvc-chw"),P=PN.filter(function(x){return x.el===pe})[0];if(P)setActive(P);sdOpen("")},true);
    document.addEventListener("keydown",key);
    document.addEventListener("pointerdown",function(e){var mn=document.getElementById("tvcMenu");if(mn&&!mn.contains(e.target)&&!(mn.__b&&mn.__b.contains(e.target)))menuClose()},true);
    window.addEventListener("resize",fit);document.addEventListener("fullscreenchange",function(){card.classList.toggle("tvc-full",document.fullscreenElement===card);fit()});
    setInterval(clock,1000);clock();setInterval(poll,5000);tbUi();setTimeout(look,0)}

  var LAYS=[["1",TT("차트 1개","1 chart")],["2v",TT("2개 · 좌우","2 · side by side")],["2h",TT("2개 · 위아래","2 · stacked")],["3",TT("3개","3 charts")],["4",TT("4개","4 charts")]];
  var lsv=function(p){return'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="4" y="6" width="20" height="16" rx="1.5"/>'+p+"</svg>"};
  var nvs=function(p){return'<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+p+"</svg>"};
  var NVI={out:nvs('<path d="M4 9h10"/>'),"in":nvs('<path d="M4 9h10M9 4v10"/>'),l:nvs('<path d="M11 4L6 9l5 5"/>'),r:nvs('<path d="M7 4l5 5-5 5"/>'),reset:nvs('<path d="M14.5 9A5.5 5.5 0 1 1 12.9 5.1"/><path d="M13.5 2.5v3h-3"/>')};
  var LIC={"1":lsv(""),"2v":lsv('<path d="M14 6v16"/>'),"2h":lsv('<path d="M4 14h20"/>'),"3":lsv('<path d="M14 6v16M14 14h10"/>'),"4":lsv('<path d="M14 6v16M4 14h20"/>')};
  var PANEL=function(){return'<div class="tvc-ch"></div><div class="tvc-lg"></div><div class="tvc-fl"><b></b><label class="tvc-flc" title="'+TT("선 색","Line color")+'"><input type="color" data-flc="1"></label><button type="button" data-fl="lw" class="tvc-flw" title="'+TT("선 굵기","Line width")+'"><span></span></button><button type="button" data-fl="eye"></button><button type="button" data-fl="lock"></button><button type="button" data-fl="sty" title="'+TT("스타일 (더블클릭)","Settings (double-click)")+'">'+ICON.gear+'</button><button type="button" data-fl="del" title="'+TT("지우기 (Delete)","Remove (Delete)")+'">'+ICON.del+'</button></div><div class="tvc-hint"></div><div class="tvc-nav"><button type="button" data-nv="out" title="'+TT("축소","Zoom out")+'">'+NVI.out+'</button><button type="button" data-nv="in" title="'+TT("확대","Zoom in")+'">'+NVI.in+'</button><button type="button" data-nv="l" title="'+TT("왼쪽으로","Scroll left")+'">'+NVI.l+'</button><button type="button" data-nv="r" title="'+TT("오른쪽으로","Scroll right")+'">'+NVI.r+'</button><button type="button" data-nv="reset" title="'+TT("차트 보기 초기화 (Alt+R)","Reset chart view (Alt+R)")+'">'+NVI.reset+"</button></div>"};
  function navAct(k){if(!chart)return;if(k==="reset")return resetView();var ts=chart.timeScale(),r=ts.getVisibleLogicalRange();if(!r)return;var w=r.to-r.from;
    if(k==="in"||k==="out"){var nw=Math.max(10,w*(k==="in"?.8:1.25));ts.setVisibleLogicalRange({from:r.to-nw,to:r.to})}else{var d=w*.2*(k==="l"?-1:1);ts.setVisibleLogicalRange({from:r.from+d,to:r.to+d})}}
  function viewSoon(P){if(!P||!P.ready)return;clearTimeout(P.vt);P.vt=setTimeout(function(){inP(P,function(){if(!chart||!cs)return;try{var r=chart.timeScale().getVisibleLogicalRange();if(!r||!data.length)return;var nl=data.length-1;P.cfg.vw={k:sym+"|"+S.tf,a:r.from-nl,b:r.to-nl};var pr=S.autoY||S.sc.log?null:cs.priceScale().getVisibleRange();P.cfg.py=pr&&isFinite(pr.from)&&isFinite(pr.to)?{k:sym+"|"+S.tf+"|"+(S.sc.pct?"p":"n"),from:pr.from,to:pr.to}:null;save()}catch(e){}})},400)}
  function viewRestore(P){var v=P.cfg.vw,py=P.cfg.py,k=sym+"|"+S.tf;try{if(v&&v.k===k&&isFinite(v.a)&&isFinite(v.b)){var nl=data.length-1;chart.timeScale().setVisibleLogicalRange({from:nl+v.a,to:nl+v.b})}}catch(e){}
    var c=chart,s0=cs;requestAnimationFrame(function(){requestAnimationFrame(function(){requestAnimationFrame(function(){inP(P,function(){try{if(py&&py.k===k+"|"+(S.sc.pct?"p":"n")&&!S.autoY&&!S.sc.log&&c===chart){s0.priceScale().setAutoScale(false);s0.priceScale().setVisibleRange({from:py.from,to:py.to})}}catch(e){}P.ready=1})})})})}
  function frz(){var c=chart;if(!c||S.autoY)return;requestAnimationFrame(function(){requestAnimationFrame(function(){try{if(!S.autoY)c.priceScale("right").setAutoScale(false)}catch(e){}})})}
  function resetView(){if(!chart)return;if(cur){cur.cfg.vw=null;cur.cfg.py=null;save()}try{chart.priceScale("right").setAutoScale(true)}catch(e){}frz();var ts=chart.timeScale();if(data.length>220)ts.setVisibleLogicalRange({from:data.length-200,to:data.length+8});else ts.fitContent()}
  function setActive(P){if(!P)return;if(P===ACT){use(P);return}if(ACT&&ACT.place){use(ACT);place=null;lock(false)}ACT=P;use(P);PN.forEach(function(x){x.el.classList.toggle("act",x===P)});menuClose();symUi();tbUi();flUi()}
  function layout(k){if(ACT)use(ACT);var n={"1":1,"2v":2,"2h":2,"3":3,"4":4}[k]||1;S.lay=k;var main=root.querySelector(".tvc-main");main.setAttribute("data-lay",k);
    while(PN.length>n){var Q=PN.pop();if(Q===ACT)ACT=PN[0];if(Q===cur){cur=null;use(PN[0])}try{if(Q.chart)Q.chart.remove()}catch(e){}Q.el.remove()}
    var fresh=[];while(PN.length<n){var i=PN.length,c0=(S.pan&&S.pan[i])||{},first=PN[0]?PN[0].cfg:{sym:S.sym,tf:S.tf,ct:S.ct,rg:S.rg};
      var el=document.createElement("div");el.className="tvc-chw";el.innerHTML=PANEL();main.appendChild(el);
      var P={el:el,cfg:{sym:c0.sym||first.sym||(typeof co!=="undefined"&&co&&co.code)||"005930",tf:c0.tf||first.tf||"D",ct:c0.ct||first.ct||"c",rg:c0.rg||null,sc:c0.sc&&typeof c0.sc==="object"?{log:c0.sc.log?1:0,pct:c0.sc.pct?1:0}:{log:0,pct:0},vw:c0.vw||null,py:c0.py||null},maS:{},data:[],times:[]};
      (function(P){el.addEventListener("pointerdown",function(){setActive(P)},true);el.addEventListener("pointerleave",function(){var nv=el.querySelector(".tvc-nav");if(nv)nv.classList.remove("on")})})(P);PN.push(P);fresh.push(P)}
    var a=ACT&&PN.indexOf(ACT)>=0?ACT:PN[0];ACT=a;fresh.forEach(function(P){use(P);open(P.cfg.sym)});use(a);PN.forEach(function(x){x.el.classList.toggle("act",x===cur)});save();symUi();tbUi();setTimeout(fit,0)}
  function symUi(){var b=root&&root.querySelector(".tvc-sym b");if(b)b.textContent=S.sym||"";var fb=root&&root.querySelector('[data-act="fav"]');if(fb){var on=isFav(S.sym);fb.innerHTML=on?STAR1:STAR0;fb.classList.toggle("on",on);fb.title=on?TT("즐겨찾기 빼기","Remove from favorites"):TT("즐겨찾기에 추가","Add to favorites")}var l=root&&root.querySelector('[data-act="lay"]');if(l)l.innerHTML=LIC[S.lay]||LIC["1"]}
  /* 실시간: 보이는 동안 분봉 20초 · 일/주봉 60초마다 마지막 봉 갱신 */
  async function poll(){if(!root||!root.offsetParent||document.hidden)return;for(var i=0;i<PN.length;i++){var P=PN[i];if(P===cur)stash();if(!P.sym||!P.data||!P.data.length||P.busy)continue;var iv0=P.cfg.tf==="D"||P.cfg.tf==="W"?60e3:20e3;if(Date.now()-(P.last||0)<iv0)continue;
      P.busy=1;P.last=Date.now();(function(P){var tf=P.cfg.tf,s0=P.sym;fetchBars(s0,{"1":"1m","5":"5m","15":"15m","60":"1h","D":"1d","W":"1d"}[tf]||"1h").then(function(B){P.busy=0;if(!B.length||P.sym!==s0||P.cfg.tf!==tf)return;var out=build(B,s0,tf);inP(P,function(){merge(out)})}).catch(function(){P.busy=0})})(P)}}
  function merge(out){if(!data.length||!out.length||!cs)return;var C=col(),ohlc=S.ct!=="l"&&S.ct!=="a",lastT=tnum(data[data.length-1].time),ch=0;
    out.forEach(function(b){var t=tnum(b.time);if(t<lastT)return;if(t===lastT){data[data.length-1]=b}else{data.push(b);times.push(t);lastT=t}var row=ohlc?barRow(b,data.length-1):{time:b.time,value:b.close};try{if(S.ct!=="ha")cs.update(row);if(S.vol)vs.update({time:b.time,value:b.vol,color:hexA(b.close>=b.open?toHex(C.up):toHex(C.dn),.35)})}catch(e){}ch=1});
    if(ch){if(S.ct==="ha")try{cs.setData(haData())}catch(e){}indAll();stash();legend(null);redraw()}}
  /* 종목 검색 (트레이딩뷰 Symbol Search 처럼) */
  var POP=[["005930","삼성전자","kr","KOSPI"],["000660","SK하이닉스","kr","KOSPI"],["373220","LG에너지솔루션","kr","KOSPI"],["005380","현대차","kr","KOSPI"],["035420","NAVER","kr","KOSPI"],["NVDA","NVIDIA","us","NASDAQ"],["AAPL","Apple","us","NASDAQ"],["MSFT","Microsoft","us","NASDAQ"],["TSLA","Tesla","us","NASDAQ"],["GOOGL","Alphabet","us","NASDAQ"],["AMZN","Amazon","us","NASDAQ"],["META","Meta","us","NASDAQ"],["SPY","SPDR S&P 500","etf","NYSE"],["QQQ","Invesco QQQ","etf","NASDAQ"],["BTC-USD","Bitcoin / USD","cx","CRYPTO"],["ETH-USD","Ethereum / USD","cx","CRYPTO"]].map(function(x){return{s:x[0],n:x[1],c:x[2],ex:x[3],ty:x[2]==="etf"?"ETF":x[2]==="cx"?TT("코인","crypto"):TT("주식","stock")}});
  var STAR0='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',STAR1=STAR0.replace('fill="none"','fill="currentColor"');
  var isFav=function(sy){return(S.fav||[]).some(function(x){return x.s===sy})};
  function favTog(r){if(!r||!r.s)return;var i=-1;S.fav.forEach(function(x,k){if(x.s===r.s)i=k});if(i>=0)S.fav.splice(i,1);else S.fav.unshift({s:r.s,n:r.n||r.s,ty:r.ty||"",ex:r.ex||"",c:r.c||"all"});S.fav=S.fav.slice(0,40);save();symUi();hint(i>=0?TT("즐겨찾기에서 뺐어요","Removed from favorites"):TT("즐겨찾기에 넣었어요","Added to favorites"))}
  var SRV={ok:null,t:0,pulled:0};
  async function srvUid(){try{if(typeof LS_UID!=="undefined"&&LS_UID)return LS_UID;var u=await sb.auth.getUser();return u&&u.data&&u.data.user&&u.data.user.id||null}catch(e){return null}}
  var badCol=function(er){return/tvc|column|schema cache|PGRST204|42703/i.test(String(er&&(er.message||er.code)||""))};
  function srvPush(){if(SRV.ok===false||typeof sb==="undefined"||!sb)return;clearTimeout(SRV.t);SRV.t=setTimeout(async function(){try{var uid=await srvUid();if(!uid)return;var v=JSON.parse(LSX.getItem(LSK)||"null");if(!v)return;
      var r=await sb.from("my_ui").update({tvc:v,updated_at:new Date().toISOString()}).eq("user_id",uid).select("user_id");if(r.error){if(badCol(r.error))SRV.ok=false;return}
      if(!r.data||!r.data.length){var r2=await sb.from("my_ui").insert({user_id:uid,tvc:v,updated_at:new Date().toISOString()});if(r2.error&&badCol(r2.error)){SRV.ok=false;return}}SRV.ok=true}catch(e){}},1500)}
  async function srvPull(){if(SRV.ok===false||typeof sb==="undefined"||!sb)return;SRV.pulled=Date.now();try{var uid=await srvUid();if(!uid)return;var r=await sb.from("my_ui").select("tvc").eq("user_id",uid).maybeSingle();if(r.error){if(badCol(r.error))SRV.ok=false;return}SRV.ok=true;var v=r.data&&r.data.tvc;
      if(!v||!(+v.at>(+S.at||0)))return;["sym","tf","magnet","magMode","draw","ma","ind","autoY","vol","ct","grp","hideD","lockD","sc","rg","recent","names","lay","pan","defFib","defRay","fav","lgFold","cdl","bg","ih","ip","iscope","gx","at"].forEach(function(k){if(v[k]!==undefined)S[k]=v[k]});
      if(!Array.isArray(S.fav))S.fav=[];if(!S.ind)S.ind={};try{LSX.setItem(LSK,JSON.stringify(v))}catch(e){}
      if(root){menuClose();PN.forEach(function(P){try{if(P.chart)P.chart.remove()}catch(e){}P.el.remove()});PN=[];cur=null;ACT=null;chart=null;cs=null;vs=null;maS={};data=[];times=[];sym=null;prim=null;sel=null;place=null;drag=null;hover=null;layout(S.lay||"1");look()}}catch(e){}}
  var BGS=[["",TT("터미널 기본","Terminal")],["#000000",TT("검정","Black")],["#131722",TT("진회색","Charcoal")],["#FFFFFF",TT("흰색","White")]];
  function look(){if(!card)return;var C=col(),b=S.bg;["--card","--gl-solid","--text","--text-sub","--border"].forEach(function(k){card.style.removeProperty(k)});if(b){card.style.setProperty("--card",b);card.style.setProperty("--gl-solid",b);card.style.setProperty("--text",C.tx);card.style.setProperty("--text-sub",C.sub);card.style.setProperty("--border",C.bd);card.style.setProperty("background",b,"important")}else card.style.removeProperty("background");
    var a0=cur;PN.forEach(function(P){use(P);if(chart&&data.length){mkChart();paint()}});if(a0)use(a0)}
  function cfgDlg(){menuClose();var old=document.getElementById("tvcCfg");if(old)old.remove();var bak=JSON.stringify({cdl:S.cdl,bg:S.bg}),K=S.cdl;
    var cb=function(k,on){return'<label class="cb"><input type="checkbox" data-ck="'+k+'"'+(on?" checked":"")+"></label>"},cl=function(k,v){return'<input type="color" data-cc="'+k+'" value="'+v+'">'};
    var w=document.createElement("div");w.id="tvcCfg";w.className="tvc-dlg";
    w.innerHTML='<div class="tvc-dlg-in"><div class="tvc-dlg-h"><b>'+TT("차트 설정","Chart settings")+'</b><button type="button" data-x="close" aria-label="close">✕</button></div><div class="tvc-dlg-tab"><span class="on">'+TT("캔들 · 배경","Candles · background")+'</span></div><div class="tvc-dlg-b">'+
      '<div class="r"><label class="wide"><input type="checkbox" data-ck="pc"'+(K.pc?" checked":"")+"> "+TT("전일 종가 기준으로 색 칠하기","Color bars based on previous close")+"</label></div>"+
      '<div class="r">'+cb("body",K.body)+"<span>"+TT("몸통","Body")+"</span>"+cl("bu",K.bu)+cl("bd",K.bd)+"</div>"+
      '<div class="r">'+cb("bor",K.bor)+"<span>"+TT("테두리","Borders")+"</span>"+cl("ou",K.ou)+cl("od",K.od)+"</div>"+
      '<div class="r">'+cb("wick",K.wick)+"<span>"+TT("꼬리","Wick")+"</span>"+cl("wu",K.wu)+cl("wd",K.wd)+"</div>"+
      '<div class="r sep"></div><div class="r"><span class="lbl">'+TT("배경","Background")+'</span><div class="bgs">'+BGS.map(function(x){return'<button type="button" data-bg="'+x[0]+'" class="'+((S.bg||"")===x[0]?"on":"")+'"><i style="background:'+(x[0]||"var(--card,#0d0f14)")+'"></i>'+x[1]+"</button>"}).join("")+'<label class="cust" title="'+TT("직접 고르기","Custom")+'"><input type="color" data-bgc="1" value="'+(S.bg||"#0d0f14")+'">'+TT("직접","Custom")+"</label></div></div>"+
      '<p class="note">'+TT("배경은 이 차트 화면에만 적용돼요. 다른 페이지는 그대로예요.","Background applies to this chart page only.")+"</p>"+
      '</div><div class="tvc-dlg-f"><button type="button" class="btn-sm" data-x="def">'+TT("기본값","Defaults")+'</button><span></span><button type="button" class="btn-sm" data-x="cancel">'+TT("취소","Cancel")+'</button><button type="button" class="btn-sm btn-solid" data-x="ok">'+TT("확인","OK")+"</button></div></div>";
    document.body.appendChild(w);
    var sync=function(){w.querySelectorAll("[data-bg]").forEach(function(b){b.classList.toggle("on",(S.bg||"")===b.getAttribute("data-bg"))})};
    w.addEventListener("input",function(e){var t=e.target;if(t.hasAttribute("data-cc")){S.cdl[t.getAttribute("data-cc")]=t.value;look()}else if(t.hasAttribute("data-bgc")){S.bg=t.value.toUpperCase();sync();look()}});
    w.addEventListener("change",function(e){var t=e.target;if(t.hasAttribute("data-ck")){S.cdl[t.getAttribute("data-ck")]=t.checked?1:0;look()}});
    var close=function(keep){if(!keep){var b0=JSON.parse(bak);S.cdl=b0.cdl;S.bg=b0.bg;look()}save();w.remove()};
    w.addEventListener("click",function(e){var bg=e.target.closest("[data-bg]");if(bg){S.bg=bg.getAttribute("data-bg");sync();look();return}var b=e.target.closest("[data-x]");if(!b)return;var x=b.getAttribute("data-x");
      if(x==="close"||x==="cancel")close(false);else if(x==="ok")close(true);else if(x==="def"){S.cdl=CDLDEF();S.bg="";look();w.remove();cfgDlg()}});
    w.addEventListener("keydown",function(e){if(e.key==="Escape"){e.stopPropagation();close(false)}})}
  var SDC=[["all",TT("전체","All")],["kr",TT("국내 주식","KR stocks")],["us",TT("미국 주식","US stocks")],["etf","ETF"],["cx",TT("코인","Crypto")]];
  var CXL=[["BTC","Bitcoin"],["ETH","Ethereum"],["SOL","Solana"],["XRP","XRP"],["BNB","BNB"],["DOGE","Dogecoin"],["ADA","Cardano"],["AVAX","Avalanche"],["LINK","Chainlink"],["DOT","Polkadot"],["TRX","TRON"],["LTC","Litecoin"],["SUI","Sui"],["TON","Toncoin"]];
  function sdOpen(init){menuClose();var old=document.getElementById("tvcSD");if(old)old.remove();var P=ACT||cur;
    var w=document.createElement("div");w.id="tvcSD";w.className="tvc-dlg tvc-sd";
    w.innerHTML='<div class="tvc-dlg-in tvc-sd-in"><div class="tvc-dlg-h"><b>'+TT("종목 검색","Symbol search")+'</b><button type="button" data-x="close" aria-label="close">✕</button></div><label class="tvc-sd-q">'+ICON.srch+'<input type="text" spellcheck="false" autocomplete="off" placeholder="'+TT("종목명 · 코드 · 티커","Name, code or ticker")+'"></label><div class="tvc-sd-c">'+SDC.map(function(c){return'<button type="button" data-c="'+c[0]+'">'+c[1]+"</button>"}).join("")+'</div><div class="tvc-sd-l"></div></div>';
    document.body.appendChild(w);var inp=w.querySelector("input"),L=w.querySelector(".tvc-sd-l"),cat="all",rows=[],hi=0,tm=null,seq=0,isRecent=0;
    var draw=function(){var R=rows.filter(function(r){return cat==="all"||r.c===cat});if(hi>=R.length)hi=0;L.__R=R;
      var lastSec=null;L.innerHTML=(R.length?R.map(function(r,i){var hd="";if(r.sec&&r.sec!==lastSec){hd='<div class="tvc-sd-h">'+esc2(r.sec)+"</div>"}lastSec=r.sec||lastSec;return hd+'<div class="tvc-sd-r'+(i===hi?" on":"")+'" data-i="'+i+'"><span class="tk">'+esc2(r.s)+'</span><span class="nm">'+esc2(r.n)+'</span><span class="ty">'+esc2(r.ty)+'</span><span class="ex">'+esc2(r.ex)+'</span><button type="button" class="st'+(isFav(r.s)?" on":"")+'" data-fv="'+i+'" title="'+TT("즐겨찾기","Favorite")+'">'+(isFav(r.s)?STAR1:STAR0)+"</button></div>"}).join(""):'<p class="tvc-sd-e">'+(inp.value.trim()?TT("맞는 종목이 없어요","No matches"):TT("종목명이나 코드를 입력하세요","Type a name or code"))+"</p>")};
    var recent=function(){isRecent=1;var seen={};rows=(S.fav||[]).map(function(r){seen[r.s]=1;return Object.assign({},r,{sec:TT("즐겨찾기","Favorites")})}).concat((S.recent||[]).filter(function(r){return!seen[r.s]}).map(function(r){seen[r.s]=1;return Object.assign({},r,{sec:TT("최근 본 종목","Recent")})})).concat(POP.filter(function(r){return!seen[r.s]}).map(function(r){return Object.assign({},r,{sec:TT("추천 종목","Suggested")})}));draw()};
    var local=function(q){var u=q.toUpperCase(),seen={},src=(S.fav||[]).concat(S.recent||[],POP),o=[];src.forEach(function(r){if(seen[r.s])return;if(String(r.s).toUpperCase().indexOf(u)===0||String(r.n).toUpperCase().indexOf(u)>=0){seen[r.s]=1;o.push(Object.assign({},r,{sec:TT("추천","Suggested")}))}});return o.slice(0,8)};
    var run=async function(){var q=inp.value.trim(),my=++seq;if(!q){recent();return}isRecent=0;var loc=local(q);if(loc.length){rows=loc;hi=0;draw()}else L.innerHTML='<p class="tvc-sd-e">'+TT("검색 중…","Searching…")+"</p>";var a=[],b=[];
      await Promise.all([(typeof sb!=="undefined"&&sb&&sb.rpc?Promise.resolve(sb.rpc("company_search",{q:q})).then(function(r){a=r&&r.data||[]}).catch(function(){}):Promise.resolve()),
        edgeCall("dd-data",{action:"search",q:q,news:0,quotes:12}).then(function(d){b=d&&d.quotes||[]}).catch(function(){})]);
      if(my!==seq)return;var out=[],seen={},qu=q.toUpperCase().replace(/-USD$/,"");CXL.forEach(function(c){if(c[0].indexOf(qu)===0||c[1].toUpperCase().indexOf(qu)===0||(/비트|이더|솔라|리플|도지|코인/.test(q)&&/코인/.test(q)===false&&({"비트":"BTC","이더":"ETH","솔라":"SOL","리플":"XRP","도지":"DOGE"}[q.slice(0,2)]===c[0]))){var k=c[0]+"-USD";seen[k]=1;out.push({s:k,n:c[1]+" / USD",ty:TT("코인","crypto"),ex:"CRYPTO",c:"cx"})}});
      a.forEach(function(h){if(!h||!h.code)return;var kr=h.market==="KR",k=String(h.code).toUpperCase();if(seen[k])return;seen[k]=1;out.push({s:k,n:h.name||k,ty:TT("주식","stock"),ex:kr?"KRX":"US",c:kr?"kr":"us"})});
      b.forEach(function(x){var s0=String(x.s||"").toUpperCase(),m=/^(\d{6})\.(KS|KQ)$/.exec(s0),k=m?m[1]:s0;if(!k||(!m&&/\./.test(s0)))return;var etf=x.type==="ETF",ex=m?(m[2]==="KS"?"KOSPI":"KOSDAQ"):(x.ex||"US");
        if(seen[k]){out.forEach(function(o){if(o.s===k&&m)o.ex=ex});return}seen[k]=1;out.push({s:k,n:x.n||k,ty:etf?"ETF":TT("주식","stock"),ex:ex,c:etf?"etf":m?"kr":"us"})});
      var ls=local(q),sn={};ls.forEach(function(r){sn[r.s]=1});rows=ls.concat(out.filter(function(r){return!sn[r.s]}).map(function(r){return Object.assign(r,{sec:TT("검색 결과","Results")})})).slice(0,40);hi=0;draw()};
    var close=function(){w.remove();document.removeEventListener("keydown",esc,true)};var esc=function(e){if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close()}};document.addEventListener("keydown",esc,true);
    var pick=function(r){if(!r)return;close();use(P);S.names[r.s]=r.n;S.recent=[{s:r.s,n:r.n,ty:r.ty,ex:r.ex,c:r.c}].concat((S.recent||[]).filter(function(x){return x.s!==r.s})).slice(0,12);S.rg=null;save();open(r.s)};
    inp.addEventListener("input",function(){clearTimeout(tm);var q=inp.value.trim();if(!q){recent()}else{var lo=local(q);if(lo.length){isRecent=0;rows=lo;hi=0;draw()}}tm=setTimeout(run,200)});
    inp.addEventListener("keydown",function(e){var R=L.__R||[];if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();hi=Math.max(0,Math.min(R.length-1,hi+(e.key==="ArrowDown"?1:-1)));draw();var on=L.querySelector(".on");if(on)on.scrollIntoView({block:"nearest"})}
      else if(e.key==="Enter"){e.preventDefault();if(R[hi])pick(R[hi]);else{var v=inp.value.trim().toUpperCase();if(v)pick({s:v,n:v,ty:"",ex:"",c:"all"})}}});
    w.addEventListener("click",function(e){if(e.target.closest("[data-x]")){close();return}var fv=e.target.closest("[data-fv]");if(fv){e.stopPropagation();var it=(L.__R||[])[+fv.getAttribute("data-fv")];if(it){favTog(it);draw()}inp.focus();return}var c=e.target.closest("[data-c]");if(c){cat=c.getAttribute("data-c");w.querySelectorAll("[data-c]").forEach(function(x){x.classList.toggle("on",x===c)});hi=0;draw();inp.focus();return}var r=e.target.closest(".tvc-sd-r");if(r)pick((L.__R||[])[+r.getAttribute("data-i")])});
    w.querySelector('[data-c="all"]').classList.add("on");inp.value=init||"";setTimeout(function(){inp.focus()},0);if(init)run();else recent()}
  function clock(){if(!root||!root.offsetParent)return;PN.forEach(function(P){var pr=P===cur?prim:P.prim;if(pr&&pr.req&&cdOf(P===cur?(stash(),P):P))pr.req()});var c=root.querySelector(".tvc-clk");if(!c)return;var d=new Date(),o=-d.getTimezoneOffset()/60;c.textContent=d.toTimeString().slice(0,8)+" UTC"+(o>=0?"+":"")+o}
  function indApply(){save();if(S.iscope==="each"){if(chart&&data.length)paint()}else{var a0=cur;PN.forEach(function(P){use(P);if(chart&&data.length)paint()});use(a0)}tbUi()}
  var IPF={ma:[["n",TT("기간","Length"),"n"],["c",TT("색","Color"),"c"]],bb:[["n",TT("기간","Length"),"n"],["k",TT("배수","StdDev"),"n"],["c",TT("색","Color"),"c"]],rsi:[["n",TT("기간","Length"),"n"],["c",TT("색","Color"),"c"]],macd:[["f",TT("빠른 선","Fast"),"n"],["s",TT("느린 선","Slow"),"n"],["g",TT("신호선","Signal"),"n"]],vwap:[["c",TT("색","Color"),"c"]],vp:[["n",TT("가격 칸 수","Rows"),"n"]],ichi:[["a",TT("전환선 기간","Conversion"),"n"],["b",TT("기준선 기간","Base"),"n"],["c",TT("선행 기간","Leading span"),"n"]]};
  function ipDlg(k,btn){var old=document.getElementById("tvcIp");if(old){var same=old.__k===k;old.remove();if(same)return}var F=IPF[/^ma\d+$/.test(k)?"ma":k];if(!F)return;var q=S.ip[k];
    var w=document.createElement("div");w.id="tvcIp";w.className="tvc-menu tvc-ip";w.__k=k;w.innerHTML='<div class="mh">'+TT("지표 설정","Indicator settings")+'<button type="button" data-x="1" aria-label="close">✕</button></div>'+F.map(function(f){return'<label class="ipr"><span>'+f[1]+'</span>'+(f[2]==="c"?'<input type="color" data-f="'+f[0]+'" value="'+(q[f[0]]||"#888888")+'">':'<input type="number" step="'+(f[0]==="k"?"0.1":"1")+'" min="1" data-f="'+f[0]+'" value="'+q[f[0]]+'">')+"</label>"}).join("")+'<button type="button" class="ipd" data-def="1">'+TT("기본값","Defaults")+"</button>";
    document.body.appendChild(w);var r=btn.getBoundingClientRect();w.style.left=Math.max(6,Math.min(r.left,innerWidth-w.offsetWidth-6))+"px";w.style.top=Math.min(r.bottom+6,innerHeight-w.offsetHeight-6)+"px";
    w.addEventListener("input",function(e){var t=e.target,f=t.getAttribute("data-f");if(!f)return;if(t.type==="color")q[f]=t.value;else{var v=parseFloat(t.value);if(!isFinite(v)||v<=0)return;q[f]=f==="k"?v:Math.round(v)}indApply()});
    w.addEventListener("click",function(e){if(e.target.closest("[data-x]")){w.remove();return}if(e.target.closest("[data-def]")){S.ip[k]=IPDEF()[k];w.remove();indApply()}});
    w.addEventListener("keydown",function(e){if(e.key==="Escape"){e.stopPropagation();w.remove()}})}
  function menuClose(){var m=document.getElementById("tvcMenu");if(m){if(m.__b)m.__b.classList.remove("open");m.remove()}}
  function menu(btn,items,cb,keep,side){var was=document.getElementById("tvcMenu");if(was&&was.__b===btn){menuClose();return}menuClose();
    var m=document.createElement("div");m.id="tvcMenu";m.className="tvc-menu";m.__b=btn;btn.classList.add("open");
    m.innerHTML=items.map(function(it,i){if(it.h)return'<div class="mh">'+it.h+"</div>";return'<div class="mi'+(it.on?" on":"")+(it.chk?" chk":"")+'" data-i="'+i+'">'+(it.chk?'<i class="cb"></i>':"")+(it.ic?'<span class="ic">'+it.ic+"</span>":"")+"<span>"+it.t+"</span>"+(it.sc?'<em>'+it.sc+"</em>":"")+"</div>"}).join("");
    document.body.appendChild(m);var r=btn.getBoundingClientRect(),mw=m.offsetWidth,mh=m.offsetHeight;
    var x=side==="r"?r.right+6:r.left,y=side==="r"?r.top-4:r.bottom+4;x=Math.max(6,Math.min(x,innerWidth-mw-6));y=Math.max(6,Math.min(y,innerHeight-mh-6));m.style.left=x+"px";m.style.top=y+"px";
    m.addEventListener("click",function(e){var mi=e.target.closest(".mi");if(!mi)return;var it=items[+mi.getAttribute("data-i")];if(ACT)use(ACT);cb(it.k,it,mi);if(!keep)menuClose()})}
  function confirmClear(){var b=root.querySelector("[data-del]");if(b.__arm&&Date.now()-b.__arm<2500){b.__arm=0;b.classList.remove("arm");return true}b.__arm=Date.now();b.classList.add("arm");hint(TT("한 번 더 누르면 이 종목 그림을 모두 지웁니다","Click again to remove all"));setTimeout(function(){b.classList.remove("arm")},2500);return false}
  function hint(t){var h=pel&&pel.querySelector(".tvc-hint");if(h){h.textContent=t||"";h.classList.toggle("on",!!t);clearTimeout(h.__t);if(t)h.__t=setTimeout(function(){h.classList.remove("on")},2800)}}
  function fit(){if(!root||!card)return;var body=root.querySelector(".tvc-body"),top=root.querySelector(".tvc-top"),bot=root.querySelector(".tvc-bot");if(!body)return;var h;
    if(document.fullscreenElement===card)h=innerHeight-top.offsetHeight-bot.offsetHeight;
    else{if(!root.offsetParent)return;bleed();var r=card.getBoundingClientRect(),abs=r.top+(window.scrollY||0);h=innerHeight-abs-top.offsetHeight-bot.offsetHeight-footH()}
    body.style.height=Math.max(360,Math.round(h))+"px"}
  function bleed(){try{var pa=root.parentElement;if(!pa)return;var cs0=getComputedStyle(pa),pt=parseFloat(cs0.paddingTop)||0,pr=parseFloat(cs0.paddingRight)||0,pb=parseFloat(cs0.paddingBottom)||0,pl=parseFloat(cs0.paddingLeft)||0;root.style.margin=(-pt)+"px "+(-pr)+"px "+(-pb)+"px "+(-pl)+"px"}catch(e){}}
  function footH(){try{var el=document.elementFromPoint(innerWidth/2,innerHeight-3);while(el&&el!==document.body){if(card.contains(el))return 0;var p0=getComputedStyle(el).position;if(p0==="fixed"||p0==="sticky")return Math.min(60,innerHeight-el.getBoundingClientRect().top);el=el.parentElement}}catch(e){}return 0}
  function fsToggle(){try{if(document.fullscreenElement)document.exitFullscreen();else card.requestFullscreen()}catch(e){}}
  function shot(){if(!chart)return;try{var c=chart.takeScreenshot(),C=col(),pad=34,o=document.createElement("canvas");o.width=c.width;o.height=c.height+pad*(c.width/chart.timeScale().width()||1);var k=o.height-c.height,x=o.getContext("2d");
      x.fillStyle=C.dk||C.bb?"#0d0f14":"#ffffff";x.fillRect(0,0,o.width,o.height);x.drawImage(c,0,k);var s=k/pad;x.font="600 "+Math.round(14*s)+"px "+C.font;x.fillStyle=C.dk||C.bb?"#e6e6e6":"#1f2533";x.textBaseline="middle";
      var lg=pel.querySelector(".tvc-lg .l1");x.fillText((lg?lg.textContent:sym)+"",12*s,k/2);
      o.toBlob(function(b){var n="SAFE_"+(S.sym||"chart")+"_"+new Date().toISOString().slice(0,10)+".png";if(typeof saveBlob==="function")saveBlob(b,n);else{var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=n;a.click()}},"image/png")}catch(e){console.warn("shot",e)}}
  function scApply(){if(!chart)return;chart.priceScale("right").applyOptions({mode:S.sc.log?1:S.sc.pct?2:0})}
  function setRange(k){var r=RGS.filter(function(x){return x[0]===k})[0];if(!r)return;S.rg=k;var go=function(){if(!data.length)return;var last=times[times.length-1],d=new Date(last*1e3),from;
      if(k==="ALL"){chart.timeScale().fitContent();return}
      if(k==="YTD")from=Date.UTC(d.getUTCFullYear(),0,1)/1e3;else{var days={"1D":1,"5D":5,"1M":31,"3M":92,"6M":183,"1Y":365,"5Y":1826}[k];if(k==="1D"){var day=new Date(last*1e3).toISOString().slice(0,10);from=Date.parse(day+"T00:00:00Z")/1e3}else from=last-days*86400}
      var i=0;while(i<times.length-1&&times[i]<from)i++;chart.timeScale().setVisibleLogicalRange({from:i-.5,to:times.length-1+4})};
    if(S.tf!==r[2]){S.tf=r[2];save();open(S.sym,go)}else{go();save();tbUi()}}
  var dlgLeg=function(){};
  function legend(b){var lg=pel&&pel.querySelector(".tvc-lg");if(!lg)return;var C=col();if(!b){b=data[data.length-1]}if(!b)return;var i=data.indexOf(b),pv=i>0?data[i-1].close:b.open,dc=b.close-pv,ch=(b.close/pv-1)*100,cl=ch>=0?C.up:C.dn;
    var ex=isCx(sym)?TT("코인","CRYPTO"):/\.KS$/.test(sym)?"KOSPI":/\.KQ$/.test(sym)?"KOSDAQ":"US";var lab=S.names[S.sym]||S.sym;try{if(typeof co!=="undefined"&&co&&String(co.code).toUpperCase()===String(S.sym))lab=co.name}catch(e){}
    var h='<div class="l1"><b>'+esc2(lab)+"</b> · "+tfShort(S.tf)+" · "+ex+'</div><div class="l2"><span>'+TT("시","O")+' <b style="color:'+cl+'">'+fmtP(b.open)+"</b></span><span>"+TT("고","H")+' <b style="color:'+cl+'">'+fmtP(b.high)+"</b></span><span>"+TT("저","L")+' <b style="color:'+cl+'">'+fmtP(b.low)+"</b></span><span>"+TT("종","C")+' <b style="color:'+cl+'">'+fmtP(b.close)+'</b></span><b style="color:'+cl+'">'+(dc>=0?"+":"")+fmtP(dc)+" ("+(ch>=0?"+":"")+ch.toFixed(2)+"%)</b></div>";
    var IV=maS._iv||{},Q=S.ip,row=function(k,lab,val){var hid=S.ih&&S.ih[k];h+='<div class="l3'+(hid?" hid":"")+'" data-ik="'+k+'"><span class="nm">'+lab+"</span>"+(hid?"":" "+(val||""))+'<span class="ic"><button type="button" data-ika="eye" title="'+(hid?TT("보이기","Show"):TT("숨기기","Hide"))+'">'+(hid?ICON.eyeoff:ICON.eye)+"</button>"+(k!=="vol"?'<button type="button" data-ika="set" title="'+TT("설정","Settings")+'">'+ICON.gear+"</button>":"")+'<button type="button" data-ika="del" title="'+TT("지우기","Remove")+'">'+ICON.del+"</button></span></div>"};
    ["20","60","120","200"].forEach(function(n){var k="ma"+n;if(!has(k))return;var q=Q[k],pn=Math.max(1,q.n|0||+n),v="";if(i>=pn-1){var s=0;for(var j=i-pn+1;j<=i;j++)s+=data[j].close;v='<b style="color:'+q.c+'">'+fmtP(s/pn)+"</b>"}row(k,"MA "+pn,v)});
    if(has("bb"))row("bb","BB "+Q.bb.n+" "+Q.bb.k,IV.bbM&&IV.bbM[i]!=null?'<b style="color:'+Q.bb.c+'">'+fmtP(IV.bbU[i])+" · "+fmtP(IV.bbM[i])+" · "+fmtP(IV.bbL[i])+"</b>":"");
    var ish=Q.ichi.b|0||26;if(has("ichi"))row("ichi",TT("일목 구름","Ichimoku cloud"),IV.ich&&i>=ish&&IV.ich.a[i-ish]!=null&&IV.ich.b[i-ish]!=null?'<b style="color:#43A047">'+fmtP(IV.ich.a[i-ish])+'</b> <b style="color:#E53935">'+fmtP(IV.ich.b[i-ish])+"</b>":"");
    if(has("vwap"))row("vwap","VWAP",IV.vwap&&IV.vwap[i]!=null?'<b style="color:'+Q.vwap.c+'">'+fmtP(IV.vwap[i])+"</b>":"");
    if(has("vp"))row("vp",TT("매물대","Volume profile")+" "+Q.vp.n,"");
    if(has("rsi"))row("rsi","RSI "+Q.rsi.n,IV.rsi&&IV.rsi[i]!=null?'<b style="color:'+Q.rsi.c+'">'+IV.rsi[i].toFixed(1)+"</b>":"");
    if(has("macd"))row("macd","MACD "+Q.macd.f+" "+Q.macd.s+" "+Q.macd.g,IV.macd&&IV.macd.m[i]!=null?'<b style="color:#3B82F6">'+fmtP(IV.macd.m[i])+'</b> <b style="color:#F97316">'+(IV.macd.s[i]!=null?fmtP(IV.macd.s[i]):"")+"</b>":"");
    if(has("vol"))row("vol",TT("거래량","Vol"),'<b style="color:'+cl+'">'+fmtV(b.vol)+"</b>");
    var hasL3=h.indexOf('class="l3"')>=0;if(hasL3){if(S.lgFold)h=h.replace(/<div class="l3">[\s\S]*?<\/div>/g,"");h+='<button type="button" class="tvc-lgf'+(S.lgFold?" fold":"")+'" data-lgf="1" title="'+(S.lgFold?TT("지표 펼치기","Show indicator legend"):TT("지표 접기","Hide indicator legend"))+'"><svg viewBox="0 0 12 12"><path d="M3 7.5l3-3 3 3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'}lg.innerHTML=h}
  var esc2=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
  var fmtV=function(v){v=+v||0;var a=Math.abs(v);return a>=1e9?(v/1e9).toFixed(2)+"B":a>=1e6?(v/1e6).toFixed(2)+"M":a>=1e3?(v/1e3).toFixed(1)+"K":String(Math.round(v))};
  function mkChart(){var box=pel.querySelector(".tvc-ch"),C=col(),OPT={layout:{panes:{separatorColor:C.bd,separatorHoverColor:hexA(toHex(C.pri),.35)},background:{type:"solid",color:"transparent"},textColor:C.sub,fontFamily:C.font,fontSize:11,attributionLogo:false},grid:{vertLines:{color:C.grid},horzLines:{color:C.grid}},rightPriceScale:{borderColor:C.bd,scaleMargins:{top:.12,bottom:.08}},timeScale:{borderColor:C.bd,timeVisible:S.tf!=="D"&&S.tf!=="W",secondsVisible:false,rightOffset:8},crosshair:{mode:0,vertLine:{color:C.sub,labelBackgroundColor:C.pri},horzLine:{color:C.sub,labelBackgroundColor:C.pri}},localization:{priceFormatter:fmtP}};
    var L=LightweightCharts;
    if(!chart){box.innerHTML="";chart=L.createChart(box,Object.assign({autoSize:true},OPT));(function(PV){chart.timeScale().subscribeVisibleTimeRangeChange(function(){viewSoon(PV)})})(cur);var PX=cur;chart.subscribeCrosshairMove(function(pa){use(PX);var b=null;if(pa&&pa.logical!=null){var i=Math.round(pa.logical);if(i>=0&&i<data.length&&pa.point)b=data[i]}legend(b)})}
    else{chart.applyOptions(OPT);[cs,vs].concat(Object.keys(maS).map(function(k){return maS[k]}),maS._sub?maS._sub.list:[]).forEach(function(x){if(x&&x.setData)try{chart.removeSeries(x)}catch(e){}});dropPanes()}
    try{chart.priceScale("right").setAutoScale(true)}catch(e){}
    var K=S.cdl||CDLDEF(),T0="rgba(0,0,0,0)";if(S.ct==="b")cs=chart.addSeries(L.BarSeries,{upColor:K.bu,downColor:K.bd,thinBars:false });
    else if(S.ct==="l")cs=chart.addSeries(L.LineSeries,{color:C.pri,lineWidth:2 });
    else if(S.ct==="a")cs=chart.addSeries(L.AreaSeries,{lineColor:C.pri,lineWidth:2,topColor:hexA(toHex(C.pri),.28),bottomColor:hexA(toHex(C.pri),0)});
    else cs=chart.addSeries(L.CandlestickSeries,{upColor:S.ct==="h"||!K.body?T0:K.bu,downColor:K.body?K.bd:T0,borderVisible:!!K.bor||S.ct==="h"||!K.body,borderUpColor:K.bor?K.ou:K.bu,borderDownColor:K.bor?K.od:K.bd,wickVisible:!!K.wick,wickUpColor:K.wu,wickDownColor:K.wd});
    vs=chart.addSeries(L.HistogramSeries,{priceScaleId:"vol",priceFormat:{type:"volume"},lastValueVisible:false,priceLineVisible:false});chart.priceScale("vol").applyOptions({scaleMargins:{top:.8,bottom:0},visible:false});
    maS={};[["20","#EC4899"],["60","#8B5CF6"],["120","#10B981"],["200","#0EA5E9"],["bbU","#7C8BA1"],["bbM","#7C8BA1"],["bbL","#7C8BA1"],["vwap","#14B8A6"]].forEach(function(m){maS[m[0]]=chart.addSeries(L.LineSeries,{color:m[1],lineWidth:m[0]==="200"||m[0]==="vwap"?1.8:1.2,lineStyle:m[0]==="bbM"?2:0,lastValueVisible:false,priceLineVisible:false,crosshairMarkerVisible:false})});maS._sub=null;
    prim=new Prim();prim.P=cur;cs.attachPrimitive(prim);scApply();
    if(!box.__ev){box.__ev=1;bindEvents(box,cur)}stash()}
  function ema(src,n){var out=new Array(src.length).fill(null),k=2/(n+1),e=null,c=0,s0=0;for(var i=0;i<src.length;i++){var v=src[i];if(v==null)continue;if(e==null){s0+=v;c++;if(c===n){e=s0/n;out[i]=e}}else{e=v*k+e*(1-k);out[i]=e}}return out}
  function smaA(src,n){var out=new Array(src.length).fill(null),s0=0;for(var i=0;i<src.length;i++){s0+=src[i];if(i>=n)s0-=src[i-n];if(i>=n-1)out[i]=s0/n}return out}
  function hlMid(i,n){if(i<n-1)return null;var hi=-1e18,lo=1e18;for(var j=i-n+1;j<=i;j++){if(data[j].high>hi)hi=data[j].high;if(data[j].low<lo)lo=data[j].low}return(hi+lo)/2}
  function indCalc(){var n=data.length,C=data.map(function(b){return b.close}),I={bb:won("bb"),rsi:won("rsi"),macd:won("macd"),ichi:won("ichi"),vwap:won("vwap")},IV={},Q=S.ip;
    if(I.bb){var bn=Math.max(2,Q.bb.n|0||20),bk=+Q.bb.k||2,m=smaA(C,bn),u=new Array(n).fill(null),l=new Array(n).fill(null);for(var i=bn-1;i<n;i++){var s2=0;for(var j=i-bn+1;j<=i;j++)s2+=Math.pow(C[j]-m[i],2);var sd=Math.sqrt(s2/bn);u[i]=m[i]+bk*sd;l[i]=m[i]-bk*sd}IV.bbU=u;IV.bbM=m;IV.bbL=l}
    if(I.rsi){var rn=Math.max(2,Q.rsi.n|0||14),r=new Array(n).fill(null),ag=0,al=0;for(var i=1;i<n;i++){var d=C[i]-C[i-1],g=d>0?d:0,lo=d<0?-d:0;if(i<=rn){ag+=g;al+=lo;if(i===rn){ag/=rn;al/=rn;r[i]=al?100-100/(1+ag/al):100}}else{ag=(ag*(rn-1)+g)/rn;al=(al*(rn-1)+lo)/rn;r[i]=al?100-100/(1+ag/al):100}}IV.rsi=r}
    if(I.macd){var e1=ema(C,Q.macd.f|0||12),e2=ema(C,Q.macd.s|0||26),mm=C.map(function(_,i){return e1[i]!=null&&e2[i]!=null?e1[i]-e2[i]:null}),sg=ema(mm,Q.macd.g|0||9);IV.macd={m:mm,s:sg}}
    if(I.ichi){var tk=[],kj=[],a=[],b2=[];for(var i=0;i<n;i++){tk[i]=hlMid(i,Q.ichi.a|0||9);kj[i]=hlMid(i,Q.ichi.b|0||26);a[i]=tk[i]!=null&&kj[i]!=null?(tk[i]+kj[i])/2:null;b2[i]=hlMid(i,Q.ichi.c|0||52)}IV.ich={tk:tk,kj:kj,a:a,b:b2}}
    if(I.vwap){var vw=new Array(n).fill(null),pv=0,vv=0,key=null,intra=S.tf!=="D"&&S.tf!=="W",yr=n?new Date(times[n-1]*1e3).getUTCFullYear():0;for(var i=0;i<n;i++){var t=times[i],k2=intra?Math.floor(t/86400):(new Date(t*1e3).getUTCFullYear()===yr?1:0);if(!intra&&!k2)continue;if(k2!==key){key=k2;pv=0;vv=0}var b=data[i],tp=(b.high+b.low+b.close)/3,v=b.vol||0;pv+=tp*v;vv+=v;vw[i]=vv?pv/vv:tp}IV.vwap=vw}
    return IV}
  var ser=function(arr){var o=[];for(var i=0;i<arr.length;i++)if(arr[i]!=null&&isFinite(arr[i]))o.push({time:data[i].time,value:arr[i]});return o};
  function dropPanes(){try{var ps=chart.panes();for(var i=ps.length-1;i>0;i--)try{chart.removePane(i)}catch(e){}}catch(e){}}
  function indAll(){if(!chart)return;var I={rsi:won("rsi"),macd:won("macd")},IV=indCalc(),Q=S.ip;maS._iv=IV;
    ["20","60","120","200"].forEach(function(n){var q=Q["ma"+n];if(maS[n]){try{maS[n].applyOptions({color:q.c})}catch(e){}maS[n].setData(won("ma"+n)?sma(Math.max(1,q.n|0||+n)):[])}});
    ["bbU","bbM","bbL"].forEach(function(k){try{maS[k].applyOptions({color:Q.bb.c})}catch(e){}});try{maS.vwap.applyOptions({color:Q.vwap.c})}catch(e){}
    maS.bbU.setData(IV.bbU?ser(IV.bbU):[]);maS.bbM.setData(IV.bbM?ser(IV.bbM):[]);maS.bbL.setData(IV.bbL?ser(IV.bbL):[]);maS.vwap.setData(IV.vwap?ser(IV.vwap):[]);
    var want=(I.rsi?"r":"")+(I.macd?"m":""),SB=maS._sub;
    if(!SB||SB.k!==want){if(SB)SB.list.forEach(function(x){try{chart.removeSeries(x)}catch(e){}});dropPanes();SB={k:want,list:[]};var L=LightweightCharts,pi=1;
      if(I.rsi){SB.rsi=chart.addSeries(L.LineSeries,{color:Q.rsi.c,lineWidth:1.4,priceLineVisible:false,lastValueVisible:true,crosshairMarkerVisible:false,priceFormat:{type:"price",precision:1,minMove:.1}},pi);[70,30].forEach(function(v){SB.rsi.createPriceLine({price:v,color:"rgba(140,150,170,.6)",lineWidth:1,lineStyle:2,axisLabelVisible:false})});SB.list.push(SB.rsi);SB.rp=pi++}
      if(I.macd){SB.mh=chart.addSeries(L.HistogramSeries,{priceLineVisible:false,lastValueVisible:false},pi);SB.ml=chart.addSeries(L.LineSeries,{color:"#3B82F6",lineWidth:1.4,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false},pi);SB.ms=chart.addSeries(L.LineSeries,{color:"#F97316",lineWidth:1.2,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false},pi);SB.list.push(SB.mh,SB.ml,SB.ms);SB.mp=pi++}
      maS._sub=SB;try{var ps=chart.panes();ps[0].setStretchFactor(ps.length>2?.62:.76);for(var i=1;i<ps.length;i++)ps[i].setStretchFactor(ps.length>2?.19:.24)}catch(e){}}
    if(SB.rsi){try{SB.rsi.applyOptions({color:Q.rsi.c})}catch(e){}SB.rsi.setData(ser(IV.rsi||[]))}
    if(SB.mh){var M=IV.macd,h=[],C2=col();for(var i=0;i<data.length;i++)if(M.m[i]!=null&&M.s[i]!=null){var v=M.m[i]-M.s[i],pv2=i>0&&M.m[i-1]!=null&&M.s[i-1]!=null?M.m[i-1]-M.s[i-1]:v;h.push({time:data[i].time,value:v,color:v>=0?(v>=pv2?"rgba(38,166,154,.8)":"rgba(38,166,154,.4)"):(v<=pv2?"rgba(239,83,80,.8)":"rgba(239,83,80,.4)")})}SB.mh.setData(h);SB.ml.setData(ser(M.m));SB.ms.setData(ser(M.s))}}
  function indDraw(ctx,W,H){var I={ichi:won("ichi"),vp:won("vp")},IV=maS._iv;if(!IV||!chart)return;var vr=chart.timeScale().getVisibleLogicalRange();if(!vr)return;var n=data.length;
    if(I.ichi&&IV.ich){var K=IV.ich,lo=Math.max(0,Math.floor(vr.from)-30),hi=Math.min(n-1,Math.ceil(vr.to)+1);
      var seg=function(arr,sh,c,w){ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=w||1;var on=0;for(var i=lo;i<=hi;i++){var v=arr[i];if(v==null){on=0;continue}var x=X(i+sh),y=Yp(v);if(x==null||y==null){on=0;continue}if(!on){ctx.moveTo(x,y);on=1}else ctx.lineTo(x,y)}ctx.stroke()};
      for(var i=Math.max(lo,1);i<=hi;i++){var a0=K.a[i-1],b0=K.b[i-1],a1=K.a[i],b1=K.b[i];if(a0==null||b0==null||a1==null||b1==null)continue;var x0=X(i-1+26),x1=X(i+26);if(x0==null||x1==null)continue;ctx.beginPath();ctx.moveTo(x0,Yp(a0));ctx.lineTo(x1,Yp(a1));ctx.lineTo(x1,Yp(b1));ctx.lineTo(x0,Yp(b0));ctx.closePath();ctx.fillStyle=a1>=b1?"rgba(67,160,71,.16)":"rgba(244,67,54,.16)";ctx.fill()}
      }
    if(I.vp){var a=Math.max(0,Math.ceil(vr.from)),b=Math.min(n-1,Math.floor(vr.to));if(b-a<3)return;var hiP=-1e18,loP=1e18;for(var i=a;i<=b;i++){if(data[i].high>hiP)hiP=data[i].high;if(data[i].low<loP)loP=data[i].low}if(!(hiP>loP))return;
      var NB=Math.max(8,Math.min(80,S.ip.vp.n|0||28)),bins=new Array(NB).fill(0),up=new Array(NB).fill(0),st=(hiP-loP)/NB,tot=0;for(var i=a;i<=b;i++){var d=data[i],tp=(d.high+d.low+d.close)/3,k=Math.min(NB-1,Math.max(0,Math.floor((tp-loP)/st))),v=d.vol||0;bins[k]+=v;if(d.close>=d.open)up[k]+=v;tot+=v}if(!tot)return;
      var mx=Math.max.apply(null,bins),poc=bins.indexOf(mx),order=bins.map(function(v,i){return i}).sort(function(x,y){return bins[y]-bins[x]}),acc=0,va={};for(var q=0;q<order.length&&acc<tot*.7;q++){va[order[q]]=1;acc+=bins[order[q]]}
      var maxW=W*.24,C2=col();for(var k=0;k<NB;k++){if(!bins[k])continue;var y0=Yp(loP+st*(k+1)),y1=Yp(loP+st*k);if(y0==null||y1==null)continue;var hgt=Math.max(1,y1-y0-1),w=bins[k]/mx*maxW,wu=up[k]/bins[k]*w,al=va[k]?.38:.16;
        ctx.fillStyle=k===poc?"rgba(251,139,30,.55)":hexA(toHex(C2.up),al);ctx.fillRect(W-w,y0,wu,hgt);ctx.fillStyle=k===poc?"rgba(251,139,30,.4)":hexA(toHex(C2.dn),al);ctx.fillRect(W-w+wu,y0,w-wu,hgt)}
      var yp=Yp(loP+st*(poc+.5));if(yp!=null){ctx.setLineDash([4,3]);ctx.strokeStyle="rgba(251,139,30,.8)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,yp);ctx.lineTo(W,yp);ctx.stroke();ctx.setLineDash([]);ctx.font="600 10.5px "+C2.font;ctx.fillStyle="rgba(251,139,30,.95)";ctx.fillText("POC",4,yp-3)}}}
  function sma(n){var out=[],s=0;for(var i=0;i<data.length;i++){s+=data[i].close;if(i>=n)s-=data[i-n].close;if(i>=n-1)out.push({time:data[i].time,value:s/n})}return out}
  function paint(){if(!chart)return;var C=col(),ohlc=S.ct!=="l"&&S.ct!=="a";cs.setData(S.ct==="ha"?haData():data.map(function(b,i){return ohlc?barRow(b,i):{time:b.time,value:b.close}}));
    vs.setData(won("vol")?data.map(function(b){return{time:b.time,value:b.vol,color:hexA(b.close>=b.open?toHex(C.up):toHex(C.dn),.35)}}):[]);
    indAll();stash();tbUi();redraw();legend(null);frz()}
  function toHex(c){if(/^#/.test(c))return c;var m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c);return m?"#"+[m[1],m[2],m[3]].map(function(x){return("0"+(+x).toString(16)).slice(-2)}).join(""):"#888888"}
  async function open(q,after){if(!root||!cur)return;var P=cur;P.ready=0;var lg=pel.querySelector(".tvc-lg");if(lg)lg.innerHTML='<div class="l1">'+TT("불러오는 중…","Loading…")+"</div>";sel=null;place=null;menuClose();fit();
    try{var rs=await load(q);use(P);data=rs.out;sym=rs.s;S.sym=rs.q;P.last=Date.now();times=data.map(function(b){return tnum(b.time)});mkChart();paint();chart.timeScale().fitContent();if(data.length>220)chart.timeScale().setVisibleLogicalRange({from:data.length-200,to:data.length+8});
      if(after)after();else if(S.rg){var k=S.rg;S.rg=null;setRange(k)}if(!after)viewRestore(P);else P.ready=1;save();if(ACT&&ACT!==P)use(ACT);symUi();tbUi()}
    catch(e){use(P);if(lg)lg.innerHTML='<div class="l1">'+esc2(String(e&&e.message||e))+"</div>"}}
  function init(el){if(!el)return;if(root!==el){shell(el);layout(S.lay||"1");srvPull()}else if(Date.now()-SRV.pulled>20000)srvPull();setTimeout(fit,0)}
  function dlg(d){var old=document.getElementById("tvcDlg");if(old)old.remove();var pre=JSON.stringify(draws()),st=stOf(d),bak=JSON.stringify(st),isF=d.type==="fibch";
    var sel2=function(k,opts,v){return'<select data-k="'+k+'">'+opts.map(function(o){return'<option value="'+o[0]+'"'+(String(o[0])===String(v)?" selected":"")+">"+o[1]+"</option>"}).join("")+"</select>"};
    var lwSel=function(v){return sel2("lw",[[1,"━ 1px"],[2,"━ 2px"],[3,"━ 3px"],[4,"━ 4px"]],v)},lsSel=function(v){return sel2("ls",[[0,TT("실선","Solid")],[1,TT("파선","Dashed")],[2,TT("점선","Dotted")]],v)};
    var h='<div class="tvc-dlg-in"><div class="tvc-dlg-h"><b>'+nm(d.type)+'</b><button type="button" data-x="close" aria-label="close">✕</button></div><div class="tvc-dlg-tab"><span class="on">'+TT("스타일","Style")+'</span></div><div class="tvc-dlg-b">';
    if(isF){h+='<div class="r"><span>'+TT("레벨 선","Levels line")+"</span>"+lwSel(st.lw)+lsSel(st.ls)+"</div>"+
      '<div class="r"><span>'+TT("연장","Extend")+'</span><label><input type="checkbox" data-k="extL"'+(st.extL?" checked":"")+"> "+TT("왼쪽","Left")+'</label><label><input type="checkbox" data-k="extR"'+(st.extR?" checked":"")+"> "+TT("오른쪽","Right")+"</label></div>"+
      '<div class="lv">'+st.lv.map(function(x,i){return'<div class="lvr'+(x.on?"":" off")+'"><input type="checkbox" data-lv="'+i+'" data-f="on"'+(x.on?" checked":"")+'><input type="text" inputmode="decimal" data-lv="'+i+'" data-f="v" value="'+x.v+'"><input type="color" data-lv="'+i+'" data-f="c" value="'+x.c+'"></div>'}).join("")+"</div>"+
      '<div class="r"><span>'+TT("한 가지 색","Use one color")+'</span><label><input type="checkbox" data-k="oneOn"'+(st.one?" checked":"")+'></label><input type="color" data-k="one" value="'+(st.one||"#4F74A8")+'"></div>'+
      '<div class="r"><label class="cb"><input type="checkbox" data-k="bg"'+(st.bg?" checked":"")+"> "+TT("배경","Background")+'</label><input type="range" min="0" max="100" data-k="bgA" value="'+st.bgA+'"><em class="bga">'+st.bgA+"%</em></div>"+
      '<div class="r"><label class="cb"><input type="checkbox" data-k="price"'+(st.price?" checked":"")+"> "+TT("가격","Prices")+"</label></div>"+
      '<div class="r"><label class="cb"><input type="checkbox" data-k="lvl"'+(st.lvl?" checked":"")+"> "+TT("레벨","Levels")+"</label>"+sel2("lvm",[["v",TT("값","Values")],["p",TT("퍼센트","Percents")]],st.lvm)+"</div>"+
      '<div class="r"><span>'+TT("라벨","Labels")+"</span>"+sel2("labH",[["l",TT("왼쪽","Left")],["c",TT("가운데","Center")],["r",TT("오른쪽","Right")]],st.labH)+sel2("labV",[["t",TT("위","Top")],["m",TT("가운데","Middle")],["b",TT("아래","Bottom")]],st.labV)+"</div>"+
      '<div class="r"><span>'+TT("글자 크기","Font size")+"</span>"+sel2("fs",[10,11,12,14,16,20,24,28].map(function(n){return[n,n]}),st.fs)+"</div>"}
    else{h+='<div class="r"><span>'+TT("선","Line")+'</span><input type="color" data-k="c" value="'+(st.c||"#4F74A8")+'">'+lwSel(st.lw)+lsSel(st.ls)+"</div>"}
    h+='</div><div class="tvc-dlg-f"><button type="button" class="btn-sm" data-x="def" title="'+TT("새로 그리는 그림에 이 스타일 사용","Use for new drawings")+'">'+TT("기본 스타일로 저장","Save as default")+'</button><button type="button" class="btn-sm" data-x="reset">'+TT("처음 값","Reset")+'</button><span></span><button type="button" class="btn-sm" data-x="cancel">'+TT("취소","Cancel")+'</button><button type="button" class="btn-sm btn-solid" data-x="ok">'+TT("확인","OK")+"</button></div></div>";
    var w=document.createElement("div");w.id="tvcDlg";w.className="tvc-dlg";w.innerHTML=h;document.body.appendChild(w);
    var apply=function(t){var k=t.getAttribute("data-k"),li=t.getAttribute("data-lv");
      if(li!=null){var x=st.lv[+li],f=t.getAttribute("data-f");if(f==="on"){x.on=t.checked?1:0;t.parentNode.classList.toggle("off",!t.checked)}else if(f==="v"){var v=parseFloat(t.value);if(isFinite(v))x.v=v}else x.c=t.value}
      else if(k==="oneOn"){st.one=t.checked?(w.querySelector('[data-k="one"]').value):""}else if(k==="one"){if(w.querySelector('[data-k="oneOn"]').checked)st.one=t.value}
      else if(k==="bgA"){st.bgA=+t.value;w.querySelector(".bga").textContent=t.value+"%"}
      else if(k){st[k]=t.type==="checkbox"?(t.checked?1:0):/^(lw|ls|fs)$/.test(k)?+t.value:t.value}
      redraw()};
    w.addEventListener("input",function(e){apply(e.target)});w.addEventListener("change",function(e){apply(e.target)});
    var close=function(keep){if(!keep){d.st=JSON.parse(bak)}else{if(JSON.stringify(d.st)!==bak)snapH(pre);save()}tbUi();w.remove();redraw()};
    w.addEventListener("click",function(e){var b=e.target.closest("[data-x]");if(!b)return;var x=b.getAttribute("data-x");
      if(x==="close"||x==="cancel")close(false);else if(x==="ok")close(true);
      else if(x==="def"){if(isF)S.defFib=JSON.parse(JSON.stringify(st));else S.defRay=JSON.parse(JSON.stringify(st));save();b.textContent=TT("저장됨","Saved")}
      else if(x==="reset"){d.st=isF?FIBDEF():RAYDEF();save();w.remove();redraw();dlg(d)}});
    w.addEventListener("keydown",function(e){if(e.key==="Escape"){e.stopPropagation();close(false)}if(e.key==="Enter"&&e.target.tagName!=="SELECT"){close(true)}})}
  window.SXTVC={_d:function(){return data},init:init,open:open,theme:function(){var a=cur;PN.forEach(function(P){use(P);if(chart&&data.length){mkChart();paint()}});use(a)}};
  var SOL="var(--gl-solid,var(--card,#fff))",HV="color-mix(in srgb,var(--text) 8%,transparent)",ON="color-mix(in srgb,var(--primary) 16%,transparent)";
  var st=document.createElement("style");st.textContent=
    ".card.tvc,#pane-tvc .card.tvc,html[data-skin] #pane-tvc .card.tvc,html[data-theme] #pane-tvc .card.tvc{padding:0!important;overflow:hidden;border-radius:0!important;border:0!important;border-top:1px solid var(--border)!important;box-shadow:none!important;margin:0!important}.card.tvc.tvc-full,.card.tvc:fullscreen{background:var(--bg,#0d0f14);border-radius:0}"+
    ".tvc-top,.tvc-bot{display:flex;align-items:center;gap:2px;padding:0 6px;overflow:hidden;white-space:nowrap}.tvc-top{height:36px;border-bottom:1px solid var(--border)}.tvc-bot{height:28px;border-top:1px solid var(--border)}.tvc-sp{flex:1}"+
    ".tvc-vs{flex:none;width:1px;height:20px;background:var(--border);margin:0 5px}"+
    ".tvc-b{all:unset;box-sizing:border-box;flex:none;height:28px;min-width:28px;padding:0 5px;display:inline-flex;align-items:center;justify-content:center;gap:5px;border-radius:5px;color:var(--text);cursor:pointer}.tvc-b svg{width:20px;height:20px}.tvc-b b{font-size:13.5px;font-weight:700}.tvc-bt span{font-size:13.5px;font-weight:600}"+
    ".tvc-b svg.tvc-dn{width:10px;height:10px;opacity:.7}.tvc-b:hover,.tvc-b.open{background:"+HV+"}.tvc-b:disabled{opacity:.3;cursor:default;background:none}"+
    ".tvc-sym{all:unset;box-sizing:border-box;flex:none;display:flex;align-items:center;gap:4px;height:28px;padding:0 12px 0 8px;border-radius:16px;background:"+HV+";cursor:pointer}.tvc-sym svg{width:17px;height:17px;color:var(--text-sub)}.tvc-sym input{all:unset;width:110px;font-size:14px;font-weight:700;color:var(--text);text-transform:uppercase}.tvc-sym input::placeholder{text-transform:none;font-weight:500;color:var(--text-sub)}"+
    ".tvc-body{display:flex;height:620px}.tvc-tb{flex:none;width:38px;display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 0;border-right:1px solid var(--border)}"+
    ".tvc-tb button{all:unset;box-sizing:border-box;width:32px;height:32px;display:grid;place-items:center;border-radius:5px;color:var(--text);cursor:pointer;position:relative}.tvc-tb button svg{width:24px;height:24px}"+
    ".tvc-tb button:hover{background:"+HV+"}.tvc-tb button.on{background:"+ON+";color:var(--primary)}.tvc-tb button.arm{color:var(--up,#e5484d);background:color-mix(in srgb,var(--up,#e5484d) 14%,transparent)}"+
    ".tvc-g{position:relative}.tvc-tb .tvc-g .tvc-ar{position:absolute;right:-6px;top:50%;transform:translateY(-50%);width:10px;height:20px;border-radius:3px;opacity:0;color:var(--text-sub)}.tvc-tb .tvc-g .tvc-ar svg{width:6px;height:10px}.tvc-g:hover .tvc-ar,.tvc-tb .tvc-ar.open{opacity:1}"+
    ".tvc-tb [data-mag] em{position:absolute;right:4px;bottom:4px;font-style:normal;font-size:8.5px;font-weight:800;line-height:1}.tvc-tb [data-mag][data-lv='1'] em::after{content:'W'}.tvc-tb [data-mag][data-lv='2'] em::after{content:'S'}"+
    ".tvc-sep{flex:none;width:22px;height:1px;margin:5px 0;background:var(--border)}"+
    ".tvc-main{flex:1;min-width:0;display:grid;grid-template:1fr/1fr}.tvc-main[data-lay='2v']{grid-template:1fr/1fr 1fr}.tvc-main[data-lay='2h']{grid-template:1fr 1fr/1fr}.tvc-main[data-lay='3']{grid-template:1fr 1fr/1fr 1fr}.tvc-main[data-lay='3']>.tvc-chw:first-child{grid-row:1/3}.tvc-main[data-lay='4']{grid-template:1fr 1fr/1fr 1fr}"+
    ".tvc-nav{position:absolute;left:50%;bottom:40px;transform:translateX(-50%);z-index:4;display:flex;gap:6px;opacity:0;pointer-events:none;transition:opacity .15s}.tvc-nav.on{opacity:1;pointer-events:auto}.tvc-nav button{all:unset;width:28px;height:28px;display:grid;place-items:center;border-radius:6px;background:"+SOL+";border:1px solid var(--border);color:var(--text);cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)}.tvc-nav button:hover{color:var(--primary)}.tvc-nav button[data-nv=reset]{margin-left:6px}.tvc-nav svg{width:16px;height:16px}"+
    ".tvc-chw{min-width:0;min-height:0;position:relative}.tvc-ch{position:absolute;inset:0}.tvc-main:not([data-lay='1'])>.tvc-chw::before{content:'';position:absolute;inset:0;border:.5px solid var(--border);pointer-events:none;z-index:5}.tvc-main:not([data-lay='1'])>.tvc-chw.act::after{content:'';position:absolute;inset:0;border:1.5px solid var(--primary);pointer-events:none;z-index:6}"+
    ".tvc-sym b{font-size:14px;font-weight:700;color:var(--text);min-width:60px;text-align:left}.tvc-dlg-in.tvc-sd-in{width:min(680px,94vw);height:min(560px,86vh)}.tvc-sd-q{cursor:text;display:flex;align-items:center;gap:8px;margin:4px 18px 0;padding:0 10px;height:40px;border:1px solid var(--border);border-radius:7px}.tvc-sd-q svg{width:20px;height:20px;color:var(--text-sub)}.tvc-sd-q input{all:unset;flex:1;font-size:15px;color:var(--text);caret-color:var(--primary);cursor:text;min-width:0}.tvc-sd-q:focus-within{border-color:var(--primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--primary) 22%,transparent)}"+
    ".tvc-sd-c{display:flex;gap:6px;padding:10px 18px;border-bottom:1px solid var(--border);overflow:hidden}.tvc-sd-c button{all:unset;cursor:pointer;font-size:12.5px;font-weight:600;padding:5px 11px;border-radius:999px;background:color-mix(in srgb,var(--text) 7%,transparent);color:var(--text)}.tvc-sd-c button.on{background:var(--text);color:var(--card,#fff)}"+
    ".tvc-sd-l{flex:1;overflow:auto;padding:4px 0}.tvc-sd-h{padding:8px 18px 4px;font-size:11.5px;color:var(--text-sub)}.tvc-sd-r{display:grid;grid-template-columns:110px minmax(0,1fr) 60px 70px 26px;align-items:center;gap:12px;padding:9px 18px;cursor:pointer;font-size:13.5px}.tvc-sd-r:hover,.tvc-sd-r.on{background:color-mix(in srgb,var(--text) 8%,transparent)}"+
    ".tvc-lgf{all:unset;pointer-events:auto;display:grid;place-items:center;width:22px;height:18px;margin-top:3px;border-radius:4px;border:1px solid var(--border);background:color-mix(in srgb,var(--gl-solid,var(--card,#fff)) 80%,transparent);color:var(--text-sub);cursor:pointer}.tvc-lgf:hover{color:var(--text)}.tvc-lgf svg{width:12px;height:12px}.tvc-lgf.fold svg{transform:rotate(180deg)}"+
    ".tvc-dlg-b label.wide{width:auto}.tvc-dlg-b .r.sep{min-height:1px;height:1px;background:var(--border);margin:2px 0}.tvc-dlg-b .lbl{width:60px;flex:none;color:var(--text-sub);font-size:13px}.tvc-dlg-b .bgs{display:flex;flex-wrap:wrap;gap:6px}.tvc-dlg-b .bgs button,.tvc-dlg-b .bgs .cust{all:unset;display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border:1px solid var(--border);border-radius:6px;font-size:12.5px;cursor:pointer}.tvc-dlg-b .bgs button.on{border-color:var(--primary);color:var(--primary)}.tvc-dlg-b .bgs i{width:14px;height:14px;border-radius:3px;border:1px solid var(--border)}.tvc-dlg-b .bgs .cust input{width:18px;height:18px}.tvc-dlg-b .note{margin:0;font-size:12px;color:var(--text-sub)}"+
    ".tvc-lg .l3{position:relative;display:flex;align-items:center;gap:5px;pointer-events:auto;border-radius:3px}.tvc-lg .l3 .nm{color:var(--text-sub)}.tvc-lg .l3.hid{opacity:.55}.tvc-lg .l3 .ic{display:none;gap:1px;margin-left:4px}.tvc-lg .l3:hover .ic{display:inline-flex}.tvc-lg .l3:hover{outline:1px solid var(--border)}.tvc-lg .l3 .ic button{all:unset;width:20px;height:18px;display:grid;place-items:center;border-radius:3px;color:var(--text-sub);cursor:pointer}.tvc-lg .l3 .ic button:hover{color:var(--text);background:color-mix(in srgb,var(--text) 10%,transparent)}.tvc-lg .l3 .ic svg{width:15px;height:15px}"+
    ".tvc-ip{min-width:210px;padding:6px 0 8px}.tvc-ip .mh{display:flex;align-items:center;justify-content:space-between}.tvc-ip .mh button{all:unset;cursor:pointer;color:var(--text-sub);padding:0 4px}.tvc-ip .ipr{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:5px 14px;font-size:13px}.tvc-ip .ipr input[type=number]{width:70px;font:inherit;font-size:13px;padding:3px 6px;border:1px solid var(--border);border-radius:5px;background:transparent;color:var(--text)}.tvc-ip .ipr input[type=color]{width:30px;height:24px;padding:0;border:1px solid var(--border);border-radius:4px;background:none}.tvc-ip .ipd{all:unset;cursor:pointer;margin:6px 14px 0;font-size:12px;color:var(--text-sub)}"+
    ".tvc-sd-r .st{all:unset;width:24px;height:24px;display:grid;place-items:center;border-radius:5px;color:var(--text-sub);cursor:pointer;opacity:.55}.tvc-sd-r .st:hover,.tvc-sd-r:hover .st{opacity:1}.tvc-sd-r .st.on{color:var(--primary);opacity:1}.tvc-sd-r .st svg{width:16px;height:16px}.tvc-star.on{color:var(--primary)}.tvc-b.tvc-star svg{width:20px;height:20px}"+
    ".tvc-sd-r .tk{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tvc-sd-r .nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text)}.tvc-sd-r .ty,.tvc-sd-r .ex{font-size:12px;color:var(--text-sub);text-align:right;white-space:nowrap}.tvc-sd-e{padding:24px 18px;color:var(--text-sub);font-size:13px;margin:0}"+
    ".tvc-lg{position:absolute;left:10px;top:6px;z-index:3;pointer-events:none;font-size:12.5px;line-height:1.6;color:var(--text-sub);font-variant-numeric:tabular-nums;max-width:calc(100% - 90px)}.tvc-lg>div{width:fit-content;padding:0 5px;border-radius:3px;background:color-mix(in srgb,var(--gl-solid,var(--card,#fff)) 78%,transparent)}.tvc-lg .l1{display:inline-block;margin-right:4px;color:var(--text)}.tvc-lg .l1 b{font-size:14px;font-weight:700;pointer-events:auto;cursor:pointer;border-radius:3px;padding:0 2px;margin:0 -2px}.tvc-lg .l1 b:hover{background:color-mix(in srgb,var(--text) 10%,transparent)}.tvc-lg .l2{display:inline-block}.tvc-lg .l2 span{margin-right:8px}.tvc-lg b{font-weight:600}"+
    ".tvc-fl{position:absolute;top:34px;left:50%;transform:translateX(-50%);z-index:4;display:none;align-items:center;gap:2px;padding:3px;background:"+SOL+";border:1px solid var(--border);border-radius:7px;box-shadow:0 6px 20px rgba(0,0,0,.25)}.tvc-fl.on{display:flex}.tvc-fl b{font-size:12.5px;font-weight:600;padding:0 8px;color:var(--text)}"+
    ".tvc-flc{position:relative;width:20px;height:20px;margin:0 5px;border-radius:5px;border:1px solid var(--border);cursor:pointer;overflow:hidden}.tvc-flc input{position:absolute;inset:-6px;width:40px;height:40px;opacity:0;cursor:pointer}.tvc-fl .tvc-flw{width:auto;padding:0 6px;font-size:12px;font-weight:600}"+
    ".tvc-fl button{all:unset;width:30px;height:30px;display:grid;place-items:center;border-radius:5px;color:var(--text);cursor:pointer}.tvc-fl button:hover{background:"+HV+"}.tvc-fl svg{width:22px;height:22px}"+
    ".tvc-hint{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:4;pointer-events:none;font-size:12.5px;padding:6px 12px;border-radius:6px;background:"+SOL+";border:1px solid var(--border);color:var(--text);opacity:0;transition:opacity .2s}.tvc-hint.on{opacity:1}"+
    ".tvc-bot button{all:unset;flex:none;padding:3px 6px;border-radius:4px;font-size:12px;font-weight:600;color:var(--text);cursor:pointer}.tvc-bot button:hover{background:"+HV+"}.tvc-bot button.on{color:var(--primary);background:"+ON+"}.tvc-rg{display:flex;gap:1px}.tvc-clk{font-size:12.5px;color:var(--text-sub);font-variant-numeric:tabular-nums;margin-right:2px}"+
    ".tvc-menu{position:fixed;z-index:9100;min-width:190px;padding:6px 0;background:"+SOL+";color:var(--text);border:1px solid var(--border);border-radius:7px;box-shadow:0 12px 34px rgba(0,0,0,.3)}"+
    ".tvc-menu .mh{padding:8px 14px 4px;font-size:11.5px;color:var(--text-sub)}.tvc-menu .mi{display:flex;align-items:center;gap:10px;padding:7px 14px;font-size:13.5px;cursor:pointer;white-space:nowrap}.tvc-menu .mi:hover{background:"+HV+"}"+
    ".tvc-menu .mi.on:not(.chk){color:var(--primary);background:"+ON+"}.tvc-menu .ic svg{width:24px;height:24px;display:block}.tvc-menu em{margin-left:auto;padding-left:20px;font-style:normal;font-size:12px;color:var(--text-sub)}"+
    ".tvc-menu .cb{width:14px;height:14px;border:1.5px solid var(--text-sub);border-radius:3px;flex:none;box-sizing:border-box}.tvc-menu .chk.on .cb{background:var(--primary);border-color:var(--primary);box-shadow:inset 0 0 0 2px "+SOL+"}"+
    ".tvc-dlg{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.28);display:grid;place-items:center}.tvc-dlg-in{width:min(440px,94vw);max-height:88vh;display:flex;flex-direction:column;background:var(--card,#fff);color:var(--text);border:1px solid var(--border);border-radius:10px;box-shadow:0 18px 50px rgba(0,0,0,.35)}"+
    ".tvc-dlg-h{display:flex;align-items:center;justify-content:space-between;padding:14px 18px 6px}.tvc-dlg-h b{font-size:17px}.tvc-dlg-h button{all:unset;cursor:pointer;font-size:16px;color:var(--text-sub);padding:4px}"+
    ".tvc-dlg-tab{padding:0 18px;border-bottom:1px solid var(--border)}.tvc-dlg-tab span{display:inline-block;padding:8px 0;font-weight:700;border-bottom:2px solid var(--text)}"+
    ".tvc-dlg-b{overflow:auto;padding:12px 18px;display:flex;flex-direction:column;gap:10px}.tvc-dlg-b .r{display:flex;align-items:center;gap:8px;min-height:30px}.tvc-dlg-b .r>span{width:92px;flex:none;color:var(--text-sub);font-size:13px}"+
    ".tvc-dlg-b select,.tvc-dlg-b input[type=text]{font:inherit;font-size:13px;padding:4px 6px;border:1px solid var(--border);border-radius:6px;background:var(--card,#fff);color:var(--text)}.tvc-dlg-b label{display:inline-flex;align-items:center;gap:5px;font-size:13px;cursor:pointer}.tvc-dlg-b label.cb{width:92px;flex:none}"+
    ".tvc-dlg-b input[type=color]{width:30px;height:26px;padding:0;border:1px solid var(--border);border-radius:5px;background:none;cursor:pointer}.tvc-dlg-b input[type=range]{flex:1}.tvc-dlg-b .bga{font-style:normal;font-size:12px;color:var(--text-sub);width:36px;text-align:right}"+
    ".tvc-dlg-b .lv{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px}.tvc-dlg-b .lvr{display:flex;align-items:center;gap:6px}.tvc-dlg-b .lvr input[type=text]{width:70px}.tvc-dlg-b .lvr.off input[type=text]{opacity:.5}"+
    ".tvc-dlg-f{display:flex;align-items:center;gap:8px;padding:12px 18px;border-top:1px solid var(--border)}.tvc-dlg-f span{flex:1}"+
    "@media (max-width:720px){.tvc-bt span,.tvc-clk,.tvc-bot .tvc-vs{display:none}.tvc-sym input{width:80px}.tvc-rg button{padding:4px 5px}}";
  document.head.appendChild(st);
})();
