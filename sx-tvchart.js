/* SAFE 차트 (트레이딩 › 차트) : Lightweight Charts + 자체 그리기 (레이 · 피보나치 채널 · 자석) */
(function(){
  if(window.SXTVC)return;
  var TT=function(a,b){return typeof T==="function"?T(a,b):a};
  var LSK="safe_tvc_v1";
  var S={sym:null,tf:"D",magnet:1,tool:null,draw:{},ma:{20:1,60:1,120:0},vol:1};
  try{var sv=JSON.parse(LSX.getItem(LSK)||"null");if(sv)Object.assign(S,sv,{tool:null})}catch(e){}
  var save=function(){try{LSX.setItem(LSK,JSON.stringify({sym:S.sym,tf:S.tf,magnet:S.magnet,draw:S.draw,ma:S.ma,vol:S.vol,defFib:S.defFib||null,defRay:S.defRay||null}))}catch(e){}};
  var FLV=[[0,"#787B86",1],[0.236,"#F23645",1],[0.382,"#FF9800",1],[0.5,"#4CAF50",1],[0.618,"#089981",1],[0.786,"#00BCD4",1],[1,"#787B86",1],[1.618,"#2962FF",1],[2.618,"#F23645",1],[3.618,"#9C27B0",1],[4.236,"#E91E63",1],[1.272,"#F7C97E",0],[1.414,"#F2A1A8",0],[2.272,"#F7C97E",0],[2.414,"#A3D3A0",0],[2,"#7FCBB8",0],[3,"#7ADCE4",0],[3.272,"#B4B4B4",0],[3.414,"#8EA9F6",0],[4,"#F29BA8",0],[4.272,"#C690D4",0],[4.414,"#F08CB0",0],[4.618,"#F7C97E",0],[4.764,"#7FCBB8",0]];
  var FIBDEF=function(){return{lw:1,ls:0,extL:1,extR:1,lv:FLV.map(function(x){return{v:x[0],c:x[1],on:x[2]}}),one:"",bg:1,bgA:20,price:1,lvl:1,lvm:"v",labH:"l",labV:"m",fs:12}};
  var RAYDEF=function(){return{c:"",lw:2,ls:0}};
  var stOf=function(d){if(!d.st)d.st=JSON.parse(JSON.stringify(d.type==="fibch"?(S.defFib||FIBDEF()):(S.defRay||RAYDEF())));return d.st};
  var DASH=function(ls,w){return ls===1?[6,4]:ls===2?[Math.max(1,w),3]:[]};
  var FIB=[[0,"#787B86"],[0.236,"#F23645"],[0.382,"#FF9800"],[0.5,"#4CAF50"],[0.618,"#089981"],[0.786,"#00BCD4"],[1,"#787B86"],[1.618,"#2962FF"],[2.618,"#F23645"],[3.618,"#9C27B0"],[4.236,"#E91E63"]];
  var root,chart,cs,vs,maS={},data=[],times=[],sym=null,curSym=null,prim=null,sel=null,place=null,drag=null,hover=null;
  var css=function(n,d){var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||d};
  var col=function(){var dk=document.documentElement.getAttribute("data-theme")==="dark",bb=document.documentElement.getAttribute("data-skin")==="bb";return{dk:dk,bb:bb,up:css("--up","#e5484d"),dn:css("--dn","#3b82f6"),tx:bb?"#e6e6e6":css("--text",dk?"#e8ebf2":"#1f2533"),sub:css("--text-sub",dk?"#9aa3b5":"#6b7280"),grid:dk||bb?"rgba(255,255,255,.06)":"rgba(20,30,60,.06)",bd:dk||bb?"rgba(255,255,255,.14)":"rgba(20,30,60,.14)",pri:bb?"#fb8b1e":css("--primary","#3651c9"),font:getComputedStyle(document.body).fontFamily}};
  /* ---------- data ---------- */
  var OFF=function(s){return/\.(KS|KQ)$/.test(s)?9*3600:-5*3600};
  async function fetchBars(s,iv){var d=await edgeCall("deriv-data",{action:"intra",code:s,iv:iv});return(d&&d.bars||[]).filter(function(b){return b&&b.c>0})}
  function aggDaily(B,s){var off=OFF(s),m={},out=[];B.forEach(function(b){var k=new Date(b.t+off*1e3).toISOString().slice(0,10),x=m[k];if(!x){x=m[k]={time:k,open:b.o,high:b.h,low:b.l,close:b.c,vol:b.vol||0};out.push(x)}else{x.high=Math.max(x.high,b.h);x.low=Math.min(x.low,b.l);x.close=b.c;x.vol+=b.vol||0}});return out}
  function aggWeekly(D){var out=[],cur=null;D.forEach(function(b){var d=new Date(b.time+"T00:00:00Z"),wd=(d.getUTCDay()+6)%7,mon=new Date(d.getTime()-wd*864e5).toISOString().slice(0,10);if(!cur||cur.time!==mon){cur={time:mon,open:b.open,high:b.high,low:b.low,close:b.close,vol:b.vol};out.push(cur)}else{cur.high=Math.max(cur.high,b.high);cur.low=Math.min(cur.low,b.low);cur.close=b.close;cur.vol+=b.vol}});return out}
  async function load(q){q=String(q||"").trim().toUpperCase();if(!q)return;var cands=/^\d{6}$/.test(q)?[q+".KS",q+".KQ"]:[q];var tf=S.tf,iv={"1":"1m","5":"5m","15":"15m","60":"1h","D":"1h","W":"1h"}[tf]||"1h",B=[],s=null;
    for(var i=0;i<cands.length;i++){try{B=await fetchBars(cands[i],iv)}catch(e){B=[]}if(B.length){s=cands[i];break}}
    if(!B.length)throw new Error(TT("시세를 받지 못했습니다","No price data"));
    var off=OFF(s),out;
    if(tf==="D")out=aggDaily(B,s);else if(tf==="W")out=aggWeekly(aggDaily(B,s));else out=B.map(function(b){return{time:Math.round(b.t/1e3)+off,open:b.o,high:b.h,low:b.l,close:b.c,vol:b.vol||0}});
    var seen={};out=out.filter(function(b){var k=String(b.time);if(seen[k])return false;seen[k]=1;return true});
    sym=s;S.sym=q;save();return out}
  /* time <-> logical */
  var tnum=function(t){return typeof t==="string"?Date.parse(t+"T00:00:00Z")/1e3:t};
  function t2l(t){var n=times.length;if(!n)return 0;if(t<=times[0])return(t-times[0])/Math.max(1,times[1]-times[0]||1);if(t>=times[n-1]){var step=n>1?times[n-1]-times[n-2]:86400;return n-1+(t-times[n-1])/(step||86400)}var lo=0,hi=n-1;while(hi-lo>1){var m=(lo+hi)>>1;if(times[m]<=t)lo=m;else hi=m}return lo+(t-times[lo])/Math.max(1,times[hi]-times[lo])}
  function l2t(l){var n=times.length;if(!n)return 0;if(l<=0)return times[0]+l*(n>1?times[1]-times[0]:86400);if(l>=n-1)return times[n-1]+(l-(n-1))*(n>1?times[n-1]-times[n-2]:86400);var i=Math.floor(l),f=l-i;return times[i]+f*(times[i+1]-times[i])}
  var X=function(l){return chart.timeScale().logicalToCoordinate(l)},Yp=function(p){return cs.priceToCoordinate(p)};
  var draws=function(){return S.draw[sym]=S.draw[sym]||[]};
  /* ---------- geometry ---------- */
  function px(pt){return{x:X(t2l(pt.t)),y:Yp(pt.p)}}
  function fibLines(d){var a=px(d.pts[0]),b=px(d.pts[1]);if(!d.pts[2])return[];var st=stOf(d),c=d.pts[2],lc=t2l(c.t),la=t2l(d.pts[0].t),lb=t2l(d.pts[1].t),base=lb===la?d.pts[0].p:d.pts[0].p+(d.pts[1].p-d.pts[0].p)*(lc-la)/(lb-la),off=c.p-base;
    return st.lv.filter(function(x){return x.on&&isFinite(+x.v)}).sort(function(x,y){return x.v-y.v}).map(function(f){return{k:+f.v,c:st.one||f.c,a:{x:a.x,y:Yp(d.pts[0].p+off*f.v)},b:{x:b.x,y:Yp(d.pts[1].p+off*f.v)}}})}
  function span(a,b,W,eL,eR){if(a.x==null||b.x==null||a.y==null||b.y==null)return null;var L=a.x<=b.x?a:b,Rr=a.x<=b.x?b:a,dx=Rr.x-L.x,m=dx?(Rr.y-L.y)/dx:0;var s0=eL&&dx?{x:0,y:L.y-m*L.x}:L,e0=eR&&dx?{x:W,y:L.y+m*(W-L.x)}:Rr;return[s0,e0]}
  function extend(a,b,w){if(a.x==null||b.x==null||a.y==null||b.y==null)return null;var dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)<1e-6)return{x:a.x,y:dy>0?99999:-99999};var t=(w-a.x)/dx;if(t<1)t=1;return{x:a.x+dx*t,y:a.y+dy*t}}
  function segDist(p,a,b){var dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy,t=l2?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l2)):0;var x=a.x+t*dx,y=a.y+t*dy;return Math.hypot(p.x-x,p.y-y)}
  function hit(p){var W=chart.paneSize(0).width,ds=draws(),best=null;
    for(var i=ds.length-1;i>=0;i--){var d=ds[i];var P=d.pts.map(px);for(var k=0;k<P.length;k++){if(P[k].x!=null&&P[k].y!=null&&Math.hypot(p.x-P[k].x,p.y-P[k].y)<=7)return{d:d,h:k}}
      if(d.type==="ray"){var e=extend(P[0],P[1],W);if(e&&segDist(p,P[0],e)<=5)best=best||{d:d,h:-1}}
      else if(d.type==="fibch"&&d.pts.length===3){var st=stOf(d);fibLines(d).forEach(function(L){var sg=span(L.a,L.b,W,st.extL,st.extR);if(sg&&segDist(p,sg[0],sg[1])<=5)best=best||{d:d,h:-1}})}}
    return best}
  /* magnet */
  function snap(x,y){var l=chart.timeScale().coordinateToLogical(x),p=cs.coordinateToPrice(y);if(l==null||p==null)return null;var t;
    if(S.magnet){var i=Math.round(l);if(i>=0&&i<data.length){var b=data[i],best=null,bd=1e9;[b.open,b.high,b.low,b.close].forEach(function(v){var dy=Math.abs(Yp(v)-y);if(dy<bd){bd=dy;best=v}});t=times[i];if(S.magnet===2||bd<=22)p=best}else t=l2t(Math.round(l))}
    else t=l2t(l);return{t:t,p:p}}
  /* ---------- primitive (draws inside chart) ---------- */
  function Prim(){var self=this;this.req=null;this.attached=function(o){self.req=o.requestUpdate};this.detached=function(){};this.updateAllViews=function(){};
    this.paneViews=function(){return[{zOrder:function(){return"top"},renderer:function(){return{draw:function(target){target.useMediaCoordinateSpace(function(sc){render(sc.context,sc.mediaSize.width,sc.mediaSize.height)})}}}}]}}
  var redraw=function(){if(prim&&prim.req)prim.req()};
  function line(ctx,a,b,c,w,dash){ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=w||1.5;ctx.setLineDash(dash||[]);ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([])}
  function handle(ctx,p,on){if(p.x==null||p.y==null)return;ctx.beginPath();ctx.arc(p.x,p.y,on?5:4,0,Math.PI*2);ctx.fillStyle=col().dk||col().bb?"#11141c":"#ffffff";ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=col().pri;ctx.stroke()}
  function hexA(h,a){var m=/^#?([0-9a-f]{6})$/i.exec(h);if(!m)return h;var n=parseInt(m[1],16);return"rgba("+(n>>16&255)+","+(n>>8&255)+","+(n&255)+","+a+")"}
  function render(ctx,W,H){var C=col(),list=draws().slice();if(place&&place.d)list.push(place.d);
    list.forEach(function(d){var isSel=sel===d||place&&place.d===d,isHov=hover&&hover.d===d,P=d.pts.map(px);if(P.some(function(q){return q.x==null||q.y==null}))return;
      if(d.type==="ray"){var rs=stOf(d),c=rs.c||d.c||C.pri;if(P.length<2){handle(ctx,P[0],1);return}var e=extend(P[0],P[1],W);if(e)line(ctx,P[0],e,c,(rs.lw||2)+(isSel||isHov?.5:0),DASH(rs.ls,rs.lw));if(isSel||isHov)P.forEach(function(p,k){handle(ctx,p,hover&&hover.d===d&&hover.h===k)})}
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
        if(isSel||isHov)P.forEach(function(p,k){handle(ctx,p,hover&&hover.d===d&&hover.h===k)})}});
    if(place&&place.ghost&&S.magnet){var g=place.ghost;ctx.beginPath();ctx.arc(g.x,g.y,3,0,Math.PI*2);ctx.fillStyle=C.pri;ctx.fill()}}
  var fmtP=function(v){var a=Math.abs(v);return a>=1000?Math.round(v).toLocaleString():a>=10?v.toFixed(2):v.toFixed(3)};
  /* ---------- interaction ---------- */
  function rel(e,box){var r=box.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
  function inPane(p){var s=chart.paneSize(0);return p.x>=0&&p.y>=0&&p.x<=s.width&&p.y<=s.height}
  function lock(on){chart.applyOptions({handleScroll:!on,handleScale:!on})}
  function bindEvents(box){
    box.addEventListener("pointerdown",function(e){if(e.button!==0)return;var p=rel(e,box);if(!inPane(p))return;
      if(S.tool){e.preventDefault();e.stopPropagation();var sp=snap(p.x,p.y);if(!sp)return;
        if(!place){var d={id:Date.now(),type:S.tool,pts:[sp,{t:sp.t,p:sp.p}]};place={d:d,n:S.tool==="ray"?2:3,k:1};lock(true)}
        else{place.d.pts[place.k]=sp;if(place.k+1<place.n){place.k++;place.d.pts.push({t:sp.t,p:sp.p})}else{draws().push(place.d);sel=place.d;place=null;setTool(null);lock(false);save()}}
        redraw();return}
      var h=hit(p);if(h){e.preventDefault();e.stopPropagation();sel=h.d;drag={d:h.d,h:h.h,start:snap(p.x,p.y),orig:h.d.pts.map(function(q){return{t:q.t,p:q.p}})};lock(true);try{box.setPointerCapture(e.pointerId)}catch(x){}redraw();tbUi()}
      else if(sel){sel=null;redraw();tbUi()}},true);
    box.addEventListener("pointermove",function(e){var p=rel(e,box);
      if(place){var sp=snap(p.x,p.y);if(sp){place.d.pts[place.k]=sp;place.ghost=px(sp)}redraw();return}
      if(drag){var sp2=snap(p.x,p.y);if(!sp2||!drag.start)return;if(drag.h>=0){drag.d.pts[drag.h]=sp2}else{var dl=t2l(sp2.t)-t2l(drag.start.t),dp=sp2.p-drag.start.p;drag.d.pts=drag.orig.map(function(q){return{t:l2t(t2l(q.t)+dl),p:q.p+dp}})}redraw();return}
      if(!inPane(p)){if(hover){hover=null;redraw()}return}var h=hit(p),was=hover;hover=h;box.style.cursor=S.tool?"crosshair":h?(h.h>=0?"move":"pointer"):"";if((was&&was.d)!==(h&&h.d)||(was&&was.h)!==(h&&h.h))redraw()},true);
    var up=function(){if(drag){drag=null;lock(false);save();redraw()}};box.addEventListener("pointerup",up,true);box.addEventListener("pointercancel",up,true);
    box.addEventListener("mousedown",function(e){if(S.tool||drag)e.stopPropagation()},true);
    box.addEventListener("dblclick",function(e){var p=rel(e,box);if(!inPane(p)||S.tool)return;var h=hit(p);if(h){e.preventDefault();e.stopPropagation();sel=h.d;redraw();tbUi();dlg(h.d)}},true);
  }
  function key(e){if(!root||!root.offsetParent)return;if(/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||""))return;
    if(e.key==="Escape"){if(place){place=null;lock(false)}setTool(null);sel=null;redraw();tbUi()}
    if((e.key==="Delete"||e.key==="Backspace")&&sel){var a=draws(),i=a.indexOf(sel);if(i>=0)a.splice(i,1);sel=null;save();redraw();tbUi();e.preventDefault()}}
  function setTool(t){S.tool=t;place=null;if(chart)lock(false);tbUi();if(root)root.querySelector(".tvc-ch").style.cursor=t?"crosshair":""}
  /* ---------- UI ---------- */
  var ICON={cur:'<svg viewBox="0 0 24 24"><path d="M6 3l12 9-5.5 1.2L16 20l-2.3 1-2.7-6.6L6 18z" fill="currentColor"/></svg>',
    ray:'<svg viewBox="0 0 24 24"><circle cx="5" cy="18" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6.6 16.6L21 5" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>',
    fib:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 18L18 6M5 21L21 9M3 13L13 5"/><circle cx="3" cy="18" r="1.6" fill="currentColor"/></svg>',
    mag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 4v8a6 6 0 0012 0V4"/><path d="M6 8h3M15 8h3"/></svg>',
    gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg>',
    del:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>'};
  function tbUi(){if(!root)return;root.querySelectorAll("[data-tool]").forEach(function(b){var t=b.getAttribute("data-tool");b.classList.toggle("on",t==="cur"?!S.tool:S.tool===t)});
    var m=root.querySelector("[data-mag]");if(m){m.classList.toggle("on",!!S.magnet);m.setAttribute("data-lv",S.magnet);m.title=TT("자석: ","Magnet: ")+[TT("끔","Off"),TT("약 (가까울 때만 붙음)","Weak"),TT("강 (항상 시고저종에 붙음)","Strong")][S.magnet]}
    var gs=root.querySelector("[data-sty]");if(gs)gs.classList.toggle("dim",!sel);var dl=root.querySelector("[data-del]");if(dl)dl.title=sel?TT("선택한 그림 지우기 (Delete)","Delete selected"):TT("이 종목 그림 모두 지우기","Clear all drawings");
    root.querySelectorAll("[data-tf]").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-tf")===S.tf)});
    root.querySelectorAll("[data-ma]").forEach(function(b){b.classList.toggle("on",!!S.ma[b.getAttribute("data-ma")])});var v=root.querySelector("[data-vol]");if(v)v.classList.toggle("on",!!S.vol)}
  function shell(el){root=el;el.innerHTML='<div class="card tvc"><div class="tvc-top"><form class="tvc-q"><input type="text" spellcheck="false" placeholder="'+TT("종목코드 · 티커 (005930, NVDA)","Code or ticker")+'"><button type="submit" class="btn-sm">'+TT("열기","Open")+'</button></form><b class="tvc-nm"></b>'+
      '<div class="mode-seg q-seg tvc-tf">'+[["1",TT("1분","1m")],["5",TT("5분","5m")],["15",TT("15분","15m")],["60",TT("1시간","1h")],["D",TT("일","1D")],["W",TT("주","1W")]].map(function(x){return'<button type="button" data-tf="'+x[0]+'">'+x[1]+"</button>"}).join("")+"</div>"+
      '<div class="tvc-ind">'+["20","60","120"].map(function(n){return'<button type="button" class="tvc-chip" data-ma="'+n+'">MA'+n+"</button>"}).join("")+'<button type="button" class="tvc-chip" data-vol="1">'+TT("거래량","Volume")+"</button></div><span class=\"tvc-leg\"></span></div>"+
      '<div class="tvc-body"><div class="tvc-tb">'+
        '<button type="button" data-tool="cur" title="'+TT("커서 (Esc)","Cursor (Esc)")+'">'+ICON.cur+'</button><button type="button" data-tool="ray" title="'+TT("레이 (두 점 · 오른쪽으로 연장)","Ray")+'">'+ICON.ray+'</button><button type="button" data-tool="fibch" title="'+TT("피보나치 채널 (세 점 · 두 점으로 추세, 세 번째 점으로 폭)","Fib channel (3 clicks)")+'">'+ICON.fib+'</button><i class="tvc-sep"></i>'+
        '<button type="button" data-mag="1">'+ICON.mag+'<em></em></button><button type="button" data-sty="1" title="'+TT("선택한 그림 스타일 (더블클릭도 가능)","Style of selected drawing (or double-click)")+'">'+ICON.gear+'</button><button type="button" data-del="1">'+ICON.del+"</button></div>"+
      '<div class="tvc-ch"></div></div><div class="tvc-hint"></div></div>';
    try{el.querySelector(".card.tvc").style.setProperty("padding","0","important")}catch(e){}var f=el.querySelector(".tvc-q");f.onsubmit=function(e){e.preventDefault();var v=f.querySelector("input").value;if(v)open(v)};
    el.querySelector(".tvc-top").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-tf")){S.tf=b.getAttribute("data-tf");save();tbUi();open(S.sym)}else if(b.hasAttribute("data-ma")){var n=b.getAttribute("data-ma");S.ma[n]=S.ma[n]?0:1;save();paint()}else if(b.hasAttribute("data-vol")){S.vol=S.vol?0:1;save();paint()}tbUi()});
    el.querySelector(".tvc-tb").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-tool")){var t=b.getAttribute("data-tool");setTool(t==="cur"?null:S.tool===t?null:t)}
      else if(b.hasAttribute("data-mag")){S.magnet=(S.magnet+1)%3;save();tbUi()}
      else if(b.hasAttribute("data-sty")){if(sel)dlg(sel);else hint(TT("먼저 그림을 눌러 선택하세요","Select a drawing first"))}
      else if(b.hasAttribute("data-del")){if(sel){var a=draws(),i=a.indexOf(sel);if(i>=0)a.splice(i,1);sel=null}else if(draws().length&&confirmClear())S.draw[sym]=[];save();redraw();tbUi()}});
    document.addEventListener("keydown",key);tbUi()}
  function confirmClear(){var b=root.querySelector("[data-del]");if(b.__arm&&Date.now()-b.__arm<2500){b.__arm=0;b.classList.remove("arm");return true}b.__arm=Date.now();b.classList.add("arm");hint(TT("한 번 더 누르면 이 종목 그림을 모두 지웁니다","Click again to clear all"));setTimeout(function(){b.classList.remove("arm")},2500);return false}
  function hint(t){var h=root&&root.querySelector(".tvc-hint");if(h){h.textContent=t||"";h.classList.toggle("on",!!t);clearTimeout(h.__t);if(t)h.__t=setTimeout(function(){h.classList.remove("on")},3000)}}
  function mkChart(){var box=root.querySelector(".tvc-ch"),C=col();if(chart){try{chart.remove()}catch(e){}chart=null}
    chart=LightweightCharts.createChart(box,{autoSize:true,layout:{background:{type:"solid",color:"transparent"},textColor:C.sub,fontFamily:C.font,fontSize:11,attributionLogo:false},grid:{vertLines:{color:C.grid},horzLines:{color:C.grid}},rightPriceScale:{borderColor:C.bd},timeScale:{borderColor:C.bd,timeVisible:S.tf!=="D"&&S.tf!=="W",secondsVisible:false,rightOffset:8},crosshair:{mode:0,vertLine:{color:C.sub,labelBackgroundColor:C.pri},horzLine:{color:C.sub,labelBackgroundColor:C.pri}},localization:{priceFormatter:fmtP}});
    cs=chart.addSeries(LightweightCharts.CandlestickSeries,{upColor:C.up,downColor:C.dn,borderUpColor:C.up,borderDownColor:C.dn,wickUpColor:C.up,wickDownColor:C.dn,priceLineColor:C.sub});
    vs=chart.addSeries(LightweightCharts.HistogramSeries,{priceScaleId:"vol",priceFormat:{type:"volume"},lastValueVisible:false,priceLineVisible:false});chart.priceScale("vol").applyOptions({scaleMargins:{top:.82,bottom:0},visible:false});
    maS={};[["20","#EC4899"],["60","#8B5CF6"],["120","#10B981"]].forEach(function(m){maS[m[0]]=chart.addSeries(LightweightCharts.LineSeries,{color:m[1],lineWidth:1.4,lastValueVisible:false,priceLineVisible:false,crosshairMarkerVisible:false})});
    prim=new Prim();cs.attachPrimitive(prim);
    chart.subscribeCrosshairMove(function(pa){var lg=root.querySelector(".tvc-leg");var b=pa&&pa.seriesData&&pa.seriesData.get(cs);if(!b){b=data[data.length-1]}if(!b||!lg)return;var i=data.indexOf(b),pv=i>0?data[i-1].close:b.open,ch=(b.close/pv-1)*100,cl=ch>=0?C.up:C.dn;lg.innerHTML="O <b>"+fmtP(b.open)+"</b> H <b>"+fmtP(b.high)+"</b> L <b>"+fmtP(b.low)+"</b> C <b style=\"color:"+cl+"\">"+fmtP(b.close)+" ("+(ch>=0?"+":"")+ch.toFixed(2)+"%)</b>"});
    if(!box.__ev){box.__ev=1;bindEvents(box)}}
  function sma(n){var out=[],s=0;for(var i=0;i<data.length;i++){s+=data[i].close;if(i>=n)s-=data[i-n].close;if(i>=n-1)out.push({time:data[i].time,value:s/n})}return out}
  function paint(){if(!chart)return;var C=col();cs.setData(data.map(function(b){return{time:b.time,open:b.open,high:b.high,low:b.low,close:b.close}}));
    vs.setData(S.vol?data.map(function(b){return{time:b.time,value:b.vol,color:hexA(b.close>=b.open?toHex(C.up):toHex(C.dn),.35)}}):[]);
    Object.keys(maS).forEach(function(n){maS[n].setData(S.ma[n]?sma(+n):[])});tbUi();redraw();try{var lb=data[data.length-1],lg=root.querySelector(".tvc-leg");if(lb&&lg){var pv=data.length>1?data[data.length-2].close:lb.open,ch=(lb.close/pv-1)*100;lg.innerHTML="O <b>"+fmtP(lb.open)+"</b> H <b>"+fmtP(lb.high)+"</b> L <b>"+fmtP(lb.low)+"</b> C <b style=\"color:"+(ch>=0?C.up:C.dn)+"\">"+fmtP(lb.close)+" ("+(ch>=0?"+":"")+ch.toFixed(2)+"%)</b>"}}catch(e){}}
  function toHex(c){if(/^#/.test(c))return c;var m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c);return m?"#"+[m[1],m[2],m[3]].map(function(x){return("0"+(+x).toString(16)).slice(-2)}).join(""):"#888888"}
  async function open(q){if(!root)return;var nm=root.querySelector(".tvc-nm");nm.textContent=TT("불러오는 중…","Loading…");sel=null;place=null;
    try{data=await load(q);times=data.map(function(b){return tnum(b.time)});mkChart();paint();chart.timeScale().fitContent();if(data.length>220)chart.timeScale().setVisibleLogicalRange({from:data.length-200,to:data.length+8});
      var lab=q;try{if(typeof co!=="undefined"&&co&&String(co.code)===String(q))lab=co.name+" · "+q}catch(e){}nm.textContent=lab+"  ·  "+sym;root.querySelector(".tvc-q input").value=q}
    catch(e){nm.textContent=String(e&&e.message||e)}}
  function init(el){if(!el)return;if(root!==el)shell(el);var q=S.sym||(typeof co!=="undefined"&&co&&co.code)||"005930";if(!chart||curSym!==q){curSym=q;open(q)}}
  /* ---------- style dialog (TradingView 'Style' 탭과 같은 구성) ---------- */
  function dlg(d){var old=document.getElementById("tvcDlg");if(old)old.remove();var st=stOf(d),bak=JSON.stringify(st),isF=d.type==="fibch";
    var sel2=function(k,opts,v){return'<select data-k="'+k+'">'+opts.map(function(o){return'<option value="'+o[0]+'"'+(String(o[0])===String(v)?" selected":"")+">"+o[1]+"</option>"}).join("")+"</select>"};
    var lwSel=function(v){return sel2("lw",[[1,"━ 1px"],[2,"━ 2px"],[3,"━ 3px"],[4,"━ 4px"]],v)},lsSel=function(v){return sel2("ls",[[0,TT("실선","Solid")],[1,TT("파선","Dashed")],[2,TT("점선","Dotted")]],v)};
    var h='<div class="tvc-dlg-in"><div class="tvc-dlg-h"><b>'+(isF?TT("피보나치 채널","Fib channel"):TT("레이","Ray"))+'</b><button type="button" data-x="close" aria-label="close">✕</button></div><div class="tvc-dlg-tab"><span class="on">'+TT("스타일","Style")+'</span></div><div class="tvc-dlg-b">';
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
    var close=function(keep){if(!keep){d.st=JSON.parse(bak)}else save();w.remove();redraw()};
    w.addEventListener("click",function(e){var b=e.target.closest("[data-x]");if(e.target===w){close(false);return}if(!b)return;var x=b.getAttribute("data-x");
      if(x==="close"||x==="cancel")close(false);else if(x==="ok")close(true);
      else if(x==="def"){if(isF)S.defFib=JSON.parse(JSON.stringify(st));else S.defRay=JSON.parse(JSON.stringify(st));save();b.textContent=TT("저장됨","Saved")}
      else if(x==="reset"){d.st=isF?FIBDEF():RAYDEF();save();w.remove();redraw();dlg(d)}});
    w.addEventListener("keydown",function(e){if(e.key==="Escape"){e.stopPropagation();close(false)}if(e.key==="Enter"&&e.target.tagName!=="SELECT"){close(true)}})}
  window.SXTVC={init:init,open:open,theme:function(){if(chart&&data.length){mkChart();paint()}}};
  var st=document.createElement("style");st.textContent=
    ".card.tvc,#pane-tvc .card.tvc,html[data-skin] #pane-tvc .card.tvc,html[data-theme] #pane-tvc .card.tvc{padding:0!important;overflow:hidden}.tvc-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:10px 12px;border-bottom:1px solid var(--border)}"+
    ".tvc-q{display:flex;gap:6px}.tvc-q input{font:inherit;width:190px;padding:5px 8px;border:1px solid var(--border);border-radius:6px;background:var(--card,#fff);color:var(--text)}.tvc-nm{font-size:13.5px;white-space:nowrap}"+
    ".tvc-ind{display:flex;gap:6px}.tvc-chip{all:unset;cursor:pointer;font-size:11.5px;padding:3px 8px;border-radius:999px;border:1px solid var(--border);color:var(--text-sub)}.tvc-chip.on{color:var(--text);border-color:var(--primary);background:color-mix(in srgb,var(--primary) 12%,transparent)}"+
    ".tvc-leg{margin-left:auto;font-size:11.5px;color:var(--text-sub);white-space:nowrap;font-variant-numeric:tabular-nums}.tvc-leg b{color:var(--text);font-weight:600}"+
    ".tvc-body{display:flex;height:620px}.tvc-tb{display:flex;flex-direction:column;gap:2px;padding:6px 4px;border-right:1px solid var(--border)}"+
    ".tvc-tb button{all:unset;box-sizing:border-box;width:34px;height:34px;display:grid;place-items:center;border-radius:6px;color:var(--text-sub);cursor:pointer;position:relative}.tvc-tb button svg{width:20px;height:20px}"+
    ".tvc-tb button:hover{background:color-mix(in srgb,var(--text) 7%,transparent);color:var(--text)}.tvc-tb button.on{background:color-mix(in srgb,var(--primary) 16%,transparent);color:var(--primary)}"+
    ".tvc-tb [data-mag] em{position:absolute;right:3px;bottom:3px;font-style:normal;font-size:8.5px;font-weight:800;line-height:1}.tvc-tb [data-mag][data-lv='1'] em::after{content:'W'}.tvc-tb [data-mag][data-lv='2'] em::after{content:'S'}"+
    ".tvc-tb button.arm{color:var(--up,#e5484d);background:color-mix(in srgb,var(--up,#e5484d) 14%,transparent)}.tvc-sep{height:1px;margin:4px 6px;background:var(--border)}"+
    ".tvc-ch{flex:1;min-width:0;position:relative}"+
    ".tvc-hint{font-size:12px;color:var(--text-sub);padding:0 12px;height:0;overflow:hidden;transition:height .2s}.tvc-hint.on{height:24px;line-height:24px}"+
    ".tvc-tb button.dim{opacity:.4}"+
    ".tvc-dlg{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.28);display:grid;place-items:center}.tvc-dlg-in{width:min(440px,94vw);max-height:88vh;display:flex;flex-direction:column;background:var(--card,#fff);color:var(--text);border:1px solid var(--border);border-radius:10px;box-shadow:0 18px 50px rgba(0,0,0,.35)}"+
    ".tvc-dlg-h{display:flex;align-items:center;justify-content:space-between;padding:14px 18px 6px}.tvc-dlg-h b{font-size:17px}.tvc-dlg-h button{all:unset;cursor:pointer;font-size:16px;color:var(--text-sub);padding:4px}"+
    ".tvc-dlg-tab{padding:0 18px;border-bottom:1px solid var(--border)}.tvc-dlg-tab span{display:inline-block;padding:8px 0;font-weight:700;border-bottom:2px solid var(--text)}"+
    ".tvc-dlg-b{overflow:auto;padding:12px 18px;display:flex;flex-direction:column;gap:10px}.tvc-dlg-b .r{display:flex;align-items:center;gap:8px;min-height:30px}.tvc-dlg-b .r>span{width:92px;flex:none;color:var(--text-sub);font-size:13px}"+
    ".tvc-dlg-b select,.tvc-dlg-b input[type=text]{font:inherit;font-size:13px;padding:4px 6px;border:1px solid var(--border);border-radius:6px;background:var(--card,#fff);color:var(--text)}.tvc-dlg-b label{display:inline-flex;align-items:center;gap:5px;font-size:13px;cursor:pointer}.tvc-dlg-b label.cb{width:92px;flex:none}"+
    ".tvc-dlg-b input[type=color]{width:30px;height:26px;padding:0;border:1px solid var(--border);border-radius:5px;background:none;cursor:pointer}.tvc-dlg-b input[type=range]{flex:1}.tvc-dlg-b .bga{font-style:normal;font-size:12px;color:var(--text-sub);width:36px;text-align:right}"+
    ".tvc-dlg-b .lv{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px}.tvc-dlg-b .lvr{display:flex;align-items:center;gap:6px}.tvc-dlg-b .lvr input[type=text]{width:70px}.tvc-dlg-b .lvr.off input[type=text]{opacity:.5}"+
    ".tvc-dlg-f{display:flex;align-items:center;gap:8px;padding:12px 18px;border-top:1px solid var(--border)}.tvc-dlg-f span{flex:1}"+
    "@media (max-width:720px){.tvc-body{height:480px}.tvc-leg{margin-left:0}}";
  document.head.appendChild(st);
})();
