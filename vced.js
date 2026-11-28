/* ── 밸류체인 편집기 (보고서용) ─────────────────────────────
   산업분석 › 밸류체인 흐름도 제목 줄의 '편집 · 보고서용' 버튼으로 엽니다.
   지금 흐름도를 그대로 불러와서 칸 추가 · 삭제 · 화살표 잇기 · 끌어서 옮기기 · 글자 고치기 → PNG 저장.
   계정마다 산업별로 따로 저장됩니다 (LSX). 원래 흐름도 데이터는 건드리지 않습니다. */
(function(){
  var VE={k:null,n:"",s:null,sel:null,selE:null,link:false,linkA:null,drag:null,bg:"light"};
  var PAL=["#7c6cff","#e0913a","#3b82f6","#14b8a6","#ef5b6b","#64748b"];
  var FONT='Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  var NH=74;
  function TT(a,b){try{return typeof T==="function"?T(a,b):a}catch(e){return a}}
  function E(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
  function ST(){try{return typeof LSX!=="undefined"&&LSX?LSX:localStorage}catch(e){return localStorage}}
  function key(){return "safe_vced_v1|"+VE.k}
  function save(){try{ST().setItem(key(),JSON.stringify(VE.s))}catch(e){}}
  function uid(){return "n"+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}

  function fromFlow(){
    var box=document.getElementById("vcxFlow");if(!box)return null;
    var V=null,N=null;try{V=mkVcOf(VCX.k);N=vcxFlowNodes(V)}catch(e){}
    var els=[].slice.call(box.querySelectorAll(".vcx-fn[data-k]"));if(!els.length)return null;
    var xs=[];els.forEach(function(el){var x=Math.round(parseFloat(el.style.left)||0);if(xs.indexOf(x)<0)xs.push(x)});xs.sort(function(a,b){return a-b});
    var nodes=els.map(function(el){
      var b=el.querySelector("b"),c=el.querySelector(".c"),p=el.querySelector(".p"),zc=(el.className.match(/\bz(\d)\b/)||[])[1],col=zc!=null?PAL[(+zc)%PAL.length]:PAL[5];
      var y=parseFloat(el.style.top)||0;
      return{id:el.getAttribute("data-k"),x:24+xs.indexOf(Math.round(parseFloat(el.style.left)||0))*270,y:Math.round(20+y*(NH+12)/88),w:220,
        t1:b?b.textContent.trim():"",t2:c?c.textContent.replace(/\s+/g," ").trim():"",t3:p?p.textContent.replace(/\s+/g," ").trim():"",col:col};
    });
    var ids=nodes.map(function(n){return n.id});
    var edges=(N&&N.E||[]).filter(function(e){return ids.indexOf(e.a)>=0&&ids.indexOf(e.b)>=0}).map(function(e){return{id:uid(),a:e.a,b:e.b,l:"",d:!e.fw}});
    return{nodes:nodes,edges:edges};
  }
  function cat(){if(VE.cat&&VE.cat.length)return VE.cat;var out=[],keys=[];try{MK_VC_GRP.forEach(function(g){(g[1]||[]).forEach(function(k){if(keys.indexOf(k)<0)keys.push(k)})})}catch(e){}if(VE.k&&keys.indexOf(VE.k)<0)keys.unshift(VE.k);
    keys.forEach(function(k){try{var V=mkVcOf(k);if(!V||!V.st)return;var byK={};(vcxStages(V)||[]).forEach(function(x){byK[x.S[0]]=x});var PL=typeof VC_PLAY!=="undefined"&&VC_PLAY[k]||{};
      V.st.forEach(function(S){if(S[0]==="all")return;var x=byK[S[0]],pl=PL[S[0]]||[],t2="",t3="";try{if(x&&x.top)t2=mkNm(x.top.cc)+" "+mkLayerPct(x.top)}catch(e){}try{t3=pl.slice(0,2).map(function(q){return vcPlayShort(q[0])}).join(" · ")+(pl.length>2?" "+TT("외 ","+")+(pl.length-2):"")}catch(e){}
        out.push({n:S[1],ind:V.n||k,k:k,t2:t2,t3:t3})})}catch(e){}});VE.cat=out;return out}
  function sug(q){var el=document.getElementById("veSug");if(!el)return;q=String(q||"").trim().toLowerCase();var C=cat(),L=q?C.filter(function(x){return(x.n+" "+x.ind).toLowerCase().indexOf(q)>=0}):C.filter(function(x){return x.k===VE.k});
    el.innerHTML=L.slice(0,10).map(function(x){return'<button type="button" data-pick="'+C.indexOf(x)+'"><b>'+E(x.n)+'</b><i>'+E(x.ind)+(x.t2?" · "+E(x.t2):"")+"</i></button>"}).join("")||'<p>'+E(TT("맞는 단계가 없어요 · 제목에 직접 적어도 돼요","No match · type your own"))+"</p>"}
  function nd(id){return VE.s.nodes.filter(function(n){return n.id===id})[0]}
  function size(){var W=0,H=0;VE.s.nodes.forEach(function(n){W=Math.max(W,n.x+n.w);H=Math.max(H,n.y+NH)});return{w:Math.max(600,W+30),h:Math.max(300,H+30)}}
  function cut(s,w,px){s=String(s||"");var m=Math.floor((w-26)/px);return s.length>m?s.slice(0,Math.max(1,m-1))+"…":s}
  function path(a,b){
    var ax=a.x,ay=a.y+NH/2,bx=b.x,by=b.y+NH/2,x1,y1,x2,y2,c1x,c1y,c2x,c2y;
    if(b.x>=a.x+a.w-10){x1=ax+a.w;y1=ay;x2=bx-2;y2=by;var dx=Math.max(30,(x2-x1)/2);c1x=x1+dx;c1y=y1;c2x=x2-dx;c2y=y2}
    else if(b.x+b.w<=a.x+10){x1=ax;y1=ay;x2=bx+b.w+2;y2=by;var dx2=Math.max(30,(x1-x2)/2);c1x=x1-dx2;c1y=y1;c2x=x2+dx2;c2y=y2}
    else{var down=b.y>a.y;x1=a.x+a.w/2;y1=down?a.y+NH:a.y;x2=b.x+b.w/2;y2=down?b.y-2:b.y+NH+2;var dy=Math.max(24,Math.abs(y2-y1)/2)*(down?1:-1);c1x=x1;c1y=y1+dy;c2x=x2;c2y=y2-dy}
    return{d:"M"+x1+","+y1+" C"+c1x+","+c1y+" "+c2x+","+c2y+" "+x2+","+y2,mx:(x1+3*c1x+3*c2x+x2)/8,my:(y1+3*c1y+3*c2y+y2)/8};
  }
  function svg(forExport){
    var Z=size(),lt=VE.bg==="light";
    var bg=lt?"#ffffff":"#141925",card=lt?"#ffffff":"#1f2636",bd=lt?"#d5dae4":"#3a4357",tx=lt?"#141824":"#eef1f7",sub=lt?"#4b5468":"#b3bccd",sub2=lt?"#6b7386":"#8e97aa",ln=lt?"#5b6477":"#9aa5bd",hi="#3b82f6";
    var h='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+Z.w+" "+Z.h+'" width="'+(forExport?Z.w:"100%")+'"'+(forExport?' height="'+Z.h+'"':"")+' font-family=\''+FONT+'\'>';
    h+='<defs><marker id="veA" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0.6 L8,4 L0,7.4 z" fill="'+ln+'"/></marker><marker id="veAH" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0.6 L8,4 L0,7.4 z" fill="'+hi+'"/></marker></defs>';
    h+='<rect width="'+Z.w+'" height="'+Z.h+'" fill="'+bg+'"/>';
    VE.s.edges.forEach(function(e){var a=nd(e.a),b=nd(e.b);if(!a||!b)return;var p=path(a,b),on=!forExport&&VE.selE===e.id,c=on?hi:ln;
      h+='<path d="'+p.d+'" fill="none" stroke="'+c+'" stroke-width="'+(on?2.4:1.6)+'"'+(e.d?' stroke-dasharray="5 4"':"")+' marker-end="url(#'+(on?"veAH":"veA")+')"/>';
      if(!forExport)h+='<path data-e="'+e.id+'" d="'+p.d+'" fill="none" stroke="transparent" stroke-width="14" style="cursor:pointer"/>';
      if(e.l){var tw=Math.min(180,e.l.length*12+14);h+='<rect x="'+(p.mx-tw/2)+'" y="'+(p.my-10)+'" width="'+tw+'" height="20" rx="10" fill="'+bg+'" stroke="'+bd+'"/><text x="'+p.mx+'" y="'+(p.my+4.5)+'" text-anchor="middle" font-size="11.5" fill="'+sub+'">'+E(cut(e.l,tw+26,11))+"</text>"}
    });
    VE.s.nodes.forEach(function(n){var on=!forExport&&VE.sel===n.id,la=!forExport&&VE.linkA===n.id;
      h+='<g data-n="'+n.id+'" transform="translate('+n.x+","+n.y+')" style="cursor:'+(VE.link?"crosshair":"move")+'">';
      h+='<rect width="'+n.w+'" height="'+NH+'" rx="8" fill="'+card+'" stroke="'+(on||la?hi:bd)+'" stroke-width="'+(on||la?2:1)+'"/>';
      h+='<rect width="4" height="'+NH+'" rx="2" fill="'+E(n.col)+'"/>';
      /* 비어 있는 줄은 빼고 남은 줄을 칸 높이에 고르게 (가운데가 비지 않게) */
      var LN=[[n.t1,15.5,700,tx,15],[n.t2,13,500,sub,12.5],[n.t3,12.5,400,sub2,12]].filter(function(q){return String(q[0]||"").trim()}),YS=LN.length===1?[43]:LN.length===2?[32,54]:[25,46,65];
      LN.forEach(function(q,i){h+='<text x="14" y="'+YS[i]+'" font-size="'+q[1]+'" font-weight="'+q[2]+'" fill="'+q[3]+'">'+E(cut(q[0],n.w,q[4]))+"</text>"});
      if(!forExport)h+='<circle data-h="'+n.id+'" cx="'+n.w+'" cy="'+NH/2+'" r="7" fill="'+hi+'" stroke="'+card+'" stroke-width="2" style="cursor:crosshair"><title>'+E(TT("끌어서 다른 칸에 놓으면 화살표","Drag to another box to connect"))+'</title></circle>';
      h+="</g>"});
    if(!forExport&&VE.ld){var a0=nd(VE.ld.a);if(a0)h+='<path d="M'+(a0.x+a0.w)+","+(a0.y+NH/2)+" L"+VE.ld.x+","+VE.ld.y+'" stroke="'+hi+'" stroke-width="2" stroke-dasharray="5 4" fill="none" marker-end="url(#veAH)"/>'}
    return h+"</svg>";
  }
  function side(){
    var el=document.getElementById("veSide");if(!el)return;var n=VE.sel&&nd(VE.sel),e=VE.selE&&VE.s.edges.filter(function(x){return x.id===VE.selE})[0];
    if(n){el.innerHTML='<div class="ve-st">'+E(TT("칸","Box"))+'</div>'+
      '<label>'+E(TT("기존 산업에서 고르기","Pick from industries"))+'<input data-q placeholder="'+E(TT("예: 웨이퍼, 배터리, 큐비트","e.g. wafer, battery"))+'"></label><div class="ve-sug" id="veSug"></div>'+
      '<label>'+E(TT("제목","Title"))+'<input data-f="t1" value="'+E(n.t1)+'"></label>'+
      '<label>'+E(TT("둘째 줄","Line 2"))+'<input data-f="t2" value="'+E(n.t2)+'"></label>'+
      '<label>'+E(TT("셋째 줄","Line 3"))+'<input data-f="t3" value="'+E(n.t3)+'"></label>'+
      '<label>'+E(TT("너비","Width"))+'<input data-f="w" type="number" min="140" max="360" step="10" value="'+n.w+'"></label>'+
      '<div class="ve-pal">'+PAL.map(function(c){return'<button type="button" data-c="'+c+'" style="background:'+c+'"'+(n.col===c?' class="on"':"")+'></button>'}).join("")+'</div>'+
      '<button type="button" class="btn-sm ve-del" data-act="del">'+E(TT("이 칸 삭제","Delete box"))+"</button>"}
    else if(e){el.innerHTML='<div class="ve-st">'+E(TT("화살표","Arrow"))+'</div>'+
      '<label>'+E(TT("이름표 (넘어가는 것)","Label"))+'<input data-g="l" value="'+E(e.l)+'"></label>'+
      '<label class="ve-ck"><input data-g="d" type="checkbox"'+(e.d?" checked":"")+'> '+E(TT("점선 (되먹임)","Dashed"))+'</label>'+
      '<button type="button" class="btn-sm" data-act="flip">'+E(TT("방향 뒤집기","Reverse"))+'</button>'+
      '<button type="button" class="btn-sm ve-del" data-act="del">'+E(TT("이 화살표 삭제","Delete arrow"))+"</button>"}
    else el.innerHTML='<div class="ve-st">'+E(TT("사용법","How to"))+'</div><ul class="ve-help"><li>'+E(TT("칸을 끌어서 옮기기","Drag boxes to move"))+"</li><li>"+E(TT("칸을 누르면 글자 · 색 고치기","Click a box to edit"))+"</li><li>"+E(TT("'화살표 잇기'를 켜고 칸 두 개를 차례로 누르기","Turn on Connect, then click two boxes"))+"</li><li>"+E(TT("화살표를 누르면 이름표 · 점선 · 삭제","Click an arrow to edit"))+"</li><li>"+E(TT("Delete 키로 고른 것 삭제","Delete key removes selection"))+"</li></ul>";
  }
  function draw(){var c=document.getElementById("veCv");if(c)c.innerHTML=svg(false);var b=document.getElementById("veLink");if(b){b.classList.toggle("on",VE.link);b.textContent=VE.link?(VE.linkA?TT("이어질 칸을 누르세요","Click target box"):TT("시작 칸을 누르세요","Click start box")):TT("화살표 잇기","Connect")}side();if(document.getElementById("veSug"))sug("")}
  function pt(ev){var s=document.querySelector("#veCv svg");if(!s)return{x:0,y:0};var p=s.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;var m=s.getScreenCTM();return m?p.matrixTransform(m.inverse()):{x:0,y:0}}
  function del(){if(VE.sel){var id=VE.sel;VE.s.nodes=VE.s.nodes.filter(function(n){return n.id!==id});VE.s.edges=VE.s.edges.filter(function(e){return e.a!==id&&e.b!==id});VE.sel=null}else if(VE.selE){var k=VE.selE;VE.s.edges=VE.s.edges.filter(function(e){return e.id!==k});VE.selE=null}save();draw()}
  function addEdge(a,b){if(!VE.s.edges.some(function(e){return e.a===a&&e.b===b}))VE.s.edges.push({id:uid(),a:a,b:b,l:"",d:false});VE.selE=VE.s.edges.filter(function(e){return e.a===a&&e.b===b})[0].id;VE.sel=null;save();draw()}
  function addBox(){var Z=size(),n={id:uid(),x:24,y:Math.max(20,Z.h-10),w:220,t1:TT("새 단계","New stage"),t2:"",t3:"",col:PAL[5]};VE.s.nodes.push(n);VE.sel=n.id;VE.selE=null;save();draw();setTimeout(function(){var q=document.querySelector("#veSide [data-q]");if(q)q.focus()},30)}
  function png(){
    var Z=size(),s=svg(true),img=new Image(),url=URL.createObjectURL(new Blob([s],{type:"image/svg+xml;charset=utf-8"}));
    img.onload=function(){var sc=3,cv=document.createElement("canvas");cv.width=Z.w*sc;cv.height=Z.h*sc;var g=cv.getContext("2d");g.scale(sc,sc);g.drawImage(img,0,0);URL.revokeObjectURL(url);
      cv.toBlob(function(b){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=(VE.n||TT("밸류체인","value-chain"))+".png";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)},"image/png")};
    img.onerror=function(){URL.revokeObjectURL(url);alert(TT("이미지를 만들지 못했어요","Could not export"))};
    img.src=url;
  }
  function css(){if(document.getElementById("veCss"))return;var s=document.createElement("style");s.id="veCss";s.textContent=
    "#veOv{position:fixed;inset:0;z-index:9999;background:rgba(8,10,18,.55);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px}"+
    "#veBox{background:var(--card,#1b2130);color:var(--text,#e8ebf2);border:1px solid var(--border,#333c50);border-radius:14px;width:min(1400px,100%);height:min(860px,100%);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.4)}"+
    "#veBar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:10px 14px;border-bottom:1px solid var(--border,#333c50)}#veBar b{font-size:15px;margin-right:8px;white-space:nowrap}#veBar .sp{flex:1}#veBar .btn-sm{white-space:nowrap}#veBar .btn-sm.on{background:var(--primary,#3b82f6);color:#fff;border-color:transparent}"+
    "#veMain{flex:1;display:flex;min-height:0}#veCv{flex:1;min-width:0;overflow-y:auto;overflow-x:hidden;padding:12px;user-select:none;touch-action:none}#veCv svg{display:block;border-radius:8px}"+
    "#veSide{width:250px;flex:none;border-left:1px solid var(--border,#333c50);padding:12px;overflow-y:auto;font-size:13px}#veSide .ve-st{font-weight:700;margin-bottom:8px}#veSide label{display:block;margin-bottom:8px;color:var(--text-sub,#a3abbd)}#veSide input:not([type=checkbox]){display:block!important;width:100%!important;box-sizing:border-box!important;margin-top:4px!important;height:32px!important;min-height:32px!important;padding:4px 10px!important;border-radius:8px!important;border:1px solid var(--border,#3a4357)!important;background:var(--bg-sub,rgba(255,255,255,.05))!important;color:var(--text,#e8ebf2)!important;font-size:13px!important;line-height:22px!important}"+
    "#veSide .ve-sug{display:flex;flex-direction:column;gap:2px;max-height:230px;overflow-y:auto;margin:-2px 0 10px}#veSide .ve-sug button{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:1px!important;text-align:left!important;padding:5px 8px!important;border-radius:7px!important;border:1px solid transparent!important;background:transparent!important;box-shadow:none!important;color:var(--text,#e8ebf2)!important;cursor:pointer;width:100%!important;height:auto!important;min-height:0!important;font-weight:400!important}#veSide .ve-sug button:hover{background:var(--bg-sub,rgba(255,255,255,.07))!important;border-color:var(--border,#3a4357)!important}#veSide .ve-sug b{font-weight:600;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}#veSide .ve-sug i{font-style:normal;font-size:11px;color:var(--text-sub,#a3abbd);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}#veSide .ve-sug p{margin:0;font-size:12px;color:var(--text-sub,#a3abbd)}#veSide .ve-ck{display:flex;gap:6px;align-items:center}"+
    "#veSide .ve-pal{display:flex;gap:6px;margin:4px 0 10px}#veSide .ve-pal button{width:22px;height:22px;border-radius:50%;border:2px solid transparent;cursor:pointer}#veSide .ve-pal button.on{border-color:var(--text,#fff)}#veSide .btn-sm{display:block;width:100%;margin-top:6px}#veSide .ve-del{color:#ef5b6b}#veSide .ve-help{margin:0;padding-left:16px;line-height:1.8;color:var(--text-sub,#a3abbd)}"+
    "@media(max-width:760px){#veMain{flex-direction:column}#veSide{width:auto;border-left:0;border-top:1px solid var(--border,#333c50)}}";
    document.head.appendChild(s)}
  window.vcEdOpen=function(){
    var V=null;try{V=mkVcOf(VCX.k)}catch(e){}if(!V)return;VE.k=V.k;VE.n=V.n||"";
    var sv=null;try{sv=JSON.parse(ST().getItem(key())||"null")}catch(e){}
    VE.s=sv&&sv.nodes?sv:fromFlow();var blank0=!VE.s;if(blank0)VE.s={nodes:[],edges:[]};
    VE.sel=VE.selE=VE.linkA=null;VE.link=false;css();
    var o=document.createElement("div");o.id="veOv";o.innerHTML='<div id="veBox" role="dialog" aria-label="'+E(TT("밸류체인 편집","Value-chain editor"))+'"><div id="veBar"><b>'+E(VE.n)+" · "+E(TT("밸류체인 편집","Value-chain editor"))+'</b>'+
      '<button type="button" class="btn-sm" data-act="add">+ '+E(TT("칸 추가","Add box"))+'</button>'+
      '<button type="button" class="btn-sm" id="veLink" data-act="link">'+E(TT("화살표 잇기","Connect"))+'</button>'+
      '<button type="button" class="btn-sm" data-act="del">'+E(TT("삭제","Delete"))+'</button>'+
      '<button type="button" class="btn-sm" data-act="blank">'+E(TT("빈 판에서 새로","Blank"))+'</button><button type="button" class="btn-sm" data-act="reset">'+E(TT("터미널 흐름도 불러오기","Load terminal flow"))+'</button><span class="sp"></span>'+
      '<button type="button" class="btn-sm" data-act="bg">'+E(TT("배경 흰색 / 어둡게","Light / dark"))+'</button>'+
      '<button type="button" class="btn-sm btn-solid" data-act="png">'+E(TT("PNG 저장","Save PNG"))+'</button>'+
      '<button type="button" class="btn-sm" data-act="close">'+E(TT("닫기","Close"))+'</button></div><div id="veMain"><div id="veCv"></div><div id="veSide"></div></div></div>';
    document.body.appendChild(o);if(blank0)addBox();else draw();
    o.addEventListener("click",function(ev){if(ev.target===o){close()}var b=ev.target.closest&&ev.target.closest("[data-act]");if(b){var a=b.getAttribute("data-act");
      if(a==="add")addBox();else if(a==="link"){VE.link=!VE.link;VE.linkA=null;draw()}else if(a==="del")del();else if(a==="png")png();else if(a==="close")close();else if(a==="bg"){VE.bg=VE.bg==="light"?"dark":"light";draw()}
      else if(a==="flip"){var e=VE.s.edges.filter(function(x){return x.id===VE.selE})[0];if(e){var t=e.a;e.a=e.b;e.b=t;save();draw()}}
      else if(a==="blank"){if(confirm(TT("빈 판으로 새로 시작할까요? 이 산업에서 고친 내용은 사라져요","Start blank? Edits will be lost"))){VE.s={nodes:[],edges:[]};VE.sel=VE.selE=null;addBox()}}
      else if(a==="reset"){if(confirm(TT("지금 흐름도 상태로 다시 불러올까요? 고친 내용은 사라져요","Reload from the flow? Edits will be lost"))){VE.s=fromFlow()||VE.s;VE.sel=VE.selE=null;save();draw()}}}
      var pk=ev.target.closest&&ev.target.closest("[data-pick]");if(pk&&VE.sel){var x=cat()[+pk.getAttribute("data-pick")],n0=nd(VE.sel);if(x&&n0){n0.t1=x.n;n0.t2=x.t2;n0.t3=x.t3;save();draw()}}
      var c=ev.target.closest&&ev.target.closest("[data-c]");if(c&&VE.sel){nd(VE.sel).col=c.getAttribute("data-c");save();draw()}});
    o.addEventListener("input",function(ev){var t=ev.target,f=t.getAttribute("data-f"),g=t.getAttribute("data-g");if(t.hasAttribute("data-q")){sug(t.value);return}
      if(f&&VE.sel){var n=nd(VE.sel);n[f]=f==="w"?Math.max(140,Math.min(360,+t.value||220)):t.value;save();var c=document.getElementById("veCv");if(c)c.innerHTML=svg(false)}
      if(g&&VE.selE){var e=VE.s.edges.filter(function(x){return x.id===VE.selE})[0];if(e){e[g]=g==="d"?t.checked:t.value;save();var c2=document.getElementById("veCv");if(c2)c2.innerHTML=svg(false)}}});
    var cv=document.getElementById("veCv");
    cv.addEventListener("pointerdown",function(ev){var hd=ev.target.closest("[data-h]");if(hd){var p0=pt(ev);VE.ld={a:hd.getAttribute("data-h"),x:p0.x,y:p0.y};VE.sel=VE.selE=null;cv.setPointerCapture(ev.pointerId);cv.innerHTML=svg(false);return}
      var g=ev.target.closest("[data-n]"),pe=ev.target.closest("[data-e]");
      if(g){var id=g.getAttribute("data-n");
        if(VE.link){if(!VE.linkA){VE.linkA=id;draw()}else if(VE.linkA!==id){var la=VE.linkA;VE.linkA=null;addEdge(la,id)}return}
        var n=nd(id),p=pt(ev);VE.sel=id;VE.selE=null;VE.drag={id:id,dx:p.x-n.x,dy:p.y-n.y,moved:false};cv.setPointerCapture(ev.pointerId);draw();return}
      if(pe){VE.selE=pe.getAttribute("data-e");VE.sel=null;draw();return}
      VE.sel=VE.selE=null;VE.linkA=null;draw()});
    cv.addEventListener("pointermove",function(ev){if(VE.ld){var pq=pt(ev);VE.ld.x=pq.x;VE.ld.y=pq.y;cv.innerHTML=svg(false);return}if(!VE.drag)return;var n=nd(VE.drag.id),p=pt(ev);if(!n)return;n.x=Math.max(0,Math.round((p.x-VE.drag.dx)/4)*4);n.y=Math.max(0,Math.round((p.y-VE.drag.dy)/4)*4);VE.drag.moved=true;cv.innerHTML=svg(false)});
    var up=function(ev){if(VE.ld){var pu=ev&&ev.clientX!=null?pt(ev):{x:VE.ld.x,y:VE.ld.y},a=VE.ld.a,b=null;VE.s.nodes.forEach(function(n){if(n.id!==a&&pu.x>=n.x-6&&pu.x<=n.x+n.w+6&&pu.y>=n.y-6&&pu.y<=n.y+NH+6)b=n.id});VE.ld=null;if(b)addEdge(a,b);else draw();return}if(VE.drag){if(VE.drag.moved)save();VE.drag=null;draw()}};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
    document.addEventListener("keydown",kd);
  };
  function kd(ev){if(!document.getElementById("veOv"))return;var tg=ev.target&&ev.target.tagName;if(ev.key==="Escape"){close();return}if((ev.key==="Delete"||ev.key==="Backspace")&&tg!=="INPUT"&&tg!=="TEXTAREA"){ev.preventDefault();del()}}
  function close(){var o=document.getElementById("veOv");if(o)o.remove();document.removeEventListener("keydown",kd)}
  function btn(){var box=document.getElementById("vcxFlow"),h=box&&box.parentNode&&box.parentNode.previousElementSibling;if(!h||!h.classList.contains("vcx-h2")){var vb=document.getElementById("vcxBody");h=vb&&vb.offsetParent!==null?vb.querySelector(".vcx-h2"):null}if(!h||h.querySelector(".ve-open"))return;
    var b=document.createElement("button");b.type="button";b.className="btn-sm ve-open";b.style.marginLeft="8px";b.textContent=TT("편집 · 보고서용","Edit · for reports");b.onclick=function(ev){ev.stopPropagation();vcEdOpen()};h.appendChild(b)}
  if(typeof vcxFlowDraw==="function"){var f0=vcxFlowDraw;vcxFlowDraw=function(){var r=f0.apply(this,arguments);try{btn()}catch(e){}return r};try{window.vcxFlowDraw=vcxFlowDraw}catch(e){}}
  setInterval(function(){try{btn()}catch(e){}},2000);
})();

