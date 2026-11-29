/* SAFE 차트 (트레이딩 › 차트) : Lightweight Charts + 자체 그리기 (레이 · 피보나치 채널 · 자석) */
(function(){
  if(window.SXTVC)return;
  var TT=function(a,b){return typeof T==="function"?T(a,b):a};
  var LSK="safe_tvc_v1";
  var S={sym:null,tf:"D",magnet:1,tool:null,draw:{},ma:{20:1,60:1,120:0},vol:1};
  try{var sv=JSON.parse(LSX.getItem(LSK)||"null");if(sv)Object.assign(S,sv,{tool:null})}catch(e){}
  var save=function(){try{LSX.setItem(LSK,JSON.stringify({sym:S.sym,tf:S.tf,magnet:S.magnet,draw:S.draw,ma:S.ma,vol:S.vol}))}catch(e){}};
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
  function fibLines(d){var a=px(d.pts[0]),b=px(d.pts[1]);if(!d.pts[2])return[{k:0,a:a,b:b}];var c=d.pts[2],lc=t2l(c.t),la=t2l(d.pts[0].t),lb=t2l(d.pts[1].t),base=lb===la?d.pts[0].p:d.pts[0].p+(d.pts[1].p-d.pts[0].p)*(lc-la)/(lb-la),off=c.p-base;
    return FIB.map(function(f){return{k:f[0],c:f[1],a:{x:a.x,y:Yp(d.pts[0].p+off*f[0])},b:{x:b.x,y:Yp(d.pts[1].p+off*f[0])}}})}
  function extend(a,b,w){if(a.x==null||b.x==null||a.y==null||b.y==null)return null;var dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)<1e-6)return{x:a.x,y:dy>0?99999:-99999};var t=(w-a.x)/dx;if(t<1)t=1;return{x:a.x+dx*t,y:a.y+dy*t}}
  function segDist(p,a,b){var dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy,t=l2?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l2)):0;var x=a.x+t*dx,y=a.y+t*dy;return Math.hypot(p.x-x,p.y-y)}
  function hit(p){var W=chart.paneSize(0).width,ds=draws(),best=null;
    for(var i=ds.length-1;i>=0;i--){var d=ds[i];var P=d.pts.map(px);for(var k=0;k<P.length;k++){if(P[k].x!=null&&P[k].y!=null&&Math.hypot(p.x-P[k].x,p.y-P[k].y)<=7)return{d:d,h:k}}
      if(d.type==="ray"){var e=extend(P[0],P[1],W);if(e&&segDist(p,P[0],e)<=5)best=best||{d:d,h:-1}}
      else if(d.type==="fibch"&&d.pts.length===3){fibLines(d).forEach(function(L){var e=extend(L.a,L.b,W);if(e&&L.a.y!=null&&segDist(p,L.a,e)<=5)best=best||{d:d,h:-1}})}}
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
      if(d.type==="ray"){var c=d.c||C.pri;if(P.length<2){handle(ctx,P[0],1);return}var e=extend(P[0],P[1],W);if(e)line(ctx,P[0],e,c,isSel||isHov?2:1.5);if(isSel||isHov)P.forEach(function(p,k){handle(ctx,p,hover&&hover.d===d&&hover.h===k)})}
      else if(d.type==="fibch"){if(P.length<2){handle(ctx,P[0],1);return}if(P.length===2){line(ctx,P[0],P[1],C.sub,1.2,[4,3]);P.forEach(function(p){handle(ctx,p)});return}
        var L=fibLines(d),ends=L.map(function(x){return{a:x.a,e:extend(x.a,x.b,W)}});
        for(var i=0;i<L.length-1;i++){var A=ends[i],B=ends[i+1];if(!A.e||!B.e)continue;ctx.beginPath();ctx.moveTo(A.a.x,A.a.y);ctx.lineTo(A.e.x,A.e.y);ctx.lineTo(B.e.x,B.e.y);ctx.lineTo(B.a.x,B.a.y);ctx.closePath();ctx.fillStyle=hexA(L[i+1].c,.09);ctx.fill()}
        ctx.font="600 10.5px "+C.font;ctx.textBaseline="bottom";
        var ly=[];L.forEach(function(x,i){var e=ends[i].e;if(!e)return;line(ctx,x.a,e,x.c,x.k===0||x.k===1?1.4:1.1);if(ly.some(function(v){return Math.abs(v-x.a.y)<12}))return;ly.push(x.a.y);var pr=cs.coordinateToPrice(x.a.y);ctx.fillStyle=x.c;ctx.fillText(x.k+(pr!=null?" ("+fmtP(pr)+")":""),x.a.x+4,x.a.y-2)});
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
    del:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>'};
  function tbUi(){if(!root)return;root.querySelectorAll("[data-tool]").forEach(function(b){var t=b.getAttribute("data-tool");b.classList.toggle("on",t==="cur"?!S.tool:S.tool===t)});
    var m=root.querySelector("[data-mag]");if(m){m.classList.toggle("on",!!S.magnet);m.setAttribute("data-lv",S.magnet);m.title=TT("자석: ","Magnet: ")+[TT("끔","Off"),TT("약 (가까울 때만 붙음)","Weak"),TT("강 (항상 시고저종에 붙음)","Strong")][S.magnet]}
    var dl=root.querySelector("[data-del]");if(dl)dl.title=sel?TT("선택한 그림 지우기 (Delete)","Delete selected"):TT("이 종목 그림 모두 지우기","Clear all drawings");
    root.querySelectorAll("[data-tf]").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-tf")===S.tf)});
    root.querySelectorAll("[data-ma]").forEach(function(b){b.classList.toggle("on",!!S.ma[b.getAttribute("data-ma")])});var v=root.querySelector("[data-vol]");if(v)v.classList.toggle("on",!!S.vol)}
  function shell(el){root=el;el.innerHTML='<div class="card tvc"><div class="tvc-top"><form class="tvc-q"><input type="text" spellcheck="false" placeholder="'+TT("종목코드 · 티커 (005930, NVDA)","Code or ticker")+'"><button type="submit" class="btn-sm">'+TT("열기","Open")+'</button></form><b class="tvc-nm"></b>'+
      '<div class="mode-seg q-seg tvc-tf">'+[["1",TT("1분","1m")],["5",TT("5분","5m")],["15",TT("15분","15m")],["60",TT("1시간","1h")],["D",TT("일","1D")],["W",TT("주","1W")]].map(function(x){return'<button type="button" data-tf="'+x[0]+'">'+x[1]+"</button>"}).join("")+"</div>"+
      '<div class="tvc-ind">'+["20","60","120"].map(function(n){return'<button type="button" class="tvc-chip" data-ma="'+n+'">MA'+n+"</button>"}).join("")+'<button type="button" class="tvc-chip" data-vol="1">'+TT("거래량","Volume")+"</button></div><span class=\"tvc-leg\"></span></div>"+
      '<div class="tvc-body"><div class="tvc-tb">'+
        '<button type="button" data-tool="cur" title="'+TT("커서 (Esc)","Cursor (Esc)")+'">'+ICON.cur+'</button><button type="button" data-tool="ray" title="'+TT("레이 (두 점 · 오른쪽으로 연장)","Ray")+'">'+ICON.ray+'</button><button type="button" data-tool="fibch" title="'+TT("피보나치 채널 (세 점 · 두 점으로 추세, 세 번째 점으로 폭)","Fib channel (3 clicks)")+'">'+ICON.fib+'</button><i class="tvc-sep"></i>'+
        '<button type="button" data-mag="1">'+ICON.mag+'<em></em></button><button type="button" data-del="1">'+ICON.del+"</button></div>"+
      '<div class="tvc-ch"></div></div><div class="tvc-hint"></div></div>';
    var f=el.querySelector(".tvc-q");f.onsubmit=function(e){e.preventDefault();var v=f.querySelector("input").value;if(v)open(v)};
    el.querySelector(".tvc-top").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-tf")){S.tf=b.getAttribute("data-tf");save();tbUi();open(S.sym)}else if(b.hasAttribute("data-ma")){var n=b.getAttribute("data-ma");S.ma[n]=S.ma[n]?0:1;save();paint()}else if(b.hasAttribute("data-vol")){S.vol=S.vol?0:1;save();paint()}tbUi()});
    el.querySelector(".tvc-tb").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-tool")){var t=b.getAttribute("data-tool");setTool(t==="cur"?null:S.tool===t?null:t)}
      else if(b.hasAttribute("data-mag")){S.magnet=(S.magnet+1)%3;save();tbUi()}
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
  window.SXTVC={init:init,open:open,theme:function(){if(chart&&data.length){mkChart();paint()}}};
  var st=document.createElement("style");st.textContent=
    ".card.tvc{padding:0!important;overflow:hidden}.tvc-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:10px 12px;border-bottom:1px solid var(--border)}"+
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
    "@media (max-width:720px){.tvc-body{height:480px}.tvc-leg{margin-left:0}}";
  document.head.appendChild(st);
})();
