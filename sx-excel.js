/* SAFE Excel: native chart injection (DrawingML) into an ExcelJS workbook buffer via JSZip */
(function(root){
  var esc=function(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")};
  var NS='xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  var FONT="Malgun Gothic";
  function rpr(sz,b,col){return '<a:defRPr sz="'+sz+'" b="'+(b?1:0)+'"><a:solidFill><a:srgbClr val="'+(col||"4B5563")+'"/></a:solidFill><a:latin typeface="'+FONT+'"/><a:ea typeface="'+FONT+'"/><a:cs typeface="'+FONT+'"/></a:defRPr>'}
  function txPr(sz,b,col,rot){return '<c:txPr><a:bodyPr'+(rot!=null?' rot="'+rot+'" vert="horz"':'')+'/><a:lstStyle/><a:p><a:pPr>'+rpr(sz,b,col)+'</a:pPr><a:endParaRPr lang="ko-KR"/></a:p></c:txPr>'}
  function title(t,sz){if(!t)return '<c:autoTitleDeleted val="1"/>';return '<c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr>'+rpr(sz||1100,1,"1F2533")+'</a:pPr><a:r><a:rPr lang="ko-KR" sz="'+(sz||1100)+'" b="1"><a:solidFill><a:srgbClr val="1F2533"/></a:solidFill><a:latin typeface="'+FONT+'"/><a:ea typeface="'+FONT+'"/></a:rPr><a:t>'+esc(t)+'</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/>'}
  function fill(c){return c?'<a:solidFill><a:srgbClr val="'+c.replace("#","")+'"/></a:solidFill>':'<a:noFill/>'}
  function ln(c,w,dash){return c?'<a:ln w="'+Math.round((w||1.5)*12700)+'" cap="rnd"><a:solidFill><a:srgbClr val="'+c.replace("#","")+'"/></a:solidFill>'+(dash?'<a:prstDash val="'+dash+'"/>':'')+'<a:round/></a:ln>':'<a:ln><a:noFill/></a:ln>'}
  function strRef(ref,arr){return '<c:strRef><c:f>'+esc(ref)+'</c:f>'+(arr?'<c:strCache><c:ptCount val="'+arr.length+'"/>'+arr.map(function(v,i){return '<c:pt idx="'+i+'"><c:v>'+esc(v)+'</c:v></c:pt>'}).join("")+'</c:strCache>':'')+'</c:strRef>'}
  function numRef(ref,arr,fmt){return '<c:numRef><c:f>'+esc(ref)+'</c:f>'+(arr?'<c:numCache><c:formatCode>'+esc(fmt||"General")+'</c:formatCode><c:ptCount val="'+arr.length+'"/>'+arr.map(function(v,i){return v==null||!isFinite(v)?'':'<c:pt idx="'+i+'"><c:v>'+v+'</c:v></c:pt>'}).join("")+'</c:numCache>':'')+'</c:numRef>'}
  function tx(s){return s.nameRef?'<c:tx>'+strRef(s.nameRef,[s.name])+'</c:tx>':'<c:tx><c:v>'+esc(s.name)+'</c:v></c:tx>'}
  function dLbls(s,pos){if(!s.labels)return '<c:dLbls><c:showLegendKey val="0"/><c:showVal val="0"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls>';
    return '<c:dLbls><c:numFmt formatCode="'+esc(s.labelFmt||"#,##0")+'" sourceLinked="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>'+txPr(800,0,s.labelColor||"374151")+(pos?'<c:dLblPos val="'+pos+'"/>':'')+'<c:showLegendKey val="0"/><c:showVal val="'+(s.pct?0:1)+'"/><c:showCatName val="'+(s.cat_lbl?1:0)+'"/><c:showSerName val="0"/><c:showPercent val="'+(s.pct?1:0)+'"/><c:showBubbleSize val="0"/>'+(s.cat_lbl?'<c:separator>\n</c:separator>':'')+'</c:dLbls>'}
  function catVal(s){return '<c:cat>'+(s.catNum?numRef(s.cat,s.catCache,s.catFmt):strRef(s.cat,s.catCache))+'</c:cat><c:val>'+numRef(s.val,s.valCache,s.fmt)+'</c:val>'}
  function barSer(s,i){var dp=(s.points||[]).map(function(p){return '<c:dPt><c:idx val="'+p.i+'"/><c:invertIfNegative val="0"/><c:bubble3D val="0"/><c:spPr>'+fill(p.color)+ln(null)+'</c:spPr></c:dPt>'}).join("");
    return '<c:ser><c:idx val="'+i+'"/><c:order val="'+i+'"/>'+tx(s)+'<c:spPr>'+fill(s.noFill?null:s.color)+ln(s.border||null)+'</c:spPr><c:invertIfNegative val="0"/>'+dp+dLbls(s,s.labelPos||"outEnd")+catVal(s)+'</c:ser>'}
  function lineSer(s,i){return '<c:ser><c:idx val="'+i+'"/><c:order val="'+i+'"/>'+tx(s)+'<c:spPr>'+ln(s.color,s.width||2,s.dash)+'</c:spPr><c:marker>'+(s.marker?'<c:symbol val="circle"/><c:size val="5"/><c:spPr>'+fill(s.color)+ln("#FFFFFF",0.75)+'</c:spPr>':'<c:symbol val="none"/>')+'</c:marker>'+dLbls(s,"t")+catVal(s)+'<c:smooth val="0"/></c:ser>'}
  function pieSer(s,i){var dp=(s.colors||[]).map(function(c,k){return '<c:dPt><c:idx val="'+k+'"/><c:bubble3D val="0"/><c:spPr>'+fill(c)+ln("#FFFFFF",1.5)+'</c:spPr></c:dPt>'}).join("");
    return '<c:ser><c:idx val="'+i+'"/><c:order val="'+i+'"/>'+tx(s)+dp+dLbls({labels:1,pct:1,labelFmt:"0%",labelColor:"FFFFFF"},null)+catVal(s)+'</c:ser>'}
  function catAx(id,cross,o){o=o||{};return '<c:catAx><c:axId val="'+id+'"/><c:scaling><c:orientation val="'+(o.rev?"maxMin":"minMax")+'"/></c:scaling><c:delete val="'+(o.del?1:0)+'"/><c:axPos val="'+(o.pos||"b")+'"/>'+(o.fmt?'<c:numFmt formatCode="'+esc(o.fmt)+'" sourceLinked="0"/>':'')+'<c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="'+(o.lblPos||"low")+'"/><c:spPr><a:noFill/>'+ln("#C7CCD6",0.75)+'</c:spPr>'+txPr(800,0,"6B7280",o.rot)+'<c:crossAx val="'+cross+'"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/>'+(o.skip?'<c:tickLblSkip val="'+o.skip+'"/><c:tickMarkSkip val="'+o.skip+'"/>':'')+'<c:noMultiLvlLbl val="0"/></c:catAx>'}
  function valAx(id,cross,o){o=o||{};return '<c:valAx><c:axId val="'+id+'"/><c:scaling><c:orientation val="minMax"/>'+(o.max!=null?'<c:max val="'+o.max+'"/>':'')+(o.min!=null?'<c:min val="'+o.min+'"/>':'')+'</c:scaling><c:delete val="'+(o.del?1:0)+'"/><c:axPos val="'+(o.pos||"l")+'"/>'+(o.grid?'<c:majorGridlines><c:spPr>'+ln("#E5E7EB",0.75,"dash")+'</c:spPr></c:majorGridlines>':'')+'<c:numFmt formatCode="'+esc(o.fmt||"#,##0")+'" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>'+txPr(800,0,"6B7280")+'<c:crossAx val="'+cross+'"/><c:crosses val="'+(o.crosses||"autoZero")+'"/><c:crossBetween val="'+(o.between||"between")+'"/></c:valAx>'}
  function legend(pos){return pos===false?'':'<c:legend><c:legendPos val="'+(pos||"t")+'"/><c:overlay val="0"/>'+txPr(850,0,"374151")+'</c:legend>'}
  /* spec: {kind:'combo'|'bar'|'barH'|'stackH'|'line'|'doughnut', title, series:[...], y1:{fmt,min,max}, y2:{fmt}, catFmt, skip} */
  function chartXml(sp){
    var k=sp.kind,body="",bars=(sp.series||[]).filter(function(s){return s.type!=="line"}),lines=(sp.series||[]).filter(function(s){return s.type==="line"});
    if(k==="doughnut"||k==="pie"){
      body=(k==="pie"?'<c:pieChart><c:varyColors val="1"/>':'<c:doughnutChart><c:varyColors val="1"/>')+sp.series.map(pieSer).join("")+'<c:firstSliceAng val="0"/>'+(k==="pie"?'</c:pieChart>':'<c:holeSize val="58"/></c:doughnutChart>');
      return wrap(sp,body,'r');
    }
    if(k==="line"){
      body='<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>'+lines.concat(bars).map(lineSer).join("")+'<c:marker val="1"/><c:axId val="101"/><c:axId val="102"/></c:lineChart>'+catAx(101,102,{fmt:sp.catFmt,skip:sp.skip,rot:sp.rot})+valAx(102,101,Object.assign({grid:1},sp.y1||{}));
      return wrap(sp,body);
    }
    var horiz=k==="barH"||k==="stackH",stack=k==="stackH"||k==="stack";
    body='<c:barChart><c:barDir val="'+(horiz?"bar":"col")+'"/><c:grouping val="'+(stack?"stacked":"clustered")+'"/><c:varyColors val="0"/>'+bars.map(barSer).join("")+'<c:gapWidth val="'+(sp.gap||(horiz?60:70))+'"/>'+(stack?'<c:overlap val="100"/>':'<c:overlap val="-10"/>')+'<c:axId val="101"/><c:axId val="102"/></c:barChart>';
    if(lines.length)body+='<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>'+lines.map(function(s,i){return lineSer(s,bars.length+i)}).join("")+'<c:marker val="1"/><c:axId val="103"/><c:axId val="104"/></c:lineChart>';
    body+=catAx(101,102,{pos:horiz?"l":"b",rev:horiz,lblPos:horiz?"low":"low",fmt:sp.catFmt,skip:sp.skip})+valAx(102,101,Object.assign({grid:1,pos:horiz?"b":"l"},sp.y1||{}));
    if(lines.length)body+=catAx(103,104,{del:1})+valAx(104,103,Object.assign({pos:"r",crosses:"max"},sp.y2||{}));
    return wrap(sp,body);
  }
  function wrap(sp,body,lp){
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<c:chartSpace '+NS+'><c:date1904 val="0"/><c:roundedCorners val="0"/><c:chart>'+title(sp.title,sp.titleSize)+'<c:plotArea><c:layout/>'+body+'<c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr></c:plotArea>'+legend(sp.legend===false?false:(lp||sp.legendPos||"t"))+'<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln w="9525"><a:solidFill><a:srgbClr val="E5E7EB"/></a:solidFill></a:ln></c:spPr>'+txPr(900,0,"374151")+'<c:printSettings><c:headerFooter/><c:pageMargins b="0.75" l="0.7" r="0.7" t="0.75" header="0.3" footer="0.3"/><c:pageSetup/></c:printSettings></c:chartSpace>';
  }
  function anchor(a,idx,rid){
    return '<xdr:twoCellAnchor editAs="oneCell"><xdr:from><xdr:col>'+a.c0+'</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>'+a.r0+'</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>'+a.c1+'</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>'+a.r1+'</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="'+(idx+2)+'" name="Chart '+(idx+1)+'"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="'+rid+'"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>';
  }
  /* charts: [{sheet:'name', at:{c0,r0,c1,r1}, spec}] ; returns new buffer */
  async function inject(JSZip,buf,charts){
    if(!charts||!charts.length)return buf;
    var zip=await JSZip.loadAsync(buf);
    var wbx=await zip.file("xl/workbook.xml").async("string"),wbr=await zip.file("xl/_rels/workbook.xml.rels").async("string");
    var rid={};wbr.replace(/<Relationship\b[^>]*>/g,function(t){var id=(/Id="([^"]+)"/.exec(t)||[])[1],tg=(/Target="([^"]+)"/.exec(t)||[])[1];if(id&&tg)rid[id]=tg.replace(/^\/?xl\//,"");return t});
    var sheetFile={};wbx.replace(/<sheet\b[^>]*>/g,function(t){var nm=(/name="([^"]+)"/.exec(t)||[])[1],id=(/r:id="([^"]+)"/.exec(t)||[])[1];if(nm&&id)sheetFile[nm.replace(/&amp;/g,"&")]="xl/"+rid[id];return t});
    var ct=await zip.file("[Content_Types].xml").async("string"),add="";
    var by={};charts.forEach(function(c){(by[c.sheet]=by[c.sheet]||[]).push(c)});
    var cn=0,dn=0;
    for(var nm in by){
      var sf=sheetFile[nm];if(!sf||!zip.file(sf))continue;
      var sx=await zip.file(sf).async("string");if(/<drawing\b/.test(sx))continue;
      dn++;var dname="sxdraw"+dn+".xml",drels=[],anchors=[];
      by[nm].forEach(function(c,i){cn++;var cname="sxchart"+cn+".xml";zip.file("xl/charts/"+cname,chartXml(c.spec));add+='<Override PartName="/xl/charts/'+cname+'" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>';drels.push('<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/'+cname+'"/>');anchors.push(anchor(c.at,i,"rId"+(i+1)))});
      zip.file("xl/drawings/"+dname,'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'+anchors.join("")+'</xdr:wsDr>');
      zip.file("xl/drawings/_rels/"+dname+".rels",'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+drels.join("")+'</Relationships>');
      add+='<Override PartName="/xl/drawings/'+dname+'" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>';
      var rp=sf.replace(/worksheets\/([^\/]+)$/,"worksheets/_rels/$1.rels"),rx=zip.file(rp)?await zip.file(rp).async("string"):'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
      var nid="rIdSx"+dn;rx=rx.replace("</Relationships>",'<Relationship Id="'+nid+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/'+dname+'"/></Relationships>');zip.file(rp,rx);
      if(!/xmlns:r=/.test(sx.slice(0,600)))sx=sx.replace(/<worksheet\b/,'<worksheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"');
      var tags=["<legacyDrawing","<legacyDrawingHF","<picture","<oleObjects","<controls","<webPublishItems","<tableParts","<extLst","</worksheet>"],pos=-1;
      tags.forEach(function(t){var p=sx.indexOf(t);if(p>=0&&(pos<0||p<pos))pos=p});
      sx=sx.slice(0,pos)+'<drawing r:id="'+nid+'"/>'+sx.slice(pos);zip.file(sf,sx);
    }
    if(!/Extension="png"/i.test(ct))add+='<Default Extension="png" ContentType="image/png"/>';
    ct=ct.replace("</Types>",add+"</Types>");zip.file("[Content_Types].xml",ct);
    return zip.generateAsync({type:"uint8array",compression:"DEFLATE"});
  }
  root.SXChart={inject:inject,chartXml:chartXml};
})(typeof window!=="undefined"?window:globalThis);
/* SAFE 기업 분석 엑셀 (ExcelJS + native charts) */
(function(root){
  var CL={navy:"1F2A5C",navy2:"33427A",steel:"4F74A8",mist:"9AA3B5",band:"EEF2F8",line:"D9DEE7",ink:"1F2533",sub:"6B7280",inBg:"EAF1FF",inFg:"1D4ED8",up:"C8102E",dn:"1D4ED8",white:"FFFFFF",soft:"F7F8FA",teal:"16766D",garnet:"A24D5D"};
  var FN="맑은 고딕";
  function colL(n){var s="";while(n>0){var m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=(n-m-1)/26}return s}
  function A(c,r,abs){return abs?"$"+colL(c)+"$"+r:colL(c)+r}
  function q(n){return "'"+String(n).replace(/'/g,"''")+"'"}
  function fin(v){return v!=null&&isFinite(v)}
  function avg(a){a=a.filter(fin);return a.length?a.reduce(function(x,y){return x+y},0)/a.length:null}
  function med(a){a=a.filter(fin).sort(function(x,y){return x-y});if(!a.length)return null;var m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2}
  function clip(v,lo,hi){return Math.max(lo,Math.min(hi,v))}

  async function build(D,lib){
    var ExcelJS=lib.ExcelJS,JSZip=lib.JSZip,EN=D.lang==="en",L=function(k,e){return EN?(e||k):k};
    var KR=D.meta.market==="KR",U=KR?1e9:1e6,UN=KR?L("십억원","KRW bn"):L("백만 달러","USD mn"),CUR=KR?L("원","KRW"):"USD";
    var AMT='#,##0;(#,##0);"-"',AMT1='#,##0.0;(#,##0.0);"-"',PCT='0.0%;(0.0%);"-"',GR='+0.0%;-0.0%;0.0%',MX='0.0"x";(0.0"x");"-"',PX=KR?'#,##0':'#,##0.00',EPSF=KR?'#,##0':'#,##0.00',DT='yy.mm.dd',NUM2='0.00';
    var wb=new ExcelJS.Workbook();wb.creator="SAFE Terminal";wb.created=new Date();wb.calcProperties={fullCalcOnLoad:true};
    var N={sum:L("요약","Summary"),fin:L("재무 요약","Financials"),rat:L("분석 지표","Ratios"),mod:L("추정 모델","Model"),val:L("밸류에이션","Valuation"),cmp:L("피어 비교","Comps"),px:L("주가·트레이딩","Price & Trading"),seg:L("사업 구조","Segments"),is:L("손익계산서","Income Stmt"),bs:L("재무상태표","Balance Sheet"),cf:L("현금흐름표","Cash Flow"),img:L("터미널 차트","Terminal Charts"),src:L("출처·주석","Notes")};
    var TAB={sum:CL.navy,fin:CL.steel,rat:CL.steel,mod:CL.teal,val:CL.teal,cmp:CL.teal,px:CL.garnet,seg:CL.mist,is:CL.mist,bs:CL.mist,cf:CL.mist,img:CL.mist,src:CL.mist};
    var order=["sum","fin","rat","mod","val","cmp","px","seg","is","bs","cf"];if(D.imgs&&D.imgs.length)order.push("img");order.push("src");
    var W={};order.forEach(function(k){W[k]=wb.addWorksheet(N[k],{views:[{showGridLines:false,zoomScale:100}],properties:{tabColor:{argb:"FF"+TAB[k]},defaultRowHeight:17}});W[k].getColumn(1).width=2});
    var charts=[];
    /* ---------- cell helpers ---------- */
    var font=function(o){return Object.assign({name:FN,size:10,color:{argb:"FF"+CL.ink}},o||{})};
    function put(ws,r,c,v,fmt,st){var cell=ws.getCell(r,c);if(v&&typeof v==="object"&&v.f!=null){cell.value={formula:v.f.replace(/^=/,""),result:v.r}}else cell.value=(v==null||(typeof v==="number"&&!isFinite(v)))?null:v;cell.font=font(st&&st.font);if(fmt)cell.numFmt=fmt;if(st){if(st.fill)cell.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF"+st.fill}};if(st.align)cell.alignment=st.align;if(st.border)cell.border=st.border}if(!st||!st.align)cell.alignment={vertical:"middle",horizontal:typeof v==="string"?"left":"right"};return cell}
    var inp=function(o){return{font:Object.assign({color:{argb:"FF"+CL.inFg},bold:true},o||{}),fill:CL.inBg}};
    var thin=function(c){return{style:"thin",color:{argb:"FF"+(c||CL.line)}}};
    function title(ws,t,sub,wcols){ws.getRow(1).height=10;var c=ws.getCell(2,2);c.value=t;c.font=font({size:16,bold:true,color:{argb:"FF"+CL.navy}});ws.getRow(2).height=26;var s=ws.getCell(3,2);s.value=sub;s.font=font({size:9,color:{argb:"FF"+CL.sub}});
      for(var i=2;i<=(wcols||12);i++){ws.getCell(3,i).border={bottom:{style:"medium",color:{argb:"FF"+CL.navy}}}}}
    function hdr(ws,r,c0,labels,o){o=o||{};labels.forEach(function(t,i){var c=put(ws,r,c0+i,t,null,{font:{bold:true,color:{argb:"FFFFFFFF"},size:o.size||9.5},fill:o.fill||CL.navy,align:{horizontal:i===0&&!o.center?"left":"center",vertical:"middle",wrapText:true}})});ws.getRow(r).height=o.h||20}
    function sec(ws,r,c0,c1,t){for(var c=c0;c<=c1;c++){var x=ws.getCell(r,c);x.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF"+CL.band}};x.border={top:thin(CL.line)}}var h=ws.getCell(r,c0);h.value=t;h.font=font({bold:true,color:{argb:"FF"+CL.navy}});ws.getRow(r).height=18}
    function rowLine(ws,r,c0,c1,col){for(var c=c0;c<=c1;c++){var x=ws.getCell(r,c);x.border=Object.assign({},x.border||{},{bottom:thin(col)})}}
    function note(ws,r,c,t,merge){var x=ws.getCell(r,c);x.value=t;x.font=font({size:8.5,italic:true,color:{argb:"FF"+CL.sub}});x.alignment={wrapText:!!merge,vertical:"top"};if(merge)ws.mergeCells(r,c,r+(merge.r||0),c+(merge.c||0))}
    var sc=function(v){return fin(v)?v/U:null};

    /* ---------- data prep ---------- */
    var Y=D.years||[],FY=D.fyears||[],nY=Y.length,nF=FY.length,AA=D.A||{},FF=D.F||{};
    var meta=D.meta,px=D.px||{d:[],s:[],i:[]};
    var lastI=nY-1;
    /* =================== 재무 요약 (Financials) =================== */
    var ws=W.fin,c0=3,cols=Y.concat(FY),cEnd=c0+cols.length-1;
    ws.getColumn(2).width=30;for(var i=0;i<cols.length;i++)ws.getColumn(c0+i).width=12;ws.getColumn(cEnd+1).width=3;ws.getColumn(cEnd+2).width=36;
    title(ws,meta.name+" "+L("재무 요약","Financial Summary"),L("단위: ","Unit: ")+UN+L(" (주당 값: ",", per-share in ")+CUR+")  ·  "+L("F = 컨센서스 추정","F = consensus")+"  ·  "+L("파란 칸 = 직접 바꿔도 되는 입력값","Blue cells = editable inputs"),cEnd+2);
    var SA={},r=5;
    /* section B: standardized accounts (values) */
    var keys=[["rev",L("매출액","Revenue")],["cogs",L("매출원가","COGS")],["gp",L("매출총이익","Gross profit")],["sga",L("판매비와관리비","SG&A")],["op",L("영업이익","Operating income")],["da",L("감가상각비","D&A")],["ebitda",L("EBITDA","EBITDA")],["intExp",L("이자비용","Interest expense")],["pretax",L("법인세차감전이익","Pre-tax income")],["tax",L("법인세비용","Income tax")],["ni",L("순이익 (지배)","Net income (parent)")],["eps",L("EPS","EPS")],["dps",L("DPS","DPS")],["shares",L("주식수 (백만 주)","Shares (mn)")],
      ["ta",L("자산총계","Total assets")],["ca",L("유동자산","Current assets")],["cash",L("현금성자산","Cash & equivalents")],["ar",L("매출채권","Receivables")],["inv",L("재고자산","Inventory")],["cl",L("유동부채","Current liabilities")],["ap",L("매입채무","Payables")],["tl",L("부채총계","Total liabilities")],["debt",L("총차입금","Total debt")],["eq",L("자본총계 (지배)","Equity (parent)")],["cfo",L("영업활동현금흐름","Cash from operations")],["capex",L("설비투자 (CAPEX)","Capex")],["fcf",L("잉여현금흐름 (FCF)","Free cash flow")],["divPaid",L("배당금 지급","Dividends paid")]];
    /* key metrics block first (formulas), standardized block below */
    var KM_START=6,km=[["rev",L("매출액","Revenue"),AMT],["revY",L("  성장률 (YoY)","  growth (YoY)"),GR],["op",L("영업이익","Operating income"),AMT],["opm",L("  영업이익률","  OP margin"),PCT],["ebitda",L("EBITDA","EBITDA"),AMT],["ni",L("순이익 (지배)","Net income"),AMT],["npm",L("  순이익률","  Net margin"),PCT],["eps",L("EPS ("+CUR+")","EPS ("+CUR+")"),EPSF],["epsY",L("  EPS 성장률","  EPS growth"),GR],["bps",L("BPS ("+CUR+")","BPS ("+CUR+")"),EPSF],["dps",L("DPS ("+CUR+")","DPS ("+CUR+")"),EPSF],["roe",L("ROE","ROE"),PCT],["per",L("PER (현재가 기준)","P/E (at current price)"),MX],["pbr",L("PBR","P/B"),MX],["evebitda",L("EV/EBITDA","EV/EBITDA"),MX],["fcfy",L("FCF 수익률","FCF yield"),PCT],["dy",L("배당수익률","Dividend yield"),PCT]];
    var SB_START=KM_START+km.length+4;
    sec(ws,KM_START-1,2,cEnd,L("핵심 지표","Key metrics"));
    hdr(ws,KM_START-1,2,[L("핵심 지표","Key metrics")].concat(cols),{fill:CL.navy});
    sec(ws,SB_START-1,2,cEnd,"");hdr(ws,SB_START-1,2,[L("표준 계정 (원자료 · 단위 "+UN+")","Standardized accounts ("+UN+")")].concat(cols),{fill:CL.navy2});
    keys.forEach(function(k,j){SA[k[0]]=SB_START+j});
    var PRICE_REF=q(N.px)+"!$P$8";/* defined later in price sheet */
    keys.forEach(function(k,j){var rr=SB_START+j;put(ws,rr,2,k[1],null,{font:{color:{argb:"FF"+CL.sub}}});
      cols.forEach(function(cn,i){var c=c0+i,isF=i>=nY,fi=i-nY,key=k[0],v=null,fmt=AMT;
        if(key==="eps"||key==="dps"){fmt=EPSF;v=isF?(FF[key]?FF[key][fi]:null):(AA[key]?AA[key][i]:null)}
        else if(key==="shares"){fmt='#,##0.0';v=isF?null:(AA.shares&&fin(AA.shares[i])?AA.shares[i]/1e6:null);if(isF){put(ws,rr,c,{f:"="+A(c0+nY-1,rr)},fmt);return}}
        else if(key==="gp"){var g=AA.gp&&fin(AA.gp[i])?sc(AA.gp[i]):null;if(!isF&&g==null&&AA.rev&&AA.cogs&&fin(AA.rev[i])&&fin(AA.cogs[i])){put(ws,rr,c,{f:"="+A(c,SA.rev)+"-"+A(c,SA.cogs)},fmt);return}v=isF?null:g}
        else if(key==="ebitda"){put(ws,rr,c,{f:"=IF(AND(ISNUMBER("+A(c,SA.op)+"),ISNUMBER("+A(c,SA.da)+")),"+A(c,SA.op)+"+"+A(c,SA.da)+",\"\")"},fmt);return}
        else if(key==="fcf"){put(ws,rr,c,{f:"=IF(AND(ISNUMBER("+A(c,SA.cfo)+"),ISNUMBER("+A(c,SA.capex)+")),"+A(c,SA.cfo)+"-ABS("+A(c,SA.capex)+"),\"\")"},fmt);return}
        else v=isF?(FF[key]?sc(FF[key][fi]):null):(AA[key]?sc(AA[key][i]):null);
        put(ws,rr,c,v,fmt,isF?{font:{color:{argb:"FF"+CL.steel}}}:null)});
      rowLine(ws,rr,2,cEnd,"EEF0F4")});
    /* key metrics formulas */
    var KM={};km.forEach(function(k,j){KM[k[0]]=KM_START+j});
    km.forEach(function(k,j){var rr=KM_START+j,key=k[0];put(ws,rr,2,k[1],null,{font:{bold:/^(rev|op|ni|eps)$/.test(key)}});
      cols.forEach(function(cn,i){var c=c0+i,p=c-1,isF=i>=nY,f=null,ref=function(x){return A(c,SA[x])},refp=function(x){return A(p,SA[x])};
        var nz=function(e){return "=IFERROR("+e+",\"\")"};
        switch(key){
          case"rev":f="="+ref("rev");break;case"op":f="="+ref("op");break;case"ni":f="="+ref("ni");break;case"eps":f="="+ref("eps");break;case"dps":f="=IF(ISNUMBER("+ref("dps")+"),"+ref("dps")+",\"\")";break;
          case"ebitda":f=isF?nz(ref("op")+"+"+A(c0+nY-1,SA.da)+"*"+ref("rev")+"/"+A(c0+nY-1,SA.rev)):"="+ref("ebitda");break;
          case"revY":f=i?nz(ref("rev")+"/"+refp("rev")+"-1"):null;break;
          case"epsY":f=i?nz(ref("eps")+"/"+refp("eps")+"-1"):null;break;
          case"opm":f=nz(ref("op")+"/"+ref("rev"));break;case"npm":f=nz(ref("ni")+"/"+ref("rev"));break;
          case"bps":f=isF?null:nz(ref("eq")+"*"+(U)+"/("+ref("shares")+"*1000000)");break;
          case"roe":f=isF?null:nz(ref("ni")+"/"+(i?"AVERAGE("+ref("eq")+","+refp("eq")+")":ref("eq")));break;
          case"per":f=nz(PRICE_REF+"/"+ref("eps"));break;
          case"pbr":f=isF?null:nz(PRICE_REF+"/"+A(c,KM.bps));break;
          case"evebitda":f=nz("("+PRICE_REF+"*"+A(c0+nY-1,SA.shares)+"*1000000/"+U+"+"+A(c0+nY-1,SA.debt)+"-"+A(c0+nY-1,SA.cash)+")/"+A(c,KM.ebitda));break;
          case"fcfy":f=isF?null:nz(ref("fcf")+"/("+PRICE_REF+"*"+A(c0+nY-1,SA.shares)+"*1000000/"+U+")");break;
          case"dy":f=nz(A(c,KM.dps)+"/"+PRICE_REF);break}
        if(f)put(ws,rr,c,{f:f},k[2],isF?{font:{color:{argb:"FF"+CL.steel}}}:{font:{bold:/^(rev|op|ni|eps)$/.test(key)}})});
      rowLine(ws,rr,2,cEnd,"EEF0F4")});
    for(var i2=0;i2<nF;i2++){ws.getCell(KM_START-1,c0+nY+i2).fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF"+CL.steel}}}
    ws.views=[{state:"frozen",xSplit:2,ySplit:KM_START-1,showGridLines:false}];
    note(ws,SB_START+keys.length+1,2,L("· 표준 계정은 공시 재무제표에서 같은 뜻의 줄을 자동으로 골라 옮긴 값입니다. 값을 고치면 이 파일의 모든 지표 · 차트 · 밸류에이션이 함께 바뀝니다.","· Standardized lines are auto-mapped from filings. Editing them updates every ratio, chart and valuation in this file."),{c:cEnd-2});
    /* charts on financials: revenue/OP + OPM */
    var cats=q(N.fin)+"!$"+colL(c0)+"$"+(KM_START-1)+":$"+colL(cEnd)+"$"+(KM_START-1);
    var rowRef=function(sh,rr){return q(sh)+"!$"+colL(c0)+"$"+rr+":$"+colL(cEnd)+"$"+rr};
    var cacheRow=function(arrFn){return cols.map(function(_,i){return arrFn(i)})};
    var revC=cacheRow(function(i){return i<nY?sc(AA.rev&&AA.rev[i]):sc(FF.rev&&FF.rev[i-nY])}),opC=cacheRow(function(i){return i<nY?sc(AA.op&&AA.op[i]):sc(FF.op&&FF.op[i-nY])}),opmC=revC.map(function(v,i){return fin(v)&&fin(opC[i])&&v?opC[i]/v:null});
    var fPts=[];for(var k3=0;k3<nF;k3++)fPts.push({i:nY+k3,color:"#9AA3B5"});
    charts.push({sheet:N.fin,at:{c0:cEnd+1,r0:4,c1:cEnd+9,r1:22},spec:{kind:"combo",title:L("매출 · 영업이익 · 영업이익률","Revenue · OP · OP margin"),series:[
      {name:L("매출액","Revenue"),cat:cats,catCache:cols,val:rowRef(N.fin,KM.rev),valCache:revC,color:"#1F2A5C",points:fPts.map(function(p){return{i:p.i,color:"#7D8BB5"}})},
      {name:L("영업이익","OP"),cat:cats,catCache:cols,val:rowRef(N.fin,KM.op),valCache:opC,color:"#4F74A8",points:fPts.map(function(p){return{i:p.i,color:"#B7C6DD"}})},
      {name:L("영업이익률 (우)","OP margin (R)"),type:"line",cat:cats,catCache:cols,val:rowRef(N.fin,KM.opm),valCache:opmC,color:"#C8102E",marker:1,width:2}],y1:{fmt:"#,##0"},y2:{fmt:"0%"}}});
    var epsC=cacheRow(function(i){return i<nY?(AA.eps&&AA.eps[i]):(FF.eps&&FF.eps[i-nY])}),roeC=cols.map(function(){return null});
    charts.push({sheet:N.fin,at:{c0:cEnd+1,r0:23,c1:cEnd+9,r1:40},spec:{kind:"combo",title:L("EPS · ROE","EPS · ROE"),series:[
      {name:"EPS",cat:cats,catCache:cols,val:rowRef(N.fin,KM.eps),valCache:epsC,color:"#33427A",points:fPts},
      {name:L("ROE (우)","ROE (R)"),type:"line",cat:cats,catCache:cols,val:rowRef(N.fin,KM.roe),valCache:roeC,color:"#16766D",marker:1}],y1:{fmt:KR?"#,##0":"#,##0.0"},y2:{fmt:"0%"}}});
    var LC=c0+nY-1;/* last actual column */
    var FR=function(key,c){return q(N.fin)+"!"+A(c||LC,SA[key],true)};

    /* =================== 주가·트레이딩 (Price & Trading) =================== */
    ws=W.px;title(ws,meta.name+" "+L("주가 · 트레이딩 지표","Price & trading metrics"),L("일간 종가 · 지수: ","Daily close · index: ")+(px.iname||"")+L("  ·  수익률은 마지막 종가 기준","  ·  returns as of last close"),16);
    [12,11,11,9,9,9,9,11,9,8,8,7,3,30,14,2].forEach(function(w,i){ws.getColumn(2+i).width=w});
    var PH=6,P0=7,n=px.d.length,PN=P0+n-1;
    hdr(ws,PH,2,[L("날짜","Date"),L("종가","Close"),px.iname||L("지수","Index"),L("종목 (=100)","Stock (=100)"),L("지수 (=100)","Index (=100)"),L("종목 일수익","Stock ret"),L("지수 일수익","Index ret"),L("전고점","Running high"),L("낙폭","Drawdown"),L("상승폭","Gain"),L("하락폭","Loss"),L("월","Month")],{center:true,size:9});
    for(var t=0;t<n;t++){var rr=P0+t;ws.getCell(rr,2).value=new Date(px.d[t]+"T00:00:00Z");ws.getCell(rr,2).numFmt=DT;ws.getCell(rr,3).value=px.s[t];ws.getCell(rr,3).numFmt=PX;ws.getCell(rr,4).value=fin(px.i[t])?px.i[t]:null;ws.getCell(rr,4).numFmt="#,##0.00";
      ws.getCell(rr,5).value={formula:"C"+rr+"/C$"+P0+"*100"};ws.getCell(rr,6).value={formula:"IF(ISNUMBER(D"+rr+"),D"+rr+"/D$"+P0+"*100,NA())"};
      if(t){ws.getCell(rr,7).value={formula:"C"+rr+"/C"+(rr-1)+"-1"};ws.getCell(rr,8).value={formula:"IFERROR(D"+rr+"/D"+(rr-1)+"-1,\"\")"};ws.getCell(rr,11).value={formula:"MAX(C"+rr+"-C"+(rr-1)+",0)"};ws.getCell(rr,12).value={formula:"MAX(C"+(rr-1)+"-C"+rr+",0)"}}
      ws.getCell(rr,13).value=String(px.d[t]).slice(2,7).replace("-",".");ws.getCell(rr,13).font=font({size:8,color:{argb:"FF"+CL.sub}});ws.getCell(rr,9).value={formula:t?"MAX(I"+(rr-1)+",C"+rr+")":"C"+rr};ws.getCell(rr,10).value={formula:"C"+rr+"/I"+rr+"-1"};
      [5,6].forEach(function(c){ws.getCell(rr,c).numFmt="0.0"});[7,8,10].forEach(function(c){ws.getCell(rr,c).numFmt='0.00%;-0.00%'});ws.getCell(rr,9).numFmt=PX;[11,12].forEach(function(c){ws.getCell(rr,c).numFmt=PX});
      for(var c=2;c<=12;c++){ws.getCell(rr,c).font=font({size:9})}}
    ws.views=[{state:"frozen",xSplit:0,ySplit:PH,showGridLines:false}];
    /* stats block */
    var SC=15,SV=16,sr=6,PS={};
    var Bc="B$"+P0+":B$"+PN,Cc="C$"+P0+":C$"+PN,Dc="D$"+P0+":D$"+PN;
    var back=function(days){return "LOOKUP(B$"+PN+"-"+days+","+Bc+","+Cc+")"},backI=function(days){return "LOOKUP(B$"+PN+"-"+days+","+Bc+","+Dc+")"};
    var y1=Math.max(P0+1,PN-251),y1r=function(col){return col+y1+":"+col+PN};
    hdr(ws,sr,SC,[L("지표","Metric"),L("값","Value")],{center:false});sr++;
    var stat=function(key,label,f,fmt,st){PS[key]=sr;put(ws,sr,SC,label,null,{font:{color:{argb:"FF"+CL.ink}}});put(ws,sr,SV,{f:f},fmt,st);rowLine(ws,sr,SC,SV,"EEF0F4");sr++};
    var secS=function(t){sec(ws,sr,SC,SV,t);sr++};
    secS(L("가격","Price"));
    stat("date",L("기준일","As of"),"=B"+PN,DT);stat("price",L("현재가 ("+CUR+")","Last ("+CUR+")"),"=C"+PN,PX,{font:{bold:true}});
    stat("hi",L("52주 최고","52w high"),"=MAX("+y1r("C")+")",PX);stat("lo",L("52주 최저","52w low"),"=MIN("+y1r("C")+")",PX);
    stat("pos",L("52주 범위 내 위치","Position in 52w range"),"=IFERROR((P"+PS.price+"-P"+PS.lo+")/(P"+PS.hi+"-P"+PS.lo+"),\"\")",PCT);
    stat("offhi",L("고점 대비","vs 52w high"),"=P"+PS.price+"/P"+PS.hi+"-1",GR);
    secS(L("수익률 (절대 · 상대)","Returns (abs · rel)"));
    [["r1m","1M",30],["r3m","3M",91],["r6m","6M",182],["r12m","12M",365]].forEach(function(x){stat(x[0],L("절대 ","Abs ")+x[1],"=IFERROR(C$"+PN+"/"+back(x[2])+"-1,\"\")",GR);PS[x[0]+"i"]=0;stat(x[0]+"x",L("상대 ","Rel ")+x[1]+" (%p)","=IFERROR(P"+PS[x[0]]+"-(D$"+PN+"/"+backI(x[2])+"-1),\"\")",GR)});
    stat("ytd","YTD","=IFERROR(C$"+PN+"/LOOKUP(DATE(YEAR(B$"+PN+")-1,12,31),"+Bc+","+Cc+")-1,\"\")",GR);
    stat("idx12",(px.iname||L("지수","Index"))+" 12M","=IFERROR(D$"+PN+"/"+backI(365)+"-1,\"\")",GR);
    secS(L("리스크 (최근 1년)","Risk (1Y)"));
    stat("vol",L("연 변동성","Annualized vol"),"=STDEV("+y1r("G")+")*SQRT(252)",PCT);
    stat("beta",L("베타 (vs 지수)","Beta (vs index)"),"=IFERROR(SLOPE("+y1r("G")+","+y1r("H")+"),\"\")",NUM2);
    stat("corr",L("상관계수","Correlation"),"=IFERROR(CORREL("+y1r("G")+","+y1r("H")+"),\"\")",NUM2);
    stat("mdd",L("최대 낙폭 (전체 기간)","Max drawdown (all)"),"=MIN(J"+P0+":J"+PN+")",GR);
    stat("rf",L("무위험수익률 (입력)","Risk-free rate (input)"),"="+(KR?0.03:0.042),PCT,inp());
    stat("sharpe",L("샤프 지수","Sharpe ratio"),"=IFERROR((P"+PS.r12m+"-P"+PS.rf+")/P"+PS.vol+",\"\")",NUM2);
    stat("alpha",L("젠센 알파 (12M)","Jensen alpha (12M)"),"=IFERROR(P"+PS.r12m+"-(P"+PS.rf+"+P"+PS.beta+"*(P"+PS.idx12+"-P"+PS.rf+")),\"\")",GR);
    secS(L("추세 · 모멘텀","Trend · momentum"));
    stat("ma50",L("50일 이동평균","50D MA"),"=AVERAGE(C"+Math.max(P0,PN-49)+":C"+PN+")",PX);stat("ma200",L("200일 이동평균","200D MA"),"=AVERAGE(C"+Math.max(P0,PN-199)+":C"+PN+")",PX);
    stat("gap50",L("50일선 이격도","vs 50D MA"),"=P"+PS.price+"/P"+PS.ma50+"-1",GR);stat("gap200",L("200일선 이격도","vs 200D MA"),"=P"+PS.price+"/P"+PS.ma200+"-1",GR);
    stat("cross",L("50/200일선 상태","50/200 cross"),"=IF(P"+PS.ma50+">P"+PS.ma200+",\""+L("골든 (50>200)","Golden (50>200)")+"\",\""+L("데드 (50<200)","Death (50<200)")+"\")",null);
    stat("mom",L("12-1 모멘텀","12-1M momentum"),"=IFERROR("+back(30)+"/"+back(365)+"-1,\"\")",GR);
    stat("rsi",L("RSI (14일)","RSI (14D)"),"=IFERROR(100-100/(1+AVERAGE(K"+(PN-13)+":K"+PN+")/AVERAGE(L"+(PN-13)+":L"+PN+")),\"\")","0.0");
    stat("rsiz",L("  RSI 구간","  RSI zone"),"=IF(P"+PS.rsi+"=\"\",\"\",IF(P"+PS.rsi+">=70,\""+L("과매수","Overbought")+"\",IF(P"+PS.rsi+"<=30,\""+L("과매도","Oversold")+"\",\""+L("중립","Neutral")+"\")))",null);
    ws.getColumn(SV).alignment={horizontal:"right"};
    note(ws,sr+1,SC,L("· 상대 = 종목 수익률 - 지수 수익률 (%p) · 변동성 · 베타 · 상관은 최근 252거래일 일간 수익률로 계산 · RSI는 단순 평균 방식","· Relative = stock − index (pp). Vol/beta/corr use last 252 daily returns. RSI uses simple averages."),{r:2,c:1});
    if(PS.price!==8){/* keep PRICE_REF consistent */}
    var lastN=Math.min(n,260),pr0=PN-lastN+1;
    charts.push({sheet:N.px,at:{c0:SC-1,r0:sr+4,c1:SC+7,r1:sr+24},spec:{kind:"line",title:L("최근 1년 · 종목 vs ","1Y · stock vs ")+(px.iname||""),catNum:1,series:[
      {name:meta.ticker||meta.name,type:"line",cat:q(N.px)+"!$M$"+pr0+":$M$"+PN,val:q(N.px)+"!$C$"+pr0+":$C$"+PN,color:"#1F2A5C",width:1.75},
    ],catFmt:"yy.mm",skip:Math.max(1,Math.round(lastN/6)),y1:{fmt:PX}}});
    /* rebased chart (1Y) */
    charts.push({sheet:N.px,at:{c0:SC-1,r0:sr+25,c1:SC+7,r1:sr+45},spec:{kind:"line",title:L("최근 1년 · 기간 시작 = 100","1Y · rebased = 100"),series:[
      {name:meta.ticker||meta.name,type:"line",cat:q(N.px)+"!$M$"+pr0+":$M$"+PN,val:q(N.px)+"!$E$"+pr0+":$E$"+PN,color:"#1F2A5C",width:1.75},
      {name:px.iname||L("지수","Index"),type:"line",cat:q(N.px)+"!$M$"+pr0+":$M$"+PN,val:q(N.px)+"!$F$"+pr0+":$F$"+PN,color:"#9AA3B5",width:1.5}],catFmt:"yy.mm",skip:Math.max(1,Math.round(lastN/6)),y1:{fmt:"0"}}});
    var PXR=function(k){return q(N.px)+"!$P$"+PS[k]};
    /* fix price ref used in financials */
    PRICE_REF=PXR("price");
    /* rewrite financial formulas that used placeholder P8 */
    if(PS.price!==8){W.fin.eachRow(function(row){row.eachCell(function(cell){var v=cell.value;if(v&&v.formula&&v.formula.indexOf(q(N.px)+"!$P$8")>=0){cell.value={formula:v.formula.split(q(N.px)+"!$P$8").join(PRICE_REF)}}})})}

    /* =================== 추정 모델 (Model) =================== */
    ws=W.mod;var MC0=3,mcols=[Y[lastI]+"A"].concat(["F1","F2","F3"].map(function(x,i){var y=parseInt(Y[lastI],10);return isFinite(y)?(y+i+1)+"E":x}));
    title(ws,meta.name+" "+L("추정 모델 · 시나리오","Forecast model · scenarios"),L("단위: ","Unit: ")+UN+L("  ·  파란 칸을 바꾸면 손익 · FCF · 목표주가가 수식으로 따라 바뀝니다","  ·  edit blue cells; P&L, FCF and target price follow by formula"),12);
    ws.getColumn(2).width=34;for(var i3=0;i3<4;i3++)ws.getColumn(MC0+i3).width=13;ws.getColumn(7).width=3;ws.getColumn(8).width=40;
    put(ws,5,2,L("시나리오 선택","Scenario"),null,{font:{bold:true}});var SCN=put(ws,5,3,L("기본","Base"),null,inp({size:11}));SCN.alignment={horizontal:"center"};
    ws.getCell(5,3).dataValidation={type:"list",allowBlank:false,formulae:['"'+[L("낙관","Bull"),L("기본","Base"),L("비관","Bear")].join(",")+'"']};
    note(ws,5,4,L("← 낙관 · 기본 · 비관 중 고르기","← pick Bull · Base · Bear"));
    var MI=function(i){return MC0+i};
    var last=function(key){return AA[key]?AA[key][lastI]:null};
    var lr=last("rev"),lop=last("op");
    var g0=(function(){if(FF.rev&&fin(FF.rev[0])&&fin(lr)&&lr)return FF.rev[0]/lr-1;var a=AA.rev||[];var b=a[Math.max(0,lastI-3)];if(fin(b)&&b>0&&fin(lr))return Math.pow(lr/b,1/Math.min(3,lastI||1))-1;return .05})();
    var g1=(function(){if(FF.rev&&fin(FF.rev[1])&&fin(FF.rev[0])&&FF.rev[0])return FF.rev[1]/FF.rev[0]-1;return g0*.8})();
    var m0=(function(){if(FF.op&&FF.rev&&fin(FF.op[0])&&fin(FF.rev[0])&&FF.rev[0])return FF.op[0]/FF.rev[0];return fin(lop)&&lr?lop/lr:.1})();
    var m1=(function(){if(FF.op&&FF.rev&&fin(FF.op[1])&&fin(FF.rev[1])&&FF.rev[1])return FF.op[1]/FF.rev[1];return m0})();
    g0=clip(g0,-.3,.6);g1=clip(g1,-.3,.6);m0=clip(m0,-.2,.7);m1=clip(m1,-.2,.7);
    var da0=fin(last("da"))&&lr?last("da")/lr:.05,no0=fin(last("pretax"))&&fin(lop)&&lr?(last("pretax")-lop)/lr:0,tx0=fin(last("tax"))&&fin(last("pretax"))&&last("pretax")>0?clip(last("tax")/last("pretax"),.05,.35):(KR?.22:.18),cx0=fin(last("capex"))&&lr?Math.abs(last("capex"))/lr:.06,nwc0=lr?((last("ar")||0)+(last("inv")||0)-(last("ap")||0))/lr:.1;
    da0=clip(da0,0,.4);no0=clip(no0,-.2,.2);cx0=clip(cx0,0,.6);nwc0=clip(nwc0,-.5,.8);
    var mr=7,MD={};
    hdr(ws,mr,2,[L("동인 (Driver)","Drivers")].concat(mcols),{});mr++;
    var drv=function(key,label,base,step,fmt){sec(ws,mr,2,MI(3),label);mr++;var rows={};[[L("낙관","Bull"),step],[L("기본","Base"),0],[L("비관","Bear"),-step]].forEach(function(s,si){rows[si]=mr;put(ws,mr,2,"  "+s[0],null,{font:{color:{argb:"FF"+CL.sub}}});for(var i=1;i<=3;i++){var b=Array.isArray(base)?base[i-1]:base;put(ws,mr,MI(i),fin(b)?b+s[1]:null,fmt,inp())}mr++});
      MD[key]=mr;put(ws,mr,2,L("  적용값","  Applied"),null,{font:{bold:true}});for(var i=1;i<=3;i++){put(ws,mr,MI(i),{f:"=CHOOSE(MATCH($C$5,{\""+[L("낙관","Bull"),L("기본","Base"),L("비관","Bear")].join("\",\"")+"\"},0),"+A(MI(i),rows[0])+","+A(MI(i),rows[1])+","+A(MI(i),rows[2])+")"},fmt,{font:{bold:true}})}rowLine(ws,mr,2,MI(3),CL.line);mr++};
    drv("g",L("매출 성장률","Revenue growth"),[g0,g1,g1*.85],.05,GR);
    drv("m",L("영업이익률","Operating margin"),[m0,m1,m1],.02,PCT);
    drv("da",L("감가상각비 / 매출","D&A / revenue"),da0,0,PCT);
    drv("no",L("영업외손익 / 매출","Non-operating / revenue"),no0,0,PCT);
    drv("tx",L("법인세율","Tax rate"),tx0,0,PCT);
    drv("cx",L("CAPEX / 매출","Capex / revenue"),cx0,.01,PCT);
    drv("nwc",L("순운전자본 / 매출","NWC / revenue"),nwc0,0,PCT);
    mr++;hdr(ws,mr,2,[L("추정 손익 · 현금흐름 ("+UN+")","Projected P&L · cash flow ("+UN+")")].concat(mcols),{fill:CL.teal});mr++;
    var MO={};var orow=function(key,label,fBase,fProj,fmt,bold){MO[key]=mr;put(ws,mr,2,label,null,{font:{bold:!!bold}});put(ws,mr,MI(0),fBase?{f:fBase}:null,fmt,{font:{color:{argb:"FF"+CL.sub},bold:!!bold}});for(var i=1;i<=3;i++){var f=fProj(MI(i),MI(i-1));if(f)put(ws,mr,MI(i),{f:f},fmt,{font:{bold:!!bold}})}rowLine(ws,mr,2,MI(3),"EEF0F4");mr++};
    var md=function(k,c){return A(c,MD[k])};
    orow("rev",L("매출액","Revenue"),"="+FR("rev"),function(c,p){return "="+A(p,MO.rev)+"*(1+"+md("g",c)+")"},AMT,1);
    orow("revY",L("  YoY","  YoY"),null,function(c,p){return "=IFERROR("+A(c,MO.rev)+"/"+A(p,MO.rev)+"-1,\"\")"},GR);
    orow("op",L("영업이익","Operating income"),"="+FR("op"),function(c){return "="+A(c,MO.rev)+"*"+md("m",c)},AMT,1);
    orow("opm",L("  영업이익률","  OP margin"),"=IFERROR("+A(MI(0),MO.op)+"/"+A(MI(0),MO.rev)+",\"\")",function(c){return "=IFERROR("+A(c,MO.op)+"/"+A(c,MO.rev)+",\"\")"},PCT);
    orow("da",L("감가상각비","D&A"),"="+FR("da"),function(c){return "="+A(c,MO.rev)+"*"+md("da",c)},AMT);
    orow("ebitda","EBITDA","=IFERROR("+A(MI(0),MO.op)+"+"+A(MI(0),MO.da)+",\"\")",function(c){return "="+A(c,MO.op)+"+"+A(c,MO.da)},AMT,1);
    orow("pretax",L("세전이익","Pre-tax income"),"="+FR("pretax"),function(c){return "="+A(c,MO.op)+"+"+A(c,MO.rev)+"*"+md("no",c)},AMT);
    orow("ni",L("순이익","Net income"),"="+FR("ni"),function(c){return "="+A(c,MO.pretax)+"*(1-"+md("tx",c)+")"},AMT,1);
    orow("eps",L("EPS ("+CUR+")","EPS ("+CUR+")"),"="+FR("eps"),function(c){return "=IFERROR("+A(c,MO.ni)+"*"+U+"/("+FR("shares")+"*1000000),\"\")"},EPSF,1);
    orow("epsY",L("  EPS 성장률","  EPS growth"),null,function(c,p){return "=IFERROR("+A(c,MO.eps)+"/"+A(p,MO.eps)+"-1,\"\")"},GR);
    orow("nwc",L("순운전자본","Net working capital"),"=IFERROR("+FR("ar")+"+"+FR("inv")+"-"+FR("ap")+",\"\")",function(c){return "="+A(c,MO.rev)+"*"+md("nwc",c)},AMT);
    orow("capex","CAPEX","=ABS("+FR("capex")+")",function(c){return "="+A(c,MO.rev)+"*"+md("cx",c)},AMT);
    orow("fcff",L("FCFF (기업 잉여현금흐름)","FCFF"),null,function(c,p){return "="+A(c,MO.op)+"*(1-"+md("tx",c)+")+"+A(c,MO.da)+"-"+A(c,MO.capex)+"-("+A(c,MO.nwc)+"-N("+A(p,MO.nwc)+"))"},AMT,1);
    mr++;hdr(ws,mr,2,[L("컨센서스와 비교","vs consensus")].concat(mcols),{fill:CL.mist});mr++;
    var MCn={};[["rev",L("컨센서스 매출","Consensus revenue")],["op",L("컨센서스 영업이익","Consensus OP")],["eps",L("컨센서스 EPS","Consensus EPS")]].forEach(function(x){MCn[x[0]]=mr;put(ws,mr,2,x[1]);for(var i=1;i<=3;i++){var v=FF[x[0]]?FF[x[0]][i-1]:null;put(ws,mr,MI(i),x[0]==="eps"?v:sc(v),x[0]==="eps"?EPSF:AMT,{font:{color:{argb:"FF"+CL.steel}}})}mr++;
      put(ws,mr,2,L("  추정 vs 컨센서스","  model vs consensus"),null,{font:{color:{argb:"FF"+CL.sub}}});for(var i4=1;i4<=3;i4++)put(ws,mr,MI(i4),{f:"=IFERROR("+A(MI(i4),MO[x[0]])+"/"+A(MI(i4),MCn[x[0]])+"-1,\"\")"},GR);rowLine(ws,mr,2,MI(3),"EEF0F4");mr++});
    ws.views=[{state:"frozen",xSplit:2,ySplit:7,showGridLines:false}];
    var mcat=q(N.mod)+"!$C$7:$F$7",mrow=function(rr){return q(N.mod)+"!$C$"+rr+":$F$"+rr};
    charts.push({sheet:N.mod,at:{c0:7,r0:6,c1:15,r1:24},spec:{kind:"combo",title:L("추정 매출 · 영업이익률 (선택 시나리오)","Projected revenue · OP margin (selected scenario)"),series:[
      {name:L("매출액","Revenue"),cat:mcat,catCache:mcols,val:mrow(MO.rev),color:"#1F2A5C",points:[{i:1,color:"#4F74A8"},{i:2,color:"#4F74A8"},{i:3,color:"#4F74A8"}]},
      {name:L("영업이익률 (우)","OP margin (R)"),type:"line",cat:mcat,catCache:mcols,val:mrow(MO.opm),color:"#C8102E",marker:1}],y2:{fmt:"0%"}}});
    charts.push({sheet:N.mod,at:{c0:7,r0:25,c1:15,r1:42},spec:{kind:"bar",title:L("FCFF 추정","Projected FCFF"),series:[{name:"FCFF",cat:mcat,catCache:mcols,val:mrow(MO.fcff),color:"#16766D",labels:1,labelFmt:"#,##0"}],legend:false}});
    var MR=function(key,i){return q(N.mod)+"!"+A(MI(i),MO[key],true)};

    /* =================== 피어 비교 (Comps) =================== */
    ws=W.cmp;var P=(D.peers||[]).slice(0,14),selfRow=null;
    title(ws,meta.name+" "+L("피어 비교 (Trading comps)","Trading comps"),L("시가총액 단위: 각 기업 상장 통화 기준 십억 (현지 통화)","Market cap: billions, local currency")+L("  ·  평균 · 중앙값 · 분위수는 대상 기업을 뺀 피어만으로 계산","  ·  stats exclude the target company"),15);
    var CC=[[L("기업","Company"),"n",null,20],[L("티커","Ticker"),"tk",null,10],[L("시가총액","Mkt cap"),"mcap",'#,##0.0',10],["PER","per",MX,8],[L("선행 PER","Fwd P/E"),"fper",MX,9],["PBR","pbr",MX,8],["EV/EBITDA","evEbitda",MX,10],[L("EV/매출","EV/Sales"),"evSales",MX,9],[L("영업이익률","OP margin"),"opm",PCT,10],[L("순이익률","Net margin"),"npm",PCT,10],["ROE","roe",PCT,8],[L("매출 성장","Rev growth"),"revg",GR,10],[L("EPS 성장","EPS growth"),"epsg",GR,10],[L("배당수익률","Div yield"),"dy",PCT,10]];
    CC.forEach(function(c,i){ws.getColumn(2+i).width=c[3]});
    var CH=5;hdr(ws,CH,2,CC.map(function(c){return c[0]}),{center:true,h:30});
    var cr=CH+1,peerRows=[];
    P.forEach(function(p){var isSelf=!!p.self;CC.forEach(function(c,i){var v=p[c[1]];if(c[1]==="mcap"&&fin(v))v=v/1e9;put(ws,cr,2+i,v,c[2],isSelf?{font:{bold:true,color:{argb:"FF"+CL.navy}},fill:CL.band}:null)});if(isSelf)selfRow=cr;else peerRows.push(cr);rowLine(ws,cr,2,1+CC.length,"EEF0F4");cr++});
    if(!P.length){note(ws,cr,2,L("피어 자료가 없습니다. 터미널 딥다이브 › 컴스에서 피어를 불러온 뒤 다시 받으면 채워집니다.","No peers loaded. Load comps in the terminal and export again."),{c:8});cr++}
    var pr1=peerRows.length?peerRows[0]:CH+1,pr2=peerRows.length?peerRows[peerRows.length-1]:CH+1;
    var peerRange=function(i){return peerRows.length?A(2+i,pr1,true)+":"+A(2+i,pr2,true):null};
    cr++;var CST={};
    [["avg",L("평균","Mean"),"AVERAGE"],["med",L("중앙값","Median"),"MEDIAN"],["q3",L("상위 25%","75th pct"),"Q3"],["q1",L("하위 25%","25th pct"),"Q1"],["hi",L("최고","High"),"MAX"],["lo",L("최저","Low"),"MIN"]].forEach(function(s){CST[s[0]]=cr;put(ws,cr,2,s[1],null,{font:{bold:true}});
      CC.forEach(function(c,i){if(i<3&&c[1]!=="mcap")return;var rg=peerRange(i);if(!rg)return;var f=s[2]==="Q3"?"QUARTILE("+rg+",3)":s[2]==="Q1"?"QUARTILE("+rg+",1)":s[2]+"("+rg+")";put(ws,cr,2+i,{f:"=IFERROR("+f+",\"\")"},c[2],{font:{bold:s[0]==="med"},fill:s[0]==="med"?CL.band:null})});rowLine(ws,cr,2,1+CC.length,CL.line);cr++});
    if(selfRow){put(ws,cr,2,L("대상 기업 백분위","Target percentile"),null,{font:{bold:true,color:{argb:"FF"+CL.navy}}});CC.forEach(function(c,i){if(i<3)return;var rg=peerRange(i);if(!rg)return;put(ws,cr,2+i,{f:"=IFERROR(PERCENTRANK("+rg+","+A(2+i,selfRow)+"),\"\")"},"0%")});CST.pct=cr;cr++}
    note(ws,cr+1,2,L("· 백분위 = 피어 중 대상 기업보다 낮은 비율 (배수는 낮을수록 저평가, 이익률 · 성장은 높을수록 우수)","· Percentile = share of peers below the target (lower multiples = cheaper; higher margins/growth = better)"),{c:10});
    /* weighted target PER block (sample style) */
    var wr=cr+4;sec(ws,wr,2,8,L("가중 Target PER (사업부 · 피어그룹별 비중 입력)","Weighted target P/E (enter weights by segment / peer group)"));wr++;
    hdr(ws,wr,2,[L("사업부 · 피어그룹","Segment / peer group"),L("매출 비중","Weight"),L("적용 PER","Applied P/E"),L("가중 PER","Weighted")],{center:true});wr++;
    var WP0=wr;var segs=(D.seg&&D.seg.seg||[]).slice(0,5),tot=segs.reduce(function(s,x){return s+(x.v||0)},0);
    for(var w5=0;w5<5;w5++){var sg=segs[w5];put(ws,wr,2,sg?sg.n:(w5===0?L("주력 사업","Core business"):""),null,inp({bold:false}));put(ws,wr,3,sg&&tot?sg.v/tot:(w5===0?1:null),PCT,inp());put(ws,wr,4,{f:w5===0||sg?"=IFERROR("+A(PK==="fper"?6:5,CST.med||CH+1,true)+",\"\")":"=\"\""},MX,inp());put(ws,wr,5,{f:"=IFERROR(C"+wr+"*D"+wr+",\"\")"},MX);wr++}
    put(ws,wr,2,L("가중 Target PER","Weighted target P/E"),null,{font:{bold:true}});var WPR=wr;put(ws,wr,3,{f:"=SUM(C"+WP0+":C"+(wr-1)+")"},PCT,{font:{bold:true}});put(ws,wr,5,{f:"=IFERROR(SUMPRODUCT(C"+WP0+":C"+(wr-1)+",D"+WP0+":D"+(wr-1)+")/C"+wr+",\"\")"},MX,{font:{bold:true,color:{argb:"FF"+CL.navy}},fill:CL.band});rowLine(ws,wr,2,5,CL.navy);
    note(ws,wr+1,2,L("· 기본값: 비중 = 사업부 매출 비중 (미국 상장사), 적용 PER = 피어 선행 PER 중앙값. 직접 바꿔 쓰세요.","· Defaults: weights = segment revenue mix (US filers), P/E = peer median forward P/E."),{c:6});
    ws.views=[{state:"frozen",xSplit:2,ySplit:CH,showGridLines:false}];
    if(P.length){var useF=P.some(function(p){return fin(p.fper)}),mk2=useF?"fper":"per",ci=CC.findIndex(function(c){return c[1]===mk2}),rr0=CH+1,rr1=CH+P.length;
      var catR=q(N.cmp)+"!$B$"+rr0+":$B$"+rr1,pts=[];P.forEach(function(p,i){if(p.self)pts.push({i:i,color:"#C8102E"})});
      charts.push({sheet:N.cmp,at:{c0:CC.length+2,r0:4,c1:CC.length+10,r1:22},spec:{kind:"barH",title:(useF?L("선행 PER 비교","Forward P/E"):L("PER 비교","P/E"))+L(" (빨강 = 대상)"," (red = target)"),series:[{name:useF?L("선행 PER","Fwd P/E"):"PER",cat:catR,catCache:P.map(function(p){return p.n}),val:q(N.cmp)+"!$"+colL(2+ci)+"$"+rr0+":$"+colL(2+ci)+"$"+rr1,valCache:P.map(function(p){return p[mk2]}),color:"#9AA3B5",points:pts,labels:1,labelFmt:'0.0"x"'}],legend:false,y1:{fmt:'0"x"'}}});
      var oi=CC.findIndex(function(c){return c[1]==="opm"});
      charts.push({sheet:N.cmp,at:{c0:CC.length+2,r0:23,c1:CC.length+10,r1:41},spec:{kind:"barH",title:L("영업이익률 비교","Operating margin"),series:[{name:L("영업이익률","OP margin"),cat:catR,catCache:P.map(function(p){return p.n}),val:q(N.cmp)+"!$"+colL(2+oi)+"$"+rr0+":$"+colL(2+oi)+"$"+rr1,valCache:P.map(function(p){return p.opm}),color:"#4F74A8",points:pts,labels:1,labelFmt:"0%"}],legend:false,y1:{fmt:"0%"}}});
    }
    var PK=P.some(function(p){return !p.self&&fin(p.fper)})?"fper":"per";
    var CS=function(stat,key){if(key==="fper")key=PK;var i=CC.findIndex(function(c){return c[1]===key});return q(N.cmp)+"!"+A(2+i,CST[stat]||CH+1,true)};

    /* =================== 밸류에이션 =================== */
    ws=W.val;title(ws,meta.name+" "+L("밸류에이션 · 목표주가","Valuation · target price"),L("파란 칸은 입력값  ·  가격 단위: ","Blue = inputs  ·  prices in ")+CUR+L("  ·  금액 단위: ","  ·  amounts in ")+UN,14);
    [30,14,14,14,14,14,3,30,12,12,12,12,12].forEach(function(w,i){ws.getColumn(2+i).width=w});
    var vr=5,V={};
    var vrow=function(key,label,val,fmt,st){V[key]=vr;put(ws,vr,2,label);put(ws,vr,3,val,fmt,st);rowLine(ws,vr,2,3,"EEF0F4");vr++};
    sec(ws,vr,2,3,L("기본 입력","Base inputs"));vr++;
    vrow("px",L("현재가","Current price"),{f:"="+PXR("price")},PX,{font:{bold:true}});
    vrow("sh",L("주식수 (백만 주)","Shares (mn)"),{f:"="+FR("shares")},'#,##0.0');
    vrow("mcap",L("시가총액","Market cap"),{f:"=C"+V.px+"*C"+V.sh+"*1000000/"+U},AMT);
    vrow("nd",L("순차입금 (차입금 - 현금)","Net debt"),{f:"=N("+FR("debt")+")-N("+FR("cash")+")"},AMT);
    vrow("ev","EV",{f:"=C"+V.mcap+"+C"+V.nd},AMT);
    var basisList=FY.length?FY:[Y[lastI]];
    vrow("basis",L("EPS 기준 연도 (선택)","EPS basis year (pick)"),basisList[0],null,inp());ws.getCell(V.basis,3).dataValidation={type:"list",allowBlank:false,formulae:['"'+cols.join(",")+'"']};ws.getCell(V.basis,3).alignment={horizontal:"center"};
    vrow("eps",L("기준 EPS","Basis EPS"),{f:"=IFERROR(INDEX("+q(N.fin)+"!$"+colL(c0)+"$"+SA.eps+":$"+colL(cEnd)+"$"+SA.eps+",MATCH(C"+V.basis+","+q(N.fin)+"!$"+colL(c0)+"$"+(KM_START-1)+":$"+colL(cEnd)+"$"+(KM_START-1)+",0)),\"\")"},EPSF);
    vrow("bps",L("BPS (최근 결산)","BPS (latest)"),{f:"="+q(N.fin)+"!"+A(LC,KM.bps,true)},EPSF);
    vrow("ebitda",L("EBITDA (추정 F1)","EBITDA (F1 model)"),{f:"="+MR("ebitda",1)},AMT);
    vrow("rev",L("매출 (추정 F1)","Revenue (F1 model)"),{f:"="+MR("rev",1)},AMT);
    vr++;sec(ws,vr,2,3,L("목표주가 (PER 방식)","Target price (P/E)"));vr++;
    var hasPeerPer=P.some(function(p){return !p.self&&(fin(p.fper)||fin(p.per))});
    vrow("tper",L("Target PER (배)","Target P/E (x)"),hasPeerPer?{f:"=IFERROR("+q(N.cmp)+"!$E$"+WPR+","+(D.tgt&&fin(D.tgt.per)?D.tgt.per:15)+")"}:(D.tgt&&fin(D.tgt.per)?D.tgt.per:15),MX,inp({size:11}));
    vrow("tp",L("목표주가","Target price"),{f:"=ROUND(C"+V.tper+"*C"+V.eps+","+(KR?-2:1)+")"},PX,{font:{bold:true,size:12,color:{argb:"FF"+CL.navy}},fill:CL.band});
    vrow("up",L("상승여력","Upside"),{f:"=IFERROR(C"+V.tp+"/C"+V.px+"-1,\"\")"},GR,{font:{bold:true}});
    vrow("rating",L("투자의견 (자동)","Rating (auto)"),{f:"=IF(C"+V.up+"=\"\",\"\",IF(C"+V.up+">=0.15,\""+L("매수","Buy")+"\",IF(C"+V.up+">=-0.05,\""+L("중립","Hold")+"\",\""+L("매도","Sell")+"\")))"},null,{font:{bold:true,color:{argb:"FF"+CL.up}}});
    vrow("iper",L("현재 주가의 내재 PER","Implied P/E at current price"),{f:"=IFERROR(C"+V.px+"/C"+V.eps+",\"\")"},MX);
    note(ws,vr,2,L("· 투자의견 기준: 상승여력 15% 이상 매수 · -5%~15% 중립 · -5% 미만 매도","· Rating: ≥15% Buy · -5%~15% Hold · <-5% Sell"),{c:1});vr+=2;
    /* sensitivity PER x EPS */
    sec(ws,vr,2,7,L("민감도: 목표 PER × EPS → 목표주가","Sensitivity: target P/E × EPS → price"));vr++;
    var sh0=vr;put(ws,vr,2,L("PER ↓  /  EPS →","P/E ↓  /  EPS →"),null,{font:{bold:true,color:{argb:"FF"+CL.sub}}});
    var em=[.9,.95,1,1.05,1.1],pm=[.8,.9,1,1.1,1.2];
    em.forEach(function(m,j){put(ws,vr,3+j,{f:"=C"+V.eps+"*"+m},EPSF,{font:{bold:true},fill:CL.band,align:{horizontal:"center"}})});vr++;
    pm.forEach(function(m,i){put(ws,vr,2,{f:"=C"+V.tper+"*"+m},MX,{font:{bold:true},fill:CL.band,align:{horizontal:"center"}});em.forEach(function(_,j){put(ws,vr,3+j,{f:"=$B"+vr+"*"+colL(3+j)+"$"+sh0},PX,i===2&&j===2?{font:{bold:true},border:{top:thin(CL.navy),bottom:thin(CL.navy),left:thin(CL.navy),right:thin(CL.navy)}}:null)});vr++});
    ws.addConditionalFormatting({ref:"C"+(sh0+1)+":G"+(vr-1),rules:[{type:"colorScale",priority:1,cfvo:[{type:"min"},{type:"num",value:0},{type:"max"}],color:[{argb:"FFDCE6F5"},{argb:"FFFFFFFF"},{argb:"FFF6D5DA"}]}]});
    ws.getCell(sh0,2).value=L("PER ↓ / EPS →","P/E ↓ / EPS →");
    vr++;
    /* DCF */
    sec(ws,vr,2,7,L("DCF (3년 FCFF + 영구성장)","DCF (3-year FCFF + terminal growth)"));vr++;
    var dc=function(key,label,val,fmt,st){V[key]=vr;put(ws,vr,2,label);put(ws,vr,3,val,fmt,st);rowLine(ws,vr,2,3,"EEF0F4");vr++};
    dc("rf",L("무위험수익률","Risk-free rate"),{f:"="+PXR("rf")},PCT);
    dc("erp",L("시장위험프리미엄","Equity risk premium"),KR?0.06:0.05,PCT,inp());
    dc("beta",L("베타 (주가 시트 1년, 0.6~2.0)","Beta (1Y, clamped 0.6–2.0)"),{f:"=IFERROR(MIN(2,MAX(0.6,"+PXR("beta")+")),1)"},NUM2,inp());
    dc("ke",L("자기자본비용","Cost of equity"),{f:"=C"+V.rf+"+C"+V.beta+"*C"+V.erp},PCT);
    dc("kd",L("세전 타인자본비용","Pre-tax cost of debt"),KR?0.045:0.055,PCT,inp());
    dc("t",L("법인세율","Tax rate"),{f:"="+q(N.mod)+"!"+A(MI(1),MD.tx,true)},PCT);
    dc("wd",L("부채 비중 D/(D+E)","Debt weight D/(D+E)"),{f:"=IFERROR(N("+FR("debt")+")/(N("+FR("debt")+")+C"+V.mcap+"),0)"},PCT);
    dc("wacc","WACC",{f:"=C"+V.ke+"*(1-C"+V.wd+")+C"+V.kd+"*(1-C"+V.t+")*C"+V.wd},PCT,{font:{bold:true}});
    dc("g",L("영구성장률","Terminal growth"),KR?0.015:0.025,PCT,inp());
    var F1=MR("fcff",1),F2=MR("fcff",2),F3=MR("fcff",3);
    var dcfF=function(w,g){return "("+F1+"/(1+"+w+")+"+F2+"/(1+"+w+")^2+"+F3+"/(1+"+w+")^3+"+F3+"*(1+"+g+")/("+w+"-"+g+")/(1+"+w+")^3)"};
    dc("dev",L("기업가치 (EV)","Enterprise value"),{f:"=IFERROR("+dcfF("C"+V.wacc,"C"+V.g)+",\"\")"},AMT);
    dc("tvs",L("  영구가치 비중","  terminal value share"),{f:"=IFERROR(("+F3+"*(1+C"+V.g+")/(C"+V.wacc+"-C"+V.g+")/(1+C"+V.wacc+")^3)/C"+V.dev+",\"\")"},PCT);
    dc("deq",L("주주가치 (EV - 순차입금)","Equity value"),{f:"=IFERROR(C"+V.dev+"-C"+V.nd+",\"\")"},AMT);
    dc("dps",L("주당가치 (DCF)","Value per share (DCF)"),{f:"=IFERROR(C"+V.deq+"*"+U+"/(C"+V.sh+"*1000000),\"\")"},PX,{font:{bold:true,color:{argb:"FF"+CL.navy}},fill:CL.band});
    dc("dup",L("  상승여력","  upside"),{f:"=IFERROR(C"+V.dps+"/C"+V.px+"-1,\"\")"},GR);
    vr++;var ds0=vr;put(ws,vr,2,L("WACC ↓  /  영구성장률 →","WACC ↓  /  g →"),null,{font:{bold:true,color:{argb:"FF"+CL.sub}}});
    var gs=[-.01,-.005,0,.005,.01],wsx=[-.01,-.005,0,.005,.01];
    gs.forEach(function(d,j){put(ws,vr,3+j,{f:"=C"+V.g+(d>=0?"+":"")+d},PCT,{font:{bold:true},fill:CL.band,align:{horizontal:"center"}})});vr++;
    wsx.forEach(function(d){put(ws,vr,2,{f:"=C"+V.wacc+(d>=0?"+":"")+d},PCT,{font:{bold:true},fill:CL.band,align:{horizontal:"center"}});gs.forEach(function(_,j){var w="$B"+vr,g=colL(3+j)+"$"+ds0;put(ws,vr,3+j,{f:"=IFERROR(("+dcfF(w,g)+"-$C$"+V.nd+")*"+U+"/($C$"+V.sh+"*1000000),\"\")"},PX)});vr++});
    ws.addConditionalFormatting({ref:"C"+(ds0+1)+":G"+(vr-1),rules:[{type:"colorScale",priority:2,cfvo:[{type:"min"},{type:"percentile",value:50},{type:"max"}],color:[{argb:"FFDCE6F5"},{argb:"FFFFFFFF"},{argb:"FFF6D5DA"}]}]});
    var dsLo="MIN(C"+(ds0+1)+":G"+(vr-1)+")",dsHi="MAX(C"+(ds0+1)+":G"+(vr-1)+")";
    /* right column: implied from peers + LBO + football field */
    var rc=9,rv=5,RV={};
    var rrow=function(key,label,val,fmt,st){RV[key]=rv;put(ws,rv,rc,label);put(ws,rv,rc+1,val,fmt,st);rowLine(ws,rv,rc,rc+1,"EEF0F4");rv++};
    sec(ws,rv,rc,rc+4,L("피어 중앙값으로 본 적정주가","Implied value at peer median"));rv++;
    hdr(ws,rv,rc,[L("방식","Method"),L("피어 중앙값","Peer median"),L("적정주가","Implied price"),L("상승여력","Upside")],{center:true});rv++;
    var IMP={};
    [["per",PK==="fper"?L("선행 PER × EPS","Fwd P/E × EPS"):L("PER × EPS","P/E × EPS"),"fper",function(m){return m+"*C"+V.eps}],["pbr",L("PBR × BPS","P/B × BPS"),"pbr",function(m){return m+"*C"+V.bps}],["ev",L("EV/EBITDA","EV/EBITDA"),"evEbitda",function(m){return "("+m+"*C"+V.ebitda+"-C"+V.nd+")*"+U+"/(C"+V.sh+"*1000000)"}],["evs",L("EV/매출","EV/Sales"),"evSales",function(m){return "("+m+"*C"+V.rev+"-C"+V.nd+")*"+U+"/(C"+V.sh+"*1000000)"}]].forEach(function(x){IMP[x[0]]=rv;put(ws,rv,rc,x[1]);put(ws,rv,rc+1,{f:"=IFERROR("+CS("med",x[2])+",\"\")"},MX);put(ws,rv,rc+2,{f:"=IFERROR("+x[3](A(rc+1,rv))+",\"\")"},PX,{font:{bold:true}});put(ws,rv,rc+3,{f:"=IFERROR("+A(rc+2,rv)+"/C"+V.px+"-1,\"\")"},GR);rowLine(ws,rv,rc,rc+3,"EEF0F4");rv++});
    rv++;sec(ws,rv,rc,rc+4,L("간이 LBO (PE 관점 · 3년 보유)","Quick LBO (PE lens · 3-year hold)"));rv++;
    rrow("eM",L("진입 EV/EBITDA (배)","Entry EV/EBITDA (x)"),{f:"=IFERROR(C"+V.ev+"/"+FR("ebitda").replace("!","!")+",\"\")"},MX,inp());
    rrow("prem",L("인수 프리미엄","Control premium"),0.25,PCT,inp());
    rrow("eEV",L("인수 EV","Purchase EV"),{f:"=IFERROR("+FR("ebitda")+"*"+A(rc+1,RV.eM)+"*(1+"+A(rc+1,RV.prem)+"),\"\")"},AMT);
    rrow("lev",L("레버리지 (EBITDA 배수)","Leverage (x EBITDA)"),4,MX,inp());
    rrow("dbt",L("인수 차입금","Acquisition debt"),{f:"=IFERROR(MIN("+FR("ebitda")+"*"+A(rc+1,RV.lev)+","+A(rc+1,RV.eEV)+"*0.7),\"\")"},AMT);
    rrow("eqc",L("투자 지분 (Equity)","Sponsor equity"),{f:"=IFERROR("+A(rc+1,RV.eEV)+"-"+A(rc+1,RV.dbt)+",\"\")"},AMT);
    rrow("ir",L("차입 금리","Interest rate"),KR?0.065:0.085,PCT,inp());
    rrow("pay",L("3년 누적 상환 (FCFF - 세후이자)","3Y debt paydown (FCFF − after-tax interest)"),{f:"=IFERROR("+F1+"+"+F2+"+"+F3+"-3*"+A(rc+1,RV.dbt)+"*"+A(rc+1,RV.ir)+"*(1-C"+V.t+"),\"\")"},AMT);
    rrow("xM",L("회수 EV/EBITDA (배)","Exit EV/EBITDA (x)"),{f:"="+A(rc+1,RV.eM)},MX,inp());
    rrow("xEV",L("회수 EV (F3 EBITDA)","Exit EV (F3 EBITDA)"),{f:"=IFERROR("+MR("ebitda",3)+"*"+A(rc+1,RV.xM)+",\"\")"},AMT);
    rrow("xEq",L("회수 지분가치","Exit equity"),{f:"=IFERROR("+A(rc+1,RV.xEV)+"-("+A(rc+1,RV.dbt)+"-"+A(rc+1,RV.pay)+"),\"\")"},AMT);
    rrow("moic","MOIC",{f:"=IFERROR("+A(rc+1,RV.xEq)+"/"+A(rc+1,RV.eqc)+",\"\")"},MX,{font:{bold:true}});
    rrow("irr","IRR",{f:"=IFERROR("+A(rc+1,RV.moic)+"^(1/3)-1,\"\")"},GR,{font:{bold:true,color:{argb:"FF"+CL.navy}},fill:CL.band});
    note(ws,rv,rc,L("· 단순화: 기존 순차입금은 EV에 포함해 재조달, 배당 · 수수료 · 세금 효과 생략. IRR 20%+면 PE 투자 매력이 높은 편.","· Simplified: existing net debt refinanced within EV; fees, dividends and tax shields ignored. IRR ≥20% is typically attractive for PE."),{r:1,c:4});rv+=3;
    /* football field */
    sec(ws,rv,rc,rc+4,L("풋볼 필드 (방식별 주가 범위)","Football field (value range by method)"));rv++;
    hdr(ws,rv,rc,[L("방식","Method"),L("하단","Low"),L("상단","High"),L("범위","Range")],{center:true});rv++;
    var ff0=rv,FFL=[[L("52주 주가 범위","52-week range"),"="+PXR("lo"),"="+PXR("hi")],
      [PK==="fper"?L("선행 PER (피어 25~75%)","Fwd P/E (peer IQR)"):L("PER (피어 25~75%)","P/E (peer IQR)"),"=IFERROR("+CS("q1","fper")+"*C"+V.eps+",\"\")","=IFERROR("+CS("q3","fper")+"*C"+V.eps+",\"\")"],
      [L("PBR (피어 25~75%)","P/B (peer IQR)"),"=IFERROR("+CS("q1","pbr")+"*C"+V.bps+",\"\")","=IFERROR("+CS("q3","pbr")+"*C"+V.bps+",\"\")"],
      [L("EV/EBITDA (피어 25~75%)","EV/EBITDA (peer IQR)"),"=IFERROR(("+CS("q1","evEbitda")+"*C"+V.ebitda+"-C"+V.nd+")*"+U+"/(C"+V.sh+"*1000000),\"\")","=IFERROR(("+CS("q3","evEbitda")+"*C"+V.ebitda+"-C"+V.nd+")*"+U+"/(C"+V.sh+"*1000000),\"\")"],
      [L("DCF (WACC ±1%, g ±1%)","DCF (WACC ±1%, g ±1%)"),"=IFERROR(MAX(0,"+dsLo+"),\"\")","=IFERROR("+dsHi+",\"\")"],
      [L("목표 PER ±20%","Target P/E ±20%"),"=IFERROR(C"+V.tp+"*0.8,\"\")","=IFERROR(C"+V.tp+"*1.2,\"\")"]];
    if(D.cons&&fin(D.cons.lo)&&fin(D.cons.hi))FFL.push([L("애널리스트 목표가","Analyst targets"),D.cons.lo,D.cons.hi]);
    FFL.forEach(function(x){put(ws,rv,rc,x[0]);put(ws,rv,rc+1,typeof x[1]==="string"?{f:x[1]}:x[1],PX);put(ws,rv,rc+2,typeof x[2]==="string"?{f:x[2]}:x[2],PX);put(ws,rv,rc+3,{f:"=IFERROR(MAX(0,"+A(rc+2,rv)+"-"+A(rc+1,rv)+"),\"\")"},PX);rowLine(ws,rv,rc,rc+3,"EEF0F4");rv++});
    put(ws,rv,rc,L("현재가 / 목표주가","Current / target"),null,{font:{bold:true}});put(ws,rv,rc+1,{f:"=C"+V.px},PX,{font:{bold:true}});put(ws,rv,rc+2,{f:"=C"+V.tp},PX,{font:{bold:true,color:{argb:"FF"+CL.navy}}});rv++;
    var ffCat=q(N.val)+"!$"+colL(rc)+"$"+ff0+":$"+colL(rc)+"$"+(ff0+FFL.length-1);
    charts.push({sheet:N.val,at:{c0:rc-1,r0:rv+1,c1:rc+5,r1:rv+19},spec:{kind:"stackH",title:L("풋볼 필드 · 방식별 주가 범위","Football field · value range"),gap:45,legend:false,series:[
      {name:L("하단","Low"),cat:ffCat,catCache:FFL.map(function(x){return x[0]}),val:q(N.val)+"!$"+colL(rc+1)+"$"+ff0+":$"+colL(rc+1)+"$"+(ff0+FFL.length-1),noFill:1},
      {name:L("범위","Range"),cat:ffCat,catCache:FFL.map(function(x){return x[0]}),val:q(N.val)+"!$"+colL(rc+3)+"$"+ff0+":$"+colL(rc+3)+"$"+(ff0+FFL.length-1),color:"#1F2A5C",points:[{i:0,color:"#9AA3B5"},{i:4,color:"#16766D"},{i:5,color:"#C8102E"}]}],y1:{fmt:PX}}});
    ws.views=[{showGridLines:false}];
    var VR=function(k){return q(N.val)+"!$C$"+V[k]};

    /* =================== 분석 지표 (Ratios) =================== */
    ws=W.rat;title(ws,meta.name+" "+L("분석 지표 · 퀄리티 점수","Ratios · quality scores"),L("모든 값은 '재무 요약' 시트의 표준 계정을 참조하는 수식입니다","All values are formulas on the Financials sheet's standardized accounts"),cEnd);
    ws.getColumn(2).width=34;for(var i5=0;i5<nY;i5++)ws.getColumn(c0+i5).width=12;ws.getColumn(c0+nY).width=3;ws.getColumn(c0+nY+1).width=46;
    var rr2=5;hdr(ws,rr2,2,[L("지표","Metric")].concat(Y),{});rr2++;
    var RR={};
    var F_=function(key,c){return q(N.fin)+"!"+A(c,SA[key])};
    var rline=function(key,label,fn,fmt,desc,bold){RR[key]=rr2;put(ws,rr2,2,label,null,{font:{bold:!!bold}});for(var i=0;i<nY;i++){var c=c0+i,f=fn(c,c-1,i);if(f)put(ws,rr2,c,{f:"=IFERROR("+f+",\"\")"},fmt,{font:{bold:!!bold}})}if(desc)note(ws,rr2,c0+nY+1,desc);rowLine(ws,rr2,2,c0+nY-1,"EEF0F4");rr2++};
    var rsec=function(t){sec(ws,rr2,2,c0+nY-1,t);rr2++};
    var av=function(key,c,i){return i?"AVERAGE("+F_(key,c)+","+F_(key,c-1)+")":F_(key,c)};
    rsec(L("수익성","Profitability"));
    rline("gpm",L("매출총이익률","Gross margin"),function(c){return F_("gp",c)+"/"+F_("rev",c)},PCT);
    rline("opm",L("영업이익률","Operating margin"),function(c){return F_("op",c)+"/"+F_("rev",c)},PCT,null,1);
    rline("ebm",L("EBITDA 마진","EBITDA margin"),function(c){return F_("ebitda",c)+"/"+F_("rev",c)},PCT);
    rline("npm",L("순이익률","Net margin"),function(c){return F_("ni",c)+"/"+F_("rev",c)},PCT);
    rline("roe","ROE",function(c,p,i){return F_("ni",c)+"/"+av("eq",c,i)},PCT,L("순이익 / 평균 자기자본","NI / avg equity"),1);
    rline("roa","ROA",function(c,p,i){return F_("ni",c)+"/"+av("ta",c,i)},PCT);
    rline("roic","ROIC",function(c){return F_("op",c)+"*(1-IFERROR("+F_("tax",c)+"/"+F_("pretax",c)+",0.22))/("+F_("eq",c)+"+N("+F_("debt",c)+")-N("+F_("cash",c)+"))"},PCT,L("세후 영업이익 / (자본 + 순차입금) · WACC보다 높으면 가치 창출","NOPAT / (equity + net debt) · above WACC = value creation"),1);
    rsec(L("듀퐁 분해 (ROE = 순이익률 × 자산회전율 × 레버리지)","DuPont (ROE = margin × turnover × leverage)"));
    rline("dm",L("순이익률","Net margin"),function(c){return F_("ni",c)+"/"+F_("rev",c)},PCT);
    rline("at",L("총자산회전율 (회)","Asset turnover (x)"),function(c,p,i){return F_("rev",c)+"/"+av("ta",c,i)},NUM2);
    rline("em",L("재무레버리지 (자산/자본)","Equity multiplier"),function(c,p,i){return av("ta",c,i)+"/"+av("eq",c,i)},NUM2);
    rline("droe",L("ROE (듀퐁)","ROE (DuPont)"),function(c){return A(c,RR.dm)+"*"+A(c,RR.at)+"*"+A(c,RR.em)},PCT,null,1);
    rsec(L("성장","Growth"));
    rline("gr",L("매출 성장률","Revenue growth"),function(c,p,i){return i?F_("rev",c)+"/"+F_("rev",p)+"-1":null},GR);
    rline("go",L("영업이익 성장률","OP growth"),function(c,p,i){return i?F_("op",c)+"/"+F_("op",p)+"-1":null},GR);
    rline("ge",L("EPS 성장률","EPS growth"),function(c,p,i){return i?F_("eps",c)+"/"+F_("eps",p)+"-1":null},GR);
    rline("cagr",L("매출 3년 CAGR","Revenue 3Y CAGR"),function(c,p,i){return i>=3?"("+F_("rev",c)+"/"+F_("rev",c-3)+")^(1/3)-1":null},GR);
    rsec(L("운전자본 · 효율","Working capital · efficiency"));
    rline("dso",L("매출채권 회전일수","DSO (days)"),function(c){return F_("ar",c)+"/"+F_("rev",c)+"*365"},"0");
    rline("dio",L("재고자산 회전일수","DIO (days)"),function(c){return F_("inv",c)+"/"+F_("cogs",c)+"*365"},"0");
    rline("dpo",L("매입채무 회전일수","DPO (days)"),function(c){return F_("ap",c)+"/"+F_("cogs",c)+"*365"},"0");
    rline("ccc",L("현금전환주기 (CCC)","Cash conversion cycle"),function(c){return A(c,RR.dso)+"+"+A(c,RR.dio)+"-"+A(c,RR.dpo)},"0",L("짧을수록 현금이 빨리 돈다","shorter = faster cash cycle"),1);
    rsec(L("안정성 · 신용","Leverage · credit"));
    rline("dr",L("부채비율","Debt-to-equity (liab/equity)"),function(c){return F_("tl",c)+"/"+F_("eq",c)},PCT);
    rline("nd",L("순차입금 ("+UN+")","Net debt ("+UN+")"),function(c){return "N("+F_("debt",c)+")-N("+F_("cash",c)+")"},AMT);
    rline("nde",L("순차입금 / EBITDA","Net debt / EBITDA"),function(c){return A(c,RR.nd)+"/"+F_("ebitda",c)},MX,L("3배 넘으면 신용 부담 · 음수면 순현금","above 3x = stretched · negative = net cash"),1);
    rline("icr",L("이자보상배율","Interest coverage"),function(c){return F_("op",c)+"/ABS("+F_("intExp",c)+")"},MX);
    rline("cr",L("유동비율","Current ratio"),function(c){return F_("ca",c)+"/"+F_("cl",c)},PCT);
    rline("qr",L("당좌비율","Quick ratio"),function(c){return "("+F_("ca",c)+"-N("+F_("inv",c)+"))/"+F_("cl",c)},PCT);
    rsec(L("현금흐름","Cash flow"));
    rline("fcfm",L("FCF 마진","FCF margin"),function(c){return F_("fcf",c)+"/"+F_("rev",c)},PCT);
    rline("fcfc",L("FCF / 순이익 (이익의 질)","FCF / net income (earnings quality)"),function(c){return F_("fcf",c)+"/"+F_("ni",c)},PCT,L("100% 근처면 이익이 현금으로 잘 들어옴","~100% = profits convert to cash"),1);
    rline("cxs",L("CAPEX / 매출","Capex / revenue"),function(c){return "ABS("+F_("capex",c)+")/"+F_("rev",c)},PCT);
    rline("cxd",L("CAPEX / 감가상각비","Capex / D&A"),function(c){return "ABS("+F_("capex",c)+")/"+F_("da",c)},MX,L("1배 넘으면 성장 투자 국면","above 1x = growth investment phase"));
    rline("pay",L("배당성향","Payout ratio"),function(c){return "ABS("+F_("divPaid",c)+")/"+F_("ni",c)},PCT);
    rline("acc",L("발생액 비율 (순이익-영업CF)/자산","Accruals ratio"),function(c,p,i){return "("+F_("ni",c)+"-"+F_("cfo",c)+")/"+av("ta",c,i)},PCT,L("높을수록 장부 이익이 현금보다 앞서 있음 (주의)","higher = earnings ahead of cash (caution)"));
    rsec(L("피오트로스키 F-점수 (9점 만점 · 7점 이상 우수)","Piotroski F-score (0–9 · ≥7 strong)"));
    var fs0=rr2,fchk=function(key,label,fn){rline(key,"  "+label,function(c,p,i){return i?fn(c,p):null},"0")};
    fchk("f1",L("ROA > 0","ROA > 0"),function(c){return "IF("+F_("ni",c)+"/"+F_("ta",c)+">0,1,0)"});
    fchk("f2",L("영업CF > 0","CFO > 0"),function(c){return "IF("+F_("cfo",c)+">0,1,0)"});
    fchk("f3",L("ROA 개선","ΔROA > 0"),function(c,p){return "IF("+F_("ni",c)+"/"+F_("ta",c)+">"+F_("ni",p)+"/"+F_("ta",p)+",1,0)"});
    fchk("f4",L("영업CF > 순이익","CFO > NI"),function(c){return "IF("+F_("cfo",c)+">"+F_("ni",c)+",1,0)"});
    fchk("f5",L("차입금/자산 감소","Leverage down"),function(c,p){return "IF(N("+F_("debt",c)+")/"+F_("ta",c)+"<=N("+F_("debt",p)+")/"+F_("ta",p)+",1,0)"});
    fchk("f6",L("유동비율 개선","Current ratio up"),function(c,p){return "IF("+F_("ca",c)+"/"+F_("cl",c)+">"+F_("ca",p)+"/"+F_("cl",p)+",1,0)"});
    fchk("f7",L("신주 발행 없음","No dilution"),function(c,p){return "IF("+F_("shares",c)+"<="+F_("shares",p)+"*1.005,1,0)"});
    fchk("f8",L("매출총이익률 개선","Gross margin up"),function(c,p){return "IF("+F_("gp",c)+"/"+F_("rev",c)+">"+F_("gp",p)+"/"+F_("rev",p)+",1,0)"});
    fchk("f9",L("자산회전율 개선","Asset turnover up"),function(c,p){return "IF("+F_("rev",c)+"/"+F_("ta",c)+">"+F_("rev",p)+"/"+F_("ta",p)+",1,0)"});
    rline("fsum",L("F-점수 합계","F-score total"),function(c,p,i){return i?"SUM("+A(c,fs0)+":"+A(c,rr2-1)+")":null},"0",null,1);
    ws.addConditionalFormatting({ref:A(c0,RR.fsum)+":"+A(c0+nY-1,RR.fsum),rules:[{type:"colorScale",priority:3,cfvo:[{type:"num",value:2},{type:"num",value:5},{type:"num",value:8}],color:[{argb:"FFF6D5DA"},{argb:"FFFFFFFF"},{argb:"FFD5EFE9"}]}]});
    rsec(L("알트만 Z-점수 (부도 위험 · 제조업 공식)","Altman Z-score (distress · manufacturing)"));
    rline("z","Z-score",function(c,p,i){return "1.2*("+F_("ca",c)+"-"+F_("cl",c)+")/"+F_("ta",c)+"+1.4*"+F_("eq",c)+"/"+F_("ta",c)+"+3.3*"+F_("op",c)+"/"+F_("ta",c)+"+0.6*"+(i===nY-1?"("+VR("mcap")+")":F_("eq",c))+"/"+F_("tl",c)+"+1.0*"+F_("rev",c)+"/"+F_("ta",c)},NUM2,L("이익잉여금 대신 자본총계, 과거 연도는 시가 대신 장부가 (근사)","equity proxies retained earnings; book value for past market cap (approx.)"),1);
    rline("zz",L("  구간","  zone"),function(c){return "IF("+A(c,RR.z)+"=\"\",\"\",IF("+A(c,RR.z)+">2.99,\""+L("안전","Safe")+"\",IF("+A(c,RR.z)+">=1.81,\""+L("회색","Grey")+"\",\""+L("위험","Distress")+"\")))"},null);
    ws.views=[{state:"frozen",xSplit:2,ySplit:5,showGridLines:false}];
    var yc=q(N.rat)+"!$"+colL(c0)+"$5:$"+colL(c0+nY-1)+"$5",rrow2=function(rr){return q(N.rat)+"!$"+colL(c0)+"$"+rr+":$"+colL(c0+nY-1)+"$"+rr};
    charts.push({sheet:N.rat,at:{c0:c0+nY+1,r0:5,c1:c0+nY+8,r1:22},spec:{kind:"line",title:L("수익성 추이","Profitability trend"),series:[{name:L("영업이익률","OP margin"),type:"line",cat:yc,catCache:Y,val:rrow2(RR.opm),color:"#1F2A5C",marker:1},{name:"ROE",type:"line",cat:yc,catCache:Y,val:rrow2(RR.roe),color:"#16766D",marker:1},{name:"ROIC",type:"line",cat:yc,catCache:Y,val:rrow2(RR.roic),color:"#C8102E",marker:1,dash:"dash"}],y1:{fmt:"0%"}}});
    charts.push({sheet:N.rat,at:{c0:c0+nY+1,r0:23,c1:c0+nY+8,r1:40},spec:{kind:"combo",title:L("순차입금 · 순차입금/EBITDA","Net debt · ND/EBITDA"),series:[{name:L("순차입금","Net debt"),cat:yc,catCache:Y,val:rrow2(RR.nd),color:"#4F74A8"},{name:L("순차입금/EBITDA (우)","ND/EBITDA (R)"),type:"line",cat:yc,catCache:Y,val:rrow2(RR.nde),color:"#C8102E",marker:1}],y2:{fmt:'0.0"x"'}}});

    /* =================== 사업 구조 =================== */
    ws=W.seg;title(ws,meta.name+" "+L("사업 구조 · 지역 매출","Business mix · geography"),D.seg&&D.seg.end?L("최근 연간 보고서 기준 (","Latest annual filing (")+D.seg.end+")  ·  "+UN:L("부문 자료 없음","No segment data"),12);
    [30,14,10,3,30,14,10].forEach(function(w,i){ws.getColumn(2+i).width=w});
    var segBlock=function(c,arr,label,chartRow){var r0=5;hdr(ws,r0,c,[label,L("매출","Revenue"),L("비중","Share")],{center:true});var r=r0+1;(arr||[]).forEach(function(x){put(ws,r,c,x.n);put(ws,r,c+1,sc(x.v),AMT);r++});var r1=r-1;
      for(var k=r0+1;k<=r1;k++){put(ws,k,c+2,{f:"=IFERROR("+A(c+1,k)+"/SUM("+A(c+1,r0+1,true)+":"+A(c+1,r1,true)+"),\"\")"},PCT);rowLine(ws,k,c,c+2,"EEF0F4")}
      if(arr&&arr.length){put(ws,r,c,L("합계","Total"),null,{font:{bold:true}});put(ws,r,c+1,{f:"=SUM("+A(c+1,r0+1)+":"+A(c+1,r1)+")"},AMT,{font:{bold:true}});rowLine(ws,r,c,c+2,CL.navy);
        charts.push({sheet:N.seg,at:{c0:c-1,r0:Math.max(r+2,chartRow),c1:c+3,r1:Math.max(r+2,chartRow)+18},spec:{kind:"doughnut",title:label,series:[{name:label,cat:q(N.seg)+"!$"+colL(c)+"$"+(r0+1)+":$"+colL(c)+"$"+r1,catCache:arr.map(function(x){return x.n}),val:q(N.seg)+"!$"+colL(c+1)+"$"+(r0+1)+":$"+colL(c+1)+"$"+r1,valCache:arr.map(function(x){return sc(x.v)}),colors:["#1F2A5C","#4F74A8","#16766D","#A24D5D","#94724A","#6A5A9C","#9AA3B5","#5D6B85"]}]}})}};
    if(D.seg&&(D.seg.seg||D.seg.geo)){var mx=Math.max((D.seg.seg||[]).length,(D.seg.geo||[]).length)+9;segBlock(2,D.seg.seg,L("사업 부문","Segment"),mx);segBlock(6,D.seg.geo,L("지역","Geography"),mx)}
    else{note(ws,5,2,L("국내 상장사는 공시 원문에서 부문 표를 아직 자동으로 읽지 못합니다. 사업보고서 'II. 사업의 내용'의 부문별 매출을 아래 표에 적으면 비중과 피어 비교 시트의 가중 PER에 바로 쓸 수 있습니다.","Segment data unavailable. Enter segment revenue below from the annual report."),{r:2,c:6});
      hdr(ws,9,2,[L("사업 부문","Segment"),L("매출","Revenue"),L("비중","Share")],{center:true});for(var k6=10;k6<16;k6++){put(ws,k6,2,null,null,inp());put(ws,k6,3,null,AMT,inp());put(ws,k6,4,{f:"=IFERROR(C"+k6+"/SUM($C$10:$C$15),\"\")"},PCT);rowLine(ws,k6,2,4,"EEF0F4")}}

    /* =================== statements =================== */
    var stmt=function(ws,ttl,S,SQ){title(ws,meta.name+" "+ttl,L("단위: ","Unit: ")+UN+L("  ·  공시 원문 계정 그대로","  ·  as reported"),14);ws.getColumn(2).width=40;
      var r=5,block=function(B,lbl){if(!B||!B.cols||!B.cols.length)return;hdr(ws,r,2,[lbl].concat(B.cols),{});var c1=2+B.cols.length;for(var c=3;c<=c1;c++)ws.getColumn(c).width=Math.max(ws.getColumn(c).width||0,12);r++;
        B.rows.forEach(function(row){var bold=!!row.b,ind=row.lvl||0;put(ws,r,2,(ind?"  ".repeat(ind):"")+row.l,null,{font:{bold:bold,color:{argb:"FF"+(ind?CL.sub:CL.ink)}}});row.v.forEach(function(v,i){put(ws,r,3+i,row.ps?v:sc(v),row.ps?EPSF:AMT1,{font:{bold:bold}})});rowLine(ws,r,2,c1,bold?CL.line:"F0F2F6");r++});r+=2};
      block(S,L("연간","Annual"));block(SQ,L("분기","Quarterly"));ws.views=[{state:"frozen",xSplit:2,ySplit:5,showGridLines:false}];if(r===5)note(ws,5,2,L("재무제표를 불러오지 못했습니다.","Statements not loaded."))};
    stmt(W.is,L("손익계산서","Income statement"),D.stm&&D.stm.is,D.stq&&D.stq.is);
    stmt(W.bs,L("재무상태표","Balance sheet"),D.stm&&D.stm.bs,D.stq&&D.stq.bs);
    stmt(W.cf,L("현금흐름표","Cash flow statement"),D.stm&&D.stm.cf,D.stq&&D.stq.cf);

    /* =================== 요약 (cover) =================== */
    ws=W.sum;[2,16,14,14,14,3,16,13,13,13,13,13,13].forEach(function(w,i){ws.getColumn(1+i).width=w});
    ws.getRow(1).height=8;for(var c7=2;c7<=13;c7++){for(var r7=2;r7<=4;r7++){ws.getCell(r7,c7).fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF"+CL.navy}}}}
    var tc=ws.getCell(2,2);tc.value="SAFE  ·  Sogang Analysis of Finance & Economics";tc.font=font({size:9,color:{argb:"FFB7C3E0"},bold:true});
    var nc=ws.getCell(3,2);nc.value=meta.name;nc.font=font({size:20,bold:true,color:{argb:"FFFFFFFF"}});ws.getRow(3).height=32;
    var mc=ws.getCell(4,2);mc.value=[meta.ticker,meta.exch||meta.market,meta.sector].filter(Boolean).join("  ·  ")+"    |    "+L("Equity Research · 기업 분석","Equity Research")+"    |    "+(meta.date||"");mc.font=font({size:9.5,color:{argb:"FFDDE3F0"}});ws.getRow(4).height=20;
    var box=function(r,label,f,fmt,big,col){put(ws,r,2,label,null,{font:{color:{argb:"FF"+CL.sub},size:9.5},fill:CL.band});ws.mergeCells(r,3,r,5);var x=put(ws,r,3,f,fmt,{font:{bold:true,size:big?14:11,color:{argb:"FF"+(col||CL.ink)}},fill:CL.band,align:{horizontal:"right",vertical:"middle"}});ws.getRow(r).height=big?24:19;for(var c=2;c<=5;c++)ws.getCell(r,c).border={bottom:thin("FFFFFF")}};
    box(6,L("투자의견","Rating"),{f:"="+VR("rating")},null,1,CL.up);
    box(7,L("목표주가","Target price"),{f:"="+VR("tp")},PX,1,CL.navy);
    box(8,L("현재주가","Current price"),{f:"="+VR("px")},PX,1);
    box(9,L("상승여력","Upside"),{f:"="+VR("up")},GR,1);
    var kd=11;sec(ws,kd,2,5,L("주요 데이터","Key data"));kd++;
    var kv=function(label,f,fmt){put(ws,kd,2,label,null,{font:{color:{argb:"FF"+CL.sub}}});ws.mergeCells(kd,3,kd,5);put(ws,kd,3,f,fmt,{align:{horizontal:"right"}});rowLine(ws,kd,2,5,"EEF0F4");kd++};
    kv(L("시가총액 ("+UN+")","Market cap ("+UN+")"),{f:"="+VR("mcap")},AMT);kv(L("주식수 (백만 주)","Shares (mn)"),{f:"="+VR("sh")},'#,##0.0');kv(L("순차입금 ("+UN+")","Net debt ("+UN+")"),{f:"="+VR("nd")},AMT);
    kv(L("52주 최고 / 최저","52w high / low"),{f:"=TEXT("+PXR("hi")+",\""+PX+"\")&\" / \"&TEXT("+PXR("lo")+",\""+PX+"\")"},null);
    kv(L("베타 (1년)","Beta (1Y)"),{f:"="+PXR("beta")},NUM2);kv(L("연 변동성","Volatility"),{f:"="+PXR("vol")},PCT);
    kv(L("ROE (최근 결산)","ROE (latest)"),{f:"="+q(N.fin)+"!"+A(LC,KM.roe,true)},PCT);kv(L("배당수익률","Dividend yield"),{f:"="+q(N.fin)+"!"+A(LC,KM.dy,true)},PCT);
    kv(L("피오트로스키 F / 알트만 Z","Piotroski F / Altman Z"),{f:"=IFERROR("+q(N.rat)+"!"+A(c0+nY-1,RR.fsum,true)+"&\" / \"&TEXT("+q(N.rat)+"!"+A(c0+nY-1,RR.z,true)+",\"0.00\"),\"\")"},null);
    kd++;sec(ws,kd,2,5,L("주가 수익률","Share performance"));kd++;
    hdr(ws,kd,2,["(%)","1M","6M","12M"],{center:true,fill:CL.navy2});kd++;
    put(ws,kd,2,L("절대","Absolute"));["r1m","r6m","r12m"].forEach(function(k,i){put(ws,kd,3+i,{f:"="+PXR(k)},GR)});rowLine(ws,kd,2,5,"EEF0F4");kd++;
    put(ws,kd,2,L("상대 (vs ","Relative (vs ")+(px.iname||"")+")");["r1mx","r6mx","r12mx"].forEach(function(k,i){put(ws,kd,3+i,{f:"="+PXR(k)},GR)});rowLine(ws,kd,2,5,"EEF0F4");kd++;
    ws.addConditionalFormatting({ref:"C"+(kd-2)+":E"+(kd-1),rules:[{type:"cellIs",operator:"greaterThan",formulae:["0"],priority:4,style:{font:{color:{argb:"FF"+CL.up}}}},{type:"cellIs",operator:"lessThan",formulae:["0"],priority:5,style:{font:{color:{argb:"FF"+CL.dn}}}}]});
    /* right: financial summary table */
    var fs=6,fc0=7;sec(ws,fs-1,fc0,fc0+6,L("실적 요약 ("+UN+")","Financial summary ("+UN+")"));
    var sumCols=Y.slice(-3).concat(FY.slice(0,2)),sumIdx=sumCols.map(function(y){return cols.indexOf(y)});
    hdr(ws,fs,fc0,[L("결산","FY")].concat(sumCols),{center:true});fs++;
    [["rev",L("매출액","Revenue"),AMT],["revY",L("  YoY","  YoY"),GR],["op",L("영업이익","OP"),AMT],["opm",L("  영업이익률","  OPM"),PCT],["ni",L("순이익","Net income"),AMT],["eps","EPS",EPSF],["roe","ROE",PCT],["per","PER",MX],["pbr","PBR",MX],["evebitda","EV/EBITDA",MX]].forEach(function(x){put(ws,fs,fc0,x[1],null,{font:{bold:/^(rev|op|ni|eps)$/.test(x[0])}});sumIdx.forEach(function(ci,j){if(ci<0)return;put(ws,fs,fc0+1+j,{f:"=IF("+q(N.fin)+"!"+A(c0+ci,KM[x[0]],true)+"=\"\",\"\","+q(N.fin)+"!"+A(c0+ci,KM[x[0]],true)+")"},x[2],ci>=nY?{font:{color:{argb:"FF"+CL.steel}}}:null)});rowLine(ws,fs,fc0,fc0+sumCols.length,"EEF0F4");fs++});
    /* charts on cover */
    var sumCat=q(N.fin)+"!$"+colL(c0+Math.max(0,nY-3))+"$"+(KM_START-1)+":$"+colL(cEnd)+"$"+(KM_START-1),sr2=function(rr){return q(N.fin)+"!$"+colL(c0+Math.max(0,nY-3))+"$"+rr+":$"+colL(cEnd)+"$"+rr};
    var sc3=cols.slice(Math.max(0,nY-3));
    charts.push({sheet:N.sum,at:{c0:6,r0:fs+1,c1:13,r1:fs+17},spec:{kind:"combo",title:L("매출 · 영업이익률","Revenue · OP margin"),series:[{name:L("매출액","Revenue"),cat:sumCat,catCache:sc3,val:sr2(KM.rev),valCache:revC.slice(Math.max(0,nY-3)),color:"#1F2A5C",points:sc3.map(function(y,i){return Math.max(0,nY-3)+i>=nY?{i:i,color:"#9AA3B5"}:null}).filter(Boolean)},{name:L("영업이익률 (우)","OP margin (R)"),type:"line",cat:sumCat,catCache:sc3,val:sr2(KM.opm),valCache:opmC.slice(Math.max(0,nY-3)),color:"#C8102E",marker:1}],y2:{fmt:"0%"}}});
    charts.push({sheet:N.sum,at:{c0:1,r0:kd+1,c1:5,r1:kd+17},spec:{kind:"line",title:L("주가 vs ","Price vs ")+(px.iname||"")+L(" (1년, 시작=100)"," (1Y, =100)"),series:[
      {name:meta.ticker||meta.name,type:"line",cat:q(N.px)+"!$M$"+pr0+":$M$"+PN,val:q(N.px)+"!$E$"+pr0+":$E$"+PN,color:"#1F2A5C",width:1.75},
      {name:px.iname||L("지수","Index"),type:"line",cat:q(N.px)+"!$M$"+pr0+":$M$"+PN,val:q(N.px)+"!$F$"+pr0+":$F$"+PN,color:"#9AA3B5",width:1.5}],catFmt:"yy.mm",skip:Math.max(1,Math.round(lastN/4)),y1:{fmt:"0"}}});
    /* thesis */
    var th=fs+19;sec(ws,th,7,13,L("투자 포인트 (자동 초안 · 직접 다듬어 쓰세요)","Investment points (auto draft · edit freely)"));th++;
    var paras=(D.auto&&D.auto.length?D.auto:[L("① 사업 · 경쟁력: ","① Business: "),L("② 실적 · 성장 동력: ","② Earnings drivers: "),L("③ 밸류에이션 · 목표주가: ","③ Valuation: ")]).slice(0,4);
    paras.forEach(function(p){ws.mergeCells(th,7,th+3,13);var x=ws.getCell(th,7);x.value=p;x.font=font({size:9.5});x.alignment={wrapText:true,vertical:"top"};th+=4});
    sec(ws,th,7,13,L("리스크","Risks"));th++;ws.mergeCells(th,7,th+2,13);var rk=ws.getCell(th,7);rk.value=L("· (예) 수요 둔화 · 경쟁 심화 · 환율 · 규제","· e.g. demand slowdown · competition · FX · regulation");rk.font=font({size:9.5,color:{argb:"FF"+CL.sub}});rk.alignment={wrapText:true,vertical:"top"};
    note(ws,Math.max(th+4,kd+19),2,L("SAFE Terminal에서 자동 생성 · 투자 권유 아님 · 수치 출처는 '출처·주석' 시트 참고","Auto-generated by SAFE Terminal · not investment advice · see Notes for sources"),{c:11});
    ws.pageSetup={orientation:"landscape",fitToPage:true,fitToWidth:1,fitToHeight:0,paperSize:9};

    /* =================== images =================== */
    if(W.img){ws=W.img;title(ws,L("터미널 차트 (그림)","Terminal charts (images)"),L("SAFE Terminal 화면에서 그대로 가져온 차트","Charts captured from SAFE Terminal"),12);var ir=5;
      D.imgs.forEach(function(im){try{var b64=String(im.dataUrl).split(",")[1];var id=wb.addImage({base64:b64,extension:"png"});put(ws,ir,2,im.title,null,{font:{bold:true,color:{argb:"FF"+CL.navy}}});var w=Math.min(900,im.w||800),h=Math.round(w*(im.h||400)/(im.w||800));ws.addImage(id,{tl:{col:1,row:ir},ext:{width:w,height:h}});ir+=Math.ceil(h/20)+3}catch(e){}})}

    /* =================== notes =================== */
    ws=W.src;title(ws,L("출처 · 주석","Sources · notes"),L("생성: ","Generated: ")+new Date().toISOString().slice(0,16).replace("T"," ")+" UTC",8);ws.getColumn(2).width=28;ws.getColumn(3).width=90;var nr=5;
    var nl=function(a,b){put(ws,nr,2,a,null,{font:{bold:true}});put(ws,nr,3,b);ws.getCell(nr,3).alignment={wrapText:true,vertical:"top"};rowLine(ws,nr,2,3,"EEF0F4");nr++};
    (D.sources||[]).forEach(function(s){nl(s[0],s[1])});
    nl(L("파란 칸","Blue cells"),L("직접 바꿔도 되는 입력값입니다. 바꾸면 연결된 수식 · 차트가 함께 다시 계산됩니다.","Editable inputs; linked formulas and charts recalculate."));
    nl(L("F 열 (회색 파랑)","F columns"),L("시장 컨센서스 추정치 (가능한 경우). 추정 모델 시트는 시나리오별 자체 추정입니다.","Market consensus where available. The Model sheet holds scenario-based estimates."));
    nl(L("단위","Units"),UN+L(" · 주당 값은 ",", per-share values in ")+CUR);
    nl(L("주의","Disclaimer"),L("학회 학습용 자료이며 투자 권유가 아닙니다. 자동 매핑된 계정은 공시 원문과 다를 수 있으니 중요한 값은 원문으로 확인하세요.","For educational use only; not investment advice. Auto-mapped lines may differ from filings."));

    var buf=await wb.xlsx.writeBuffer();
    return root.SXChart.inject(JSZip,buf,charts);
  }
  root.SXBook={build:build};
})(typeof window!=="undefined"?window:globalThis);
