'use strict';
const el=id=>document.getElementById(id);
const series=[
 [804,695,758,881,833,996,724,426,1084,482,568],
 [914,814,874,877,926,810,613,310,913,726,474],
 [746,677,1274,711,781,884,608,539,815,642,573],
 [658,576,771,884,847,704,525,1250,556,791,689]
];
let bm=false, selected=0, paired=true;
const tr=(a,b)=>bm?b:a, f=x=>String(+x.toPrecision(6));
function calculate(data){
 const y=data.map(row=>row.at(-1)), n=y.length, sum=a=>a.reduce((v,x)=>v+x,0);
 const mean=a=>a[0]+sum(a.map(t=>t-a[0]))/n;
 const m=mean(y), dev=y.map(t=>t-m), ss=sum(dev.map(t=>t*t));
 const v=ss/(n-1), sd=Math.sqrt(v), sorted=y.slice().sort((a,b)=>a-b);
 const median=(sorted[Math.floor(n/2)]+sorted[Math.floor((n-1)/2)])/2;
 if(data[0].length===1)return {m,median,v,sd,ss};
 const x=data.map(row=>row[0]), mx=mean(x), dx=x.map(t=>t-mx);
 const xx=sum(dx.map(t=>t*t)), xy=sum(dx.map((t,i)=>t*dev[i]));
 if(!xx||!ss)throw Error(tr('Both X and Y must vary to calculate correlation.','X dan Y mesti berubah untuk mengira korelasi.'));
 const slope=xy/xx, intercept=m-slope*mx, r=Math.max(-1,Math.min(1,xy/Math.sqrt(xx*ss)));
 const sse=sum(dev.map((t,i)=>(t-slope*dx[i])**2));
 return {m,mx,xx,xy,ss,slope,intercept,r,sse,se:Math.sqrt(sse/(n-2))};
}
function draw(data,a){
 const x=data.map((d,i)=>paired?d[0]:i+1),y=data.map(d=>d.at(-1));
 const lo=Math.min(...x),hi=Math.max(...x),line=t=>paired?a.m+a.slope*(t-a.mx):a.m;
 const bottom=Math.min(...y,line(lo),line(hi)),top=Math.max(...y,line(lo),line(hi));
 const X=t=>90+460*(t-lo)/(hi-lo),Y=t=>top===bottom?120:215-190*(t-bottom)/(top-bottom);
 let svg='<svg viewBox="0 0 610 265" role="img" aria-labelledby="plotname" fill="#304c59" font-size="15">';
 for(let i=0;i<=4;i++){
  const t=bottom+(top-bottom)*i/4,u=lo+(hi-lo)*i/4;
  if(i===0||top!==bottom)svg+='<path stroke="#dae5e5" d="M85 '+Y(t)+'H565"/><text x="78" text-anchor="end" y="'+(Y(t)+5)+'">'+Number(t.toPrecision(4))+'</text>';
  if(paired||Number.isInteger(u))svg+='<text text-anchor="middle" x="'+X(u)+'" y="239">'+Number(u.toPrecision(4))+'</text>';
 }
 svg+='<text x="320" y="262">'+(paired?'X':tr('Row','Baris'))+'</text><text x="8" y="15">Y</text><path stroke="#bf5818" stroke-width="3" d="M90 '+Y(line(lo))+'L550 '+Y(line(hi))+'"/>';
 x.forEach((t,i)=>svg+='<circle cx="'+X(t)+'" cy="'+Y(y[i])+'" r="5" fill="#006958" opacity=".8"><title>'+t+', '+y[i]+'</title></circle>');
 el('plot').innerHTML=svg+'</svg>';
}
function update(){
 for(const id of ['metrics','plot','work','message'])el(id).replaceChildren();
 [...el('sets').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
 el('guide').textContent=paired?tr('X and Y per row. Separate with a comma or tab.','X dan Y setiap baris. Pisahkan dengan koma atau tab.'):tr('One Y value per row.','Satu nilai Y setiap baris.');
 el('plotname').textContent=paired?tr('Y against X · fitted line','Y melawan X · garis regresi'):tr('Y in row order · mean line','Y mengikut baris · garis min');
 try{
  const lines=el('rows').value.replace(/\r?\n$/, '').split(/\r?\n/);
  if(lines.length<(paired?3:2)||lines.length>2000)throw Error(tr('Enter '+(paired?3:2)+' to 2,000 rows.','Masukkan '+(paired?3:2)+' hingga 2,000 baris.'));
  const data=lines.map((line,i)=>{
   const cols=line.split(/[,\t]/).map(t=>t.trim());
   if(cols.length!==(paired?2:1)||cols.some(t=>!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(t)||Math.abs(+t)>1e9||(t.split('.')[1]||'').length>6))throw Error(tr('Check row ','Semak baris ')+(i+1)+tr('. Use decimals up to 6 places, magnitude ≤ 10⁹.','. Maksimum 6 tempat perpuluhan, magnitud ≤ 10⁹.'));
   return cols.map(Number);
  });
  const a=calculate(data),n=data.length;
  const metrics=paired?{n,r:a.r,'R²':a.r*a.r,[tr('Slope','Kecerunan')]:a.slope}:{n,[tr('Mean','Min')]:a.m,Median:a.median,[tr('Sample SD','Sisihan piawai sampel')]:a.sd};

  for(const [key,value] of Object.entries(metrics)){
   const box=document.createElement('div'),b=document.createElement('b');
   box.textContent=key;b.textContent=f(value);box.append(b);el('metrics').append(box);
  }
  draw(data,a);
  el('work').textContent=paired?
   'x̄ = '+f(a.mx)+'   ȳ = '+f(a.m)+'\nSxx = Σ(x−x̄)² = '+f(a.xx)+'   Syy = Σ(y−ȳ)² = '+f(a.ss)+'\nSxy = Σ(x−x̄)(y−ȳ) = '+f(a.xy)+'\nb = Sxy/Sxx = '+f(a.slope)+'   a = ȳ−bx̄ = '+f(a.intercept)+'\nŷ = '+f(a.intercept)+(a.slope<0?' − ':' + ')+f(Math.abs(a.slope))+'x\nr = Sxy/√(Sxx Syy) = '+f(a.r)+'\ns = √(Σ(y−ŷ)²/(n−2)) = '+f(a.se):
   'ȳ = Σy / n = '+f(a.m)+'\nΣ(y−ȳ)² = '+f(a.ss)+'\ns² = '+f(a.ss)+' / '+(n-1)+' = '+f(a.v)+'\ns = √(s²) = '+f(a.sd)+'\nSE(ȳ) = s / √n = '+f(a.sd/Math.sqrt(n));
  el('message').textContent=!paired?tr('The standard error assumes independent readings with common variance. Keep the original order to spot drift.','Ralat piawai mengandaikan bacaan bebas dengan varians yang sama. Kekalkan urutan asal untuk melihat hanyutan.'):
   selected===1?tr('The points curve. A straight line misses the bend even with a high correlation.','Titik membentuk lengkung. Garis lurus tidak menangkap bentuk ini walaupun korelasi tinggi.'):
   selected===2?tr('Inspect the unusual response at X = 13 before interpreting the slope.','Semak nilai Y yang luar biasa pada X = 13 sebelum mentafsir kecerunan.'):
   selected===3?tr('Only one observation has X = 19. Remove it and a slope cannot be estimated.','Hanya satu cerapan mempunyai X = 19. Tanpanya kecerunan tidak dapat dianggarkan.'):
   tr('Check for curvature and influential points. A fitted line alone cannot establish causation.','Semak kelengkungan dan titik berpengaruh. Garis regresi sahaja tidak membuktikan sebab dan akibat.');
 }catch(e){el('message').textContent=e.message;}
}
function choose(i){
 if(selected>=0 || !el('rows').value || confirm(tr('Replace your data with an example?','Gantikan data anda dengan contoh?')))example(i);
}
function example(i){
 selected=i;
 el('rows').value=series[i].map((v,j)=>(paired?((i===3?(j===7?19:8):[10,8,13,9,11,14,6,4,12,7,5][j])+', '):'')+v/100).join('\n');
 update();
}
series.forEach((_,i)=>{const b=document.createElement('button');b.textContent='Set '+(i+1);b.onclick=()=>choose(i);el('sets').append(b)});
el('mode').onchange=()=>{
 const next=!el('mode').selectedIndex;
 if(selected<0&&el('rows').value&&!confirm(tr('Replace your data with an example?','Gantikan data anda dengan contoh?'))){el('mode').selectedIndex=paired?0:1;return}
 paired=next;example(Math.max(0,selected));
};
el('clear').onclick=()=>{el('rows').value='';selected=-1;update()};
el('reset').onclick=()=>choose(Math.max(selected,0));
el('rows').oninput=()=>{selected=-1;update()};
const labels={lang:'English',title:'Apakah yang tersembunyi di sebalik purata?',intro:'Bandingkan empat set data dengan ringkasan yang hampir sama. Ubah satu nilai dan perhatikan perubahan garis regresi.',input:'Cerapan',clear:'Kosongkan',reset:'Pulihkan contoh',steps:'Tunjukkan pengiraan',teach:'Latihan kelas',tag:'MAKMAL KUALITI BERSTATISTIK / ANALISIS PENEROKAAN'};
el('lang').onclick=()=>{
 bm=!bm;document.documentElement.lang=bm?'ms':'en';
 for(const k in labels){const old=el(k).textContent;el(k).textContent=labels[k];labels[k]=old}
 el('mode')[0].textContent=tr('Linear regression','Regresi linear');el('mode')[1].textContent=tr('Descriptive statistics','Statistik deskriptif');info();update();
};
function info(){
 el('exercise').textContent=tr('Predict which set fits a straight line. Compare r and the plots. Defend your choice, then remove the eighth row of set 4 and explain the result.','Ramalkan set yang sesuai dengan garis lurus. Bandingkan r dan graf. Jelaskan pilihan anda, kemudian padam baris kelapan set 4 dan terangkan hasilnya.');
 el('safety').textContent=tr('For learning. Use anonymous data only. Calculations stay in this tab. No uploads or analytics. GitHub Pages serves the site.','Untuk pembelajaran. Gunakan data tanpa identiti sahaja. Pengiraan kekal dalam tab ini. Tiada muat naik atau analitik. Laman dihoskan oleh GitHub Pages.');
}
info();example(0);
if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');

