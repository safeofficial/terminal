
/* ── 딥다이브 컴스 편집 ──────────────────────────────────────
   종목 추가: 검색칸에서 바로 (티커 · 이름 · 6자리 코드) · 빼기: 줄마다 ×
   고친 목록은 계정별 · 검색어별로 저장 (LSX safe_dd_edit_v1) · '새로 받기' = 기본 목록으로 */
(function(){
  if(typeof ddLoad!=="function"||typeof DD==="undefined")return;
  var KEY="safe_dd_edit_v1";
  function TT(a,b){try{return T(a,b)}catch(e){return a}}
  function all(){try{return JSON.parse(LSX.getItem(KEY)||"{}")||{}}catch(e){return{}}}
  function put(o){try{LSX.setItem(KEY,JSON.stringify(o))}catch(e){}}
  function cur(){var o=all(),k=String(DD.q||"").trim().toLowerCase();return{o:o,k:k,e:o[k]||{add:[],del:[]}}}
  function apply(){if(!DD.th||!DD.th.tk)return;var c=cur(),e=c.e;(e.add||[]).forEach(function(a){if(!DD.th.tk.some(function(x){return x.s===a.s}))DD.th.tk.push({s:a.s,n:a.n||a.s,seg:a.seg||0})});if(e.del&&e.del.length)DD.th.tk=DD.th.tk.filter(function(x){return e.del.indexOf(x.s)<0})}
  var l0=ddLoad;ddLoad=function(){try{apply()}catch(e){}return l0.apply(this,arguments)};try{window.ddLoad=ddLoad}catch(e){}
  function addTk(s,n){s=String(s||"").trim().toUpperCase();if(!s||!DD.th)return;if(/^\d{6}$/.test(s))s+=".KS";var c=cur();c.e.add=(c.e.add||[]).filter(function(a){return a.s!==s});c.e.add.push({s:s,n:n||s,seg:DD.seg>=0?DD.seg:0});c.e.del=(c.e.del||[]).filter(function(x){return x!==s});c.o[c.k]=c.e;put(c.o);closePop();ddLoad(true)}
  function delTk(s){var c=cur();c.e.del=(c.e.del||[]).filter(function(x){return x!==s}).concat([s]);c.e.add=(c.e.add||[]).filter(function(a){return a.s!==s});c.o[c.k]=c.e;put(c.o);if(DD.th)DD.th.tk=DD.th.tk.filter(function(x){return x.s!==s});DD.rows=DD.rows.filter(function(r){return r.s!==s});if(DD.sel===s)DD.sel=null;ddRender()}
  function closePop(){var p=document.getElementById("ddAddPop");if(p)p.remove()}
  var tmr=null;
  ddAdd=function(){if(!DD.th)return;var root=document.getElementById("ddRoot"),ac=root&&root.querySelector(".dd-ac");if(!ac)return;if(document.getElementById("ddAddPop")){closePop();return}
    var p=document.createElement("div");p.id="ddAddPop";p.innerHTML='<input id="ddAddQ" autocomplete="off" spellcheck="false" placeholder="'+esc(TT("티커 · 회사 이름 · 6자리 코드","Ticker · name · KR code"))+'"><div class="dd-ap-l"><p>'+esc(TT("검색어를 넣으면 후보가 떠요 · Enter 로 바로 추가","Type to search · Enter adds"))+"</p></div>";
    ac.appendChild(p);var q=p.querySelector("input");q.focus();
    q.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();e.stopPropagation();var f=p.querySelector("[data-ap]");if(f)addTk(f.getAttribute("data-ap"),f.getAttribute("data-n"));else addTk(q.value)}else if(e.key==="Escape")closePop()});
    q.addEventListener("input",function(){clearTimeout(tmr);var v=q.value.trim();if(!v)return;tmr=setTimeout(async function(){var L=p.querySelector(".dd-ap-l");L.innerHTML="<p>"+esc(TT("찾는 중…","Searching…"))+"</p>";var r=null;try{r=await edgeCall("dd-data",{action:"search",q:v,news:0,quotes:8})}catch(e){}var qs=(r&&r.quotes||[]).filter(function(x){return x&&x.s&&(!x.type||/EQUITY|ETF/i.test(x.type))});if(q.value.trim()!==v)return;
      L.innerHTML=qs.length?qs.slice(0,8).map(function(x){var on=DD.th.tk.some(function(t2){return t2.s===x.s});return'<button type="button" data-ap="'+esc(x.s)+'" data-n="'+esc(x.n||x.s)+'"'+(on?" disabled":"")+"><b>"+esc(x.s)+"</b><i>"+esc(x.n||"")+(x.ex?" · "+esc(x.ex):"")+(on?" · "+esc(TT("이미 있음","added")):"")+"</i></button>"}).join(""):"<p>"+esc(TT("못 찾았어요 · 티커를 그대로 넣고 Enter","No match · type the ticker and press Enter"))+"</p>"},280)});
    p.addEventListener("click",function(e){e.stopPropagation();var b=e.target.closest("[data-ap]");if(b&&!b.disabled)addTk(b.getAttribute("data-ap"),b.getAttribute("data-n"))})};
  try{window.ddAdd=ddAdd}catch(e){}
  document.addEventListener("click",function(e){var root=document.getElementById("ddRoot");if(!root||!root.contains(e.target)){if(!e.target.closest||!e.target.closest("#ddAddPop"))closePop();return}
    var x=e.target.closest("[data-ddx]");if(x){e.stopPropagation();e.preventDefault();delTk(x.getAttribute("data-ddx"));return}
    var re=e.target.closest('[data-dd="re"]');if(re){var c=cur();if(c.o[c.k]){delete c.o[c.k];put(c.o)}}
    if(!e.target.closest("#ddAddPop")&&!e.target.closest('[data-dd="add"]'))closePop()},true);
  var r0=ddRender;ddRender=function(){var r=r0.apply(this,arguments);try{var root=document.getElementById("ddRoot");if(root&&DD.th&&!DD.busy){root.querySelectorAll("table.dd-t tbody tr[data-s]").forEach(function(tr){var td=tr.firstElementChild;if(!td||td.querySelector("[data-ddx]"))return;var b=document.createElement("button");b.type="button";b.className="dd-x";b.setAttribute("data-ddx",tr.getAttribute("data-s"));b.title=TT("목록에서 빼기","Remove");b.textContent="×";td.insertBefore(b,td.firstChild)})}}catch(e){}return r};try{window.ddRender=ddRender}catch(e){}
  var s=document.createElement("style");s.textContent=
    "#ddRoot .dd-ac{position:relative}#ddAddPop{position:absolute;right:0;top:calc(100% + 6px);z-index:60;width:320px;max-width:86vw;background:var(--card,#1b2130);border:1px solid var(--border,#333c50);border-radius:10px;box-shadow:0 12px 30px rgba(0,0,0,.35);padding:8px}"+
    "#ddAddPop input{width:100%!important;box-sizing:border-box;height:34px!important;padding:4px 10px!important;border-radius:8px!important;border:1px solid var(--border,#3a4357)!important;background:var(--bg-sub,rgba(255,255,255,.05))!important;color:var(--text,#e8ebf2)!important;font-size:13px!important}"+
    "#ddAddPop .dd-ap-l{display:flex;flex-direction:column;gap:2px;margin-top:6px;max-height:300px;overflow-y:auto}#ddAddPop .dd-ap-l p{margin:4px 2px;font-size:12px;color:var(--text-sub,#a3abbd)}"+
    "#ddAddPop .dd-ap-l button{display:flex!important;gap:8px;align-items:baseline;width:100%!important;text-align:left;padding:6px 8px!important;border-radius:7px!important;border:1px solid transparent!important;background:transparent!important;color:var(--text,#e8ebf2)!important;cursor:pointer;height:auto!important}#ddAddPop .dd-ap-l button:hover{background:var(--bg-sub,rgba(255,255,255,.07))!important;border-color:var(--border,#3a4357)!important}#ddAddPop .dd-ap-l button[disabled]{opacity:.5;cursor:default}"+
    "#ddAddPop b{font-size:12.5px;white-space:nowrap}#ddAddPop i{font-style:normal;font-size:11.5px;color:var(--text-sub,#a3abbd);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}"+
    "#ddRoot .dd-x{border:0;background:transparent;color:var(--text-sub,#8b93a7);cursor:pointer;font-size:14px;line-height:1;padding:0 4px 0 0;opacity:.55}#ddRoot tr:hover .dd-x{opacity:1}#ddRoot .dd-x:hover{color:#ef5b6b}";
  document.head.appendChild(s);
})();

/* ── 재무제표 › 보고서용 요약 ────────────────────────────────
   ① 결산 요약 표 (최근 3개 연도 · 최근 4분기 · 컨센서스 2개 연도) → 표 복사 (워드 · PPT 붙여넣기)
   ② 성장 · 마진 차트 (매출 · 영업이익 막대 + 영업이익률 · 연평균 성장률) → PNG
   ③ 목표주가 산출 (지금 PER · EV/EBIT 를 추정 이익에 적용) + 보고서 문단 초안 → 복사
   숫자는 재무제표 · 밸류에이션 카드와 같은 출처 (valData · CONS) 만 씀 */
(function(){
  if(typeof cxHvRender!=="function")return;
  function TT(a,b){try{return T(a,b)}catch(e){return a}}
  function X(n,d){return n!=null&&d!=null&&isFinite(n)&&isFinite(d)&&d>0?n/d:null}
  function f1(v,dg){return v==null||!isFinite(v)?"-":num(v,dg==null?1:dg)}
  function unitOf(cur,ref){if(cur==="원")return Math.abs(ref||0)>=1e13?{d:1e12,l:TT("조원","KRW tn"),dg:1}:{d:1e8,l:TT("억원","KRW 100m"),dg:0};return Math.abs(ref||0)>=1e10?{d:1e9,l:TT("십억달러","USD bn"),dg:1}:{d:1e6,l:TT("백만달러","USD mn"),dg:0}}
  function cagr(a,b,yrs){return a>0&&b>0&&yrs>0?(Math.pow(b/a,1/yrs)-1)*100:null}
  var RP={ch:null,txt:"",tsv:""};
  function data(){
    if(typeof valData==="undefined"||!valData||typeof co==="undefined"||!co||valData.key!==valCoKey(co))return null;
    var V=valData,F=V.f,N=valN(F),cur=V.cur,px=V.px,mk=V.market;
    var fu=(typeof coFull!=="undefined"&&coFull)||(typeof coFullCache!=="undefined"&&(coFullCache.annual||coFullCache.quarter))||null,fsh=fu&&fu.shares?Number(fu.shares.value):null,sh=fsh>0?fsh:V.shares;
    var mcap=px>0&&sh>0?px*sh:null,ev=mcap!=null?mcap+valBridge(F):null;
    var C=null;try{C=consNorm((CONS[consId(co)]||{}).d,mk)}catch(e){}
    var td=new Date().toISOString().slice(0,10),E=C?C.years.filter(function(y){return y.e&&y.end>td}).slice(0,2):[];
    var ends=F.ends||[],rev=F.revSeries||[],op=F.opSeries||[],ni=F.netSeries||[],eps=F.epsSeries||[],eq=F.eqSeries||[];
    var idx=[];ends.forEach(function(e,i){if(e&&rev[i]!=null)idx.push(i)});
    return{V:V,F:F,N:N,cur:cur,px:px,mk:mk,sh:sh,mcap:mcap,ev:ev,E:E,ends:ends,rev:rev,op:op,ni:ni,eps:eps,eq:eq,idx:idx,bank:V.bank};
  }
  function table(D){
    var A=D.idx.slice(-3),u=unitOf(D.cur,D.N.rev||D.rev[A[A.length-1]]),cols=[];
    A.forEach(function(i){cols.push({h:String(D.ends[i]).slice(0,4),rev:D.rev[i],op:D.op[i],ni:D.ni[i],eps:D.eps[i],eq:D.eq[i],a:1})});
    cols.push({h:TT("최근 4분기","LTM"),rev:D.N.rev,op:D.N.op,ni:D.N.net,eps:D.N.eps,eq:D.N.eq,a:1});
    D.E.forEach(function(y){cols.push({h:y.y+"F",rev:y.rev,op:y.op,ni:y.ni,eps:y.eps,eq:null,a:0})});
    var epsD=D.cur==="원"?0:2,M=function(v){return v==null||!isFinite(v)?"-":num(v/u.d,u.dg)};
    var R=[[TT("매출액","Revenue")+" ("+u.l+")",function(c){return M(c.rev)}],[TT("영업이익","Operating income")+" ("+u.l+")",function(c){return M(c.op)}],[TT("영업이익률 (%)","Operating margin (%)"),function(c){return c.rev>0&&c.op!=null?f1(c.op/c.rev*100):"-"}],[TT("순이익","Net income")+" ("+u.l+")",function(c){return M(c.ni)}],["EPS ("+(D.cur==="원"?TT("원","KRW"):TT("달러","USD"))+")",function(c){return c.eps==null?"-":num(c.eps,epsD)}],["ROE (%)",function(c){var r=X(c.ni,c.eq);return r==null?"-":f1(r*100)}],["P/E ("+TT("배","x")+")",function(c){return c.eps>0&&D.px>0?f1(D.px/c.eps):"-"}],["EV/EBIT ("+TT("배","x")+")",function(c){return D.bank?"-":c.op>0&&D.ev>0?f1(D.ev/c.op):"-"}]];
    var h='<table class="rp-t"><thead><tr><th>'+esc(TT("결산기","Fiscal year"))+"</th>"+cols.map(function(c){return'<th class="'+(c.a?"":"f")+'">'+esc(c.h)+"</th>"}).join("")+"</tr></thead><tbody>"+R.map(function(r){return"<tr><td>"+esc(r[0])+"</td>"+cols.map(function(c){return'<td class="'+(c.a?"":"f")+'">'+r[1](c)+"</td>"}).join("")+"</tr>"}).join("")+"</tbody></table>";
    RP.tsv=[[TT("결산기","Fiscal year")].concat(cols.map(function(c){return c.h}))].concat(R.map(function(r){return[r[0]].concat(cols.map(function(c){return r[1](c)}))})).map(function(x){return x.join("\t")}).join("\n");
    var src=TT("자료: SAFE Terminal (","Source: SAFE Terminal (")+(D.mk==="KR"?"DART":"SEC")+TT(" 공시)",")")+(D.E.length?TT(", 컨센서스",", consensus"):"")+TT(" · P/E · EV/EBIT 는 현재 주가 기준"," · P/E · EV/EBIT at current price");
    return{h:h+'<p class="rp-src">'+esc(src)+"</p>",u:u};
  }
  function chart(D,u){
    var el=document.getElementById("rpCh");if(!el||typeof echarts==="undefined")return;
    var A=D.idx.slice(-6),X0=A.map(function(i){return String(D.ends[i]).slice(0,4)}),RV=A.map(function(i){return D.rev[i]}),OP=A.map(function(i){return D.op[i]});
    D.E.forEach(function(y){X0.push(y.y+"F");RV.push(y.rev);OP.push(y.op)});var na=A.length;
    var dk=document.documentElement.getAttribute("data-theme")==="dark",tx=dk?"#c9d0de":"#3c4660",gl=dk?"rgba(255,255,255,.08)":"rgba(30,45,90,.08)";
    var cR=dk?"#6f8fff":"#3651c9",cO=dk?"#2dd4bf":"#0f9e8a";
    var bar=function(arr,c){return arr.map(function(v,i){return{value:v==null?null:+(v/u.d).toFixed(u.dg+1),itemStyle:{color:c,opacity:i>=na?.45:1,borderRadius:[4,4,0,0]}}})};
    var r0=RV[0],r1=RV[na-1],o0=OP[0],o1=OP[na-1],yrs=na-1;var cg=cagr(r0,r1,yrs),co2=cagr(o0,o1,yrs);
    var ttl=TT("매출 · 영업이익","Revenue · Operating income")+" ("+u.l+")"+(cg!=null?" · "+TT("매출 연평균 ","Rev CAGR ")+f1(cg)+"%":"")+(co2!=null?" · "+TT("영업이익 연평균 ","OI CAGR ")+f1(co2)+"%":"")+(D.E.length?" · "+TT("흐린 막대 = 컨센서스","faded = consensus"):"");
    var ch=echarts.getInstanceByDom(el)||echarts.init(el);RP.ch=ch;
    ch.setOption({animation:false,backgroundColor:"transparent",textStyle:{fontFamily:'Pretendard,"Malgun Gothic",sans-serif'},title:{text:ttl,left:0,top:0,textStyle:{fontSize:12.5,fontWeight:600,color:tx}},legend:{top:0,right:0,itemWidth:10,itemHeight:10,textStyle:{color:tx,fontSize:12},data:[TT("매출","Revenue"),TT("영업이익","Operating income")]},grid:{left:8,right:8,top:40,bottom:4,containLabel:true},
      tooltip:{trigger:"axis",formatter:function(p){var i=p[0].dataIndex,r=RV[i],o=OP[i];return"<b>"+X0[i]+"</b><br>"+TT("매출 ","Rev ")+(r==null?"-":num(r/u.d,u.dg))+"<br>"+TT("영업이익 ","OI ")+(o==null?"-":num(o/u.d,u.dg))+(r>0&&o!=null?"<br>"+TT("영업이익률 ","OPM ")+f1(o/r*100)+"%":"")}},
      xAxis:{type:"category",data:X0,axisTick:{show:false},axisLine:{lineStyle:{color:gl}},axisLabel:{color:tx,fontSize:12}},yAxis:{type:"value",splitLine:{lineStyle:{color:gl}},axisLabel:{color:tx,fontSize:11}},
      series:[{name:TT("매출","Revenue"),type:"bar",barMaxWidth:26,data:bar(RV,cR)},{name:TT("영업이익","Operating income"),type:"bar",barMaxWidth:26,data:bar(OP,cO),label:{show:true,position:"top",fontSize:11,color:tx,formatter:function(p){var r=RV[p.dataIndex],o=OP[p.dataIndex];return r>0&&o!=null?f1(o/r*100)+"%":""}}}]},true);
  }
  function target(D,u){
    var N=D.N,pe=D.px>0&&N.eps>0?D.px/N.eps:null,evx=!D.bank&&D.ev>0&&N.op>0?D.ev/N.op:null,Y=D.E.filter(function(y){return y.eps>0}).slice(-1)[0];
    if(!Y||!(pe||evx))return'<p class="rp-src">'+esc(TT("추정치(컨센서스)가 없어 목표주가를 계산하지 않았어요","No consensus estimates - target not computed"))+"</p>";
    var tpP=pe&&Y.eps>0?pe*Y.eps:null,tpE=evx&&Y.op>0&&D.sh>0?(evx*Y.op-(D.ev-D.mcap))/D.sh:null,L=[tpP,tpE].filter(function(v){return v>0}),tp=L.length?L.reduce(function(a,b){return a+b},0)/L.length:null,up=tp&&D.px>0?(tp/D.px-1)*100:null;
    var P=function(v){return cxPx(v,D.mk)},nm=co.name||"";
    var rows='<table class="rp-t rp-tp"><thead><tr><th>'+esc(TT("방법","Method"))+"</th><th>"+esc(TT("지금 배수","Current multiple"))+"</th><th>"+esc(Y.y+TT("년 예상 이익","E earnings"))+"</th><th>"+esc(TT("적정주가","Fair value"))+"</th></tr></thead><tbody>"+
      (tpP?"<tr><td>PER</td><td>"+f1(pe)+TT("배","x")+"</td><td>EPS "+num(Y.eps,D.cur==="원"?0:2)+"</td><td>"+esc(P(tpP))+"</td></tr>":"")+
      (tpE?"<tr><td>EV/EBIT</td><td>"+f1(evx)+TT("배","x")+"</td><td>"+TT("영업이익 ","OI ")+num(Y.op/u.d,u.dg)+" "+esc(u.l)+"</td><td>"+esc(P(tpE))+"</td></tr>":"")+
      '<tr class="sum"><td>'+esc(TT("목표주가 (평균)","Target (avg)"))+"</td><td></td><td>"+esc(TT("현재가 ","Price "))+esc(P(D.px))+"</td><td><b>"+esc(P(tp))+"</b> "+(up==null?"":'<span class="'+(up>=0?"up":"dn")+'">'+(up>=0?"+":"")+f1(up)+"%</span>")+"</td></tr></tbody></table>";
    RP.txt=TT(nm+" 은(는) 지금 "+(pe?"PER "+f1(pe)+"배":"")+(pe&&evx?", ":"")+(evx?"EV/EBIT "+f1(evx)+"배":"")+" 에 거래된다. 같은 배수를 "+Y.y+"년 예상 이익("+(tpP?"EPS "+num(Y.eps,D.cur==="원"?0:2):"")+(tpP&&tpE?", ":"")+(tpE?"영업이익 "+num(Y.op/u.d,u.dg)+" "+u.l:"")+")에 적용하면 목표주가는 "+P(tp)+", 현재가 "+P(D.px)+" 대비 "+(up>=0?"+":"")+f1(up)+"% 다.",
      nm+" trades at "+(pe?f1(pe)+"x P/E":"")+(pe&&evx?" and ":"")+(evx?f1(evx)+"x EV/EBIT":"")+". Applying the same multiples to "+Y.y+"E earnings gives a target of "+P(tp)+", "+(up>=0?"+":"")+f1(up)+"% vs "+P(D.px)+".");
    return rows+'<div class="rp-txt"><p>'+esc(RP.txt)+'</p><button type="button" class="btn-sm" data-rp="txt">'+esc(TT("문단 복사","Copy text"))+"</button></div>";
  }
  function render(){
    var pane=document.getElementById("coPane-fin"),hv=document.getElementById("cxHvCard");if(!pane||!hv)return;
    var c=document.getElementById("rpCard");if(!c){c=document.createElement("div");c.id="rpCard";c.className="card rp";hv.parentNode.insertBefore(c,hv.nextSibling);
      c.addEventListener("click",function(e){var b=e.target.closest("[data-rp]");if(!b)return;var a=b.getAttribute("data-rp");
        if(a==="tsv"||a==="txt"){var s=a==="tsv"?RP.tsv:RP.txt;try{navigator.clipboard.writeText(s).then(function(){b.textContent=TT("복사됨","Copied");setTimeout(function(){render()},1200)})}catch(x){}}
        if(a==="png"&&RP.ch){var u2=RP.ch.getDataURL({type:"png",pixelRatio:3,backgroundColor:"#ffffff"});var l=document.createElement("a");l.href=u2;l.download=((co&&co.name)||"chart")+"_"+TT("실적","earnings")+".png";document.body.appendChild(l);l.click();l.remove()}})}
    var D=data();if(!D||D.idx.length<2){c.innerHTML="<h2>"+esc(TT("보고서용 요약","Report pack"))+'</h2><div class="hv-wait">'+esc(TT("불러오는 중…","Loading…"))+"</div>";return}
    var tb=table(D);
    c.innerHTML="<h2>"+esc(TT("보고서용 요약","Report pack"))+' <span class="st-hint">'+esc(TT("표 · 차트 · 문단을 그대로 보고서에 붙여 넣기","Paste straight into reports"))+"</span></h2>"+
      '<div class="rp-sec"><div class="rp-h"><b>'+esc(TT("결산 요약","Financial summary"))+'</b><button type="button" class="btn-sm" data-rp="tsv">'+esc(TT("표 복사","Copy table"))+"</button></div>"+tb.h+"</div>"+
      '<div class="rp-sec"><div class="rp-h"><b>'+esc(TT("성장 · 마진","Growth · margin"))+'</b><button type="button" class="btn-sm" data-rp="png">PNG</button></div><div id="rpCh" class="rp-ch"></div></div>'+
      '<div class="rp-sec"><div class="rp-h"><b>'+esc(TT("목표주가 산출","Target price"))+"</b></div>"+target(D,tb.u)+"</div>";
    try{chart(D,tb.u)}catch(e){console.warn("rp chart",e)}
  }
  var h0=cxHvRender;cxHvRender=function(){var r=h0.apply(this,arguments);try{render()}catch(e){console.warn("rp",e)}return r};try{window.cxHvRender=cxHvRender}catch(e){}
  window.addEventListener("resize",function(){try{RP.ch&&RP.ch.resize()}catch(e){}});
  var s=document.createElement("style");s.textContent=
    "#rpCard .rp-sec+.rp-sec{margin-top:18px;padding-top:14px;border-top:1px solid color-mix(in srgb,var(--border) 70%,transparent)}#rpCard .rp-h{display:flex;align-items:center;gap:10px;margin-bottom:8px}#rpCard .rp-h b{font-size:14px}#rpCard .rp-h .btn-sm{margin-left:auto}"+
    "#rpCard .rp-t{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums;table-layout:fixed}#rpCard .rp-t th,#rpCard .rp-t td{padding:6px 8px;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-bottom:1px solid color-mix(in srgb,var(--border) 60%,transparent)}#rpCard .rp-t th:first-child,#rpCard .rp-t td:first-child{text-align:left;width:34%}"+
    "#rpCard .rp-t thead th{border-bottom:1.5px solid var(--text-sub);font-weight:700}#rpCard .rp-t .f{color:var(--primary,#3651c9)}#rpCard .rp-tp tr.sum td{font-weight:600;border-top:1.5px solid var(--text-sub)}#rpCard .rp-tp .up{color:var(--up,#e5484d)}#rpCard .rp-tp .dn{color:var(--dn,#3b82f6)}"+
    "#rpCard .rp-src{margin:6px 0 0;font-size:11.5px;color:var(--text-sub)}#rpCard .rp-ch{height:280px;width:100%}#rpCard .rp-txt{display:flex;gap:10px;align-items:flex-start;margin-top:10px}#rpCard .rp-txt p{margin:0;flex:1;font-size:13.5px;line-height:1.75}"+
    "@media(max-width:700px){#rpCard .rp-t{font-size:11.5px}#rpCard .rp-t th,#rpCard .rp-t td{padding:5px 4px}#rpCard .rp-t th:first-child,#rpCard .rp-t td:first-child{width:30%}}";
  document.head.appendChild(s);
})();
