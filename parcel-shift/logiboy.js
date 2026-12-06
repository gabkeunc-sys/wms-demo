
// 문래 저녁 배송 배경음악과 작업 효과음
const $=id=>document.getElementById(id);
const soundtrack=new Audio('audio/depot-chip.mp3');
soundtrack.loop=true;
soundtrack.preload='none';
let ac,music,fx;
function volume(){if(!ac)return;music.gain.cancelScheduledValues(ac.currentTime);music.gain.setTargetAtTime(($('musicVol').value/100)**1.6*.47,ac.currentTime,.04);fx.gain.setTargetAtTime(($('fxVol').value/100)**1.6*.65,ac.currentTime,.04)}
function voice(bus,n,t,len,g,wave='sine',bend=0){const osc=ac.createOscillator(),env=ac.createGain();osc.type=wave;let f=440*2**((n-69)/12);osc.frequency.setValueAtTime(f,t);if(bend)osc.frequency.exponentialRampToValueAtTime(f*2**(bend/12),t+len);env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(g,t+.009);env.gain.exponentialRampToValueAtTime(.0001,t+len);osc.connect(env).connect(bus);osc.start(t);osc.stop(t+len+.015)}
function bell(bus,n,t,d,g){voice(bus,n,t,d,g);voice(bus,n+12,t,d*.45,g*.22,'triangle');voice(bus,n+19,t,d*.27,g*.09)}
async function soundOn(){
 if(!ac){
  ac=new AudioContext();const limiter=ac.createDynamicsCompressor();limiter.connect(ac.destination);
  music=ac.createGain();fx=ac.createGain();music.connect(limiter);fx.connect(limiter);
  ac.createMediaElementSource(soundtrack).connect(music);volume();
 }
 setMusicStage();const ready=ac.resume();soundtrack.play().catch(()=>{});await ready;
}
function rustle(t,len,g,frequency){const count=Math.ceil(ac.sampleRate*len),buffer=ac.createBuffer(1,count,ac.sampleRate),samples=buffer.getChannelData(0);let seed=17;for(let i=0;i<count;i++){seed=(seed*16807)%2147483647;samples[i]=seed/1073741824-1}const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),env=ac.createGain();source.buffer=buffer;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.8;env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(g,t+.008);env.gain.exponentialRampToValueAtTime(.0001,t+len);source.connect(filter).connect(env).connect(fx);source.start(t)}
function setMusicStage(){
 const file=phase>=3?'express-chip.mp3':'depot-chip.mp3';
 if(!soundtrack.src.endsWith('/'+file)){soundtrack.src='audio/'+file;if(ac&&!document.hidden)soundtrack.play().catch(()=>{})}
}
function duckMusic(t,seconds){
 const level=($('musicVol').value/100)**1.6*.47;
 music.gain.cancelScheduledValues(t);music.gain.setTargetAtTime(level*.28,t,.015);music.gain.setTargetAtTime(level,t+seconds,.11);
}
function truckDoor(t){
 duckMusic(t,.47);rustle(t,.16,.28,1300);voice(fx,43,t+.12,.24,.54,'triangle',-20);
 rustle(t+.12,.10,.6,540);voice(fx,72,t+.27,.045,.16,'square',-8);voice(fx,57,t+.33,.075,.22,'square',-12);
}
function engineStart(t){
 duckMusic(t,1.12);for(let i=0;i<4;i++){voice(fx,36+i,t+i*.065,.055,.15,'square',-3);rustle(t+i*.065,.05,.18,900)}
 voice(fx,32,t+.25,.48,.26,'sawtooth',16);voice(fx,40,t+.65,.53,.19,'sawtooth',11);
 voice(fx,33,t+.26,.88,.38,'triangle',16);rustle(t+.78,.30,.13,2350)
}
function cue(kind){if(!ac)return;const t=ac.currentTime+.012;
 if(kind==='scan'){voice(fx,84,t,.065,.105,'square');voice(fx,91,t+.074,.09,.09,'square');return}
 if(kind==='load'){rustle(t,.15,.24,1450);voice(fx,55,t+.065,.16,.31,'triangle',-12);bell(fx,72,t+.15,.12,.11);return}
 if(kind==='truckDoor'){truckDoor(t);return}
 if(kind==='engine'){engineStart(t);return}
 const notes={start:[72,76,79],deliver:[79,83,86],late:[72,69],win:[72,76,79,84,88]}[kind];notes.forEach((n,i)=>bell(fx,n,t+i*.105,kind==='win'?.47:.29,.24))}
$('musicVol').oninput=volume;$('fxVol').oninput=volume;
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){soundtrack.pause();ac.suspend()}else soundOn().catch(()=>{})});
// 좌표 한 칸은 작업 통로 또는 배송 구간의 이동 시간을 나타낸다.
const orders=[
 {id:'A',name:'문래 책방',item:'포장 봉투',color:'#ffd077',s:[1,1],d:[1,1],limit:33},
 {id:'B',name:'양평 꽃집',item:'리본 세트',color:'#efaab6',s:[3,1],d:[1,3],limit:42},
 {id:'C',name:'당산 공방',item:'면장갑',color:'#9ad5df',s:[3,3],d:[3,3],limit:50},
 {id:'D',name:'영등포 카페',item:'종이컵',color:'#b8d59c',s:[1,3],d:[3,1],limit:56}
];
const missions={
 evening:{title:'문래 저녁 배송',brief:'책방이 먼저 문을 닫습니다. 짧은 동선으로 네 곳을 정시에 방문하세요.',limits:[33,42,50,56],base:36},
 bouquet:{title:'화환 긴급 출고',brief:'양평 꽃집의 행사 화환이 18:26까지 도착해야 합니다. B를 피킹한 뒤 다른 선반에서 작업할 때마다 고정끈 점검에 2분이 듭니다.',limits:[39,26,49,55],base:36},
 market:{title:'야시장 우회 배송',brief:'18:25까지 양평 꽃집에 야시장 물품을 전달하세요. 서쪽 A·B와 동쪽 C·D 사이를 건널 때마다 통제로 5분이 추가됩니다.',limits:[34,25,48,43],base:45}
};
let mission='evening',handling=0;
function configureMission(){
 orders.forEach((order,i)=>{order.limit=missions[mission].limits[i]});
 orders[1].item=mission==='bouquet'?'행사 화환':mission==='market'?'야시장 장식':'리본 세트';
 if($('missionTitle'))$('missionTitle').textContent=missions[mission].title;
 if($('deadlines')){const strip=$('deadlines');strip.replaceChildren();for(const o of orders){const cell=el('span',''),tag=el('b',o.id+' '+o.name);cell.title=o.name+' 마감 '+fmt(o.limit);cell.style.setProperty('--c',o.color);cell.append(tag,document.createTextNode(fmt(o.limit)));strip.append(cell)}}
}
function extraHandling(){return mission==='bouquet'&&picked.includes(1)?2:0}
const dock=[0,1],dist=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]),fmt=m=>(18+Math.floor(m/60))+':'+String(m%60).padStart(2,'0');
let phase,mins,picked,stack,loads,drops,where,walk,reshuffle,drive,msg,prior;
function reset(){handling=0;phase=0;mins=0;picked=[];stack=[];loads=[];drops=[];where=dock;walk=0;reshuffle=0;drive=0;msg='18시 출고조 집합! 한 대의 탑차로 네 곳의 주문을 배달합니다.'}
const palette=['#f7c15b','#dc8498','#65adb9','#87aa73'];
function start(){runId=crypto.randomUUID();reset();phase=1;msg='카트가 출고장에 있습니다. 첫 번째로 방문할 선반을 고르세요.';soundOn().then(()=>cue('start')).catch(()=>{});render()}
function pick(i){const o=orders[i],m=dist(where,o.s);const extra=extraHandling();handling+=extra;walk+=m;mins+=m+1+extra;where=o.s;picked.push(i);cue('scan');msg=o.name+' 주문 스캔 · 카트 이동 '+m+'분 + 피킹 1분'+(extra?' + 고정끈 점검 2분':'')+'.';render()}
function toDock(){const m=dist(where,dock);mins+=m;walk+=m;where=dock;phase=2;msg='카트 복귀 '+m+'분. 탑차 뒤쪽 문 하나로 짐을 싣고 내립니다.';cue('load');render()}
function load(i){loads.push(i);stack.push(i);mins++;msg=orders[i].name+' 상차 완료. 방금 실은 상자가 뒷문에 가장 가깝습니다.';if(loads.length===4){msg='네 상자 적재 완료. 탑차 뒷문을 닫았습니다.';cue('truckDoor')}else cue('load');render()}
function depart(){phase=3;where=dock;msg='출발합니다. 각 배송처의 마감과 뒷문 앞 상자를 함께 살펴보세요.';setMusicStage();cue('engine');render()}
function cost(i){return {road:dist(where,orders[i].d)*2+(mission==='market'&&((where[0]===3)!==(orders[i].d[0]===3))?5:0),blocks:stack.length-1-stack.indexOf(i)}}
function deliver(i){let {road,blocks}=cost(i);mins+=road+blocks*2+1;drive+=road;reshuffle+=blocks*2;where=orders[i].d;stack.splice(stack.indexOf(i),1);drops.push({i,at:mins,blocks});let late=mins>orders[i].limit;msg=orders[i].name+' '+fmt(mins)+' 인계 · 주행 '+road+'분 + 앞 상자 재취급 '+blocks*2+'분 + 인계 1분.';if(drops.length<4||ontime()!==4)cue(late?'late':'deliver');if(drops.length===4){phase=4;prior=lastGame?.player===player&&(lastGame.mission||'evening')===mission?lastGame:null;lastGame={player,mission,on:ontime(),mins,walk,reshuffle};enqueue();if(ontime()===4)cue('win')}render()}
function ontime(){return drops.filter(x=>x.at<=orders[x.i].limit).length}
function el(tag,txt,cls){const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=txt;return e}
function btn(txt,fn){const b=el('button',txt,'primary');b.onclick=fn;$('extra').append(b)}
function render(){
 document.body.dataset.phase=phase;
 try{sessionStorage.setItem('logiboy.run',JSON.stringify({phase,mins,picked,stack,loads,drops,where,walk,reshuffle,drive,msg,prior,runId,lastGame,player,mission,handling}))}catch{}
 $('hudPlayer').textContent=player||'참가 대기';
const names=['저녁 출고조','창고 피킹','탑차 상차','동네 배송','운행 결산'];
$('place').textContent=['문래 공동물류센터','문래 공동물류센터','2번 상차 도크','서남권 배송 지도','서남권 배송 지도'][phase];$('progress').textContent=names[phase];$('clock').textContent=fmt(mins);$('chapter').textContent=['EVENING SHIFT','01 / PICK','02 / LOAD','03 / DELIVER','SHIFT REPORT'][phase];
$('heading').textContent=['배송 임무 선택','선반을 눌러 피킹하세요','실을 상자를 고르세요','다음 배송지를 고르세요',ontime()===4?'네 곳 모두 정시 도착!':'오늘의 배송을 마쳤습니다'][phase];
$('hint').textContent=['책방 마감은 18시 33분. 창고 동선을 줄이고, 먼저 내릴 상자의 자리를 확보하세요. 선택할 때만 시간이 흐릅니다.','네 주문을 모아 출고장으로 돌아오세요. 선반 사이 이동 시간과 주문당 피킹 1분이 누적됩니다.','먼저 실은 상자는 안쪽에 놓입니다. 배송처 마감을 보고 상자를 실을 순서를 정하세요.','앞을 막는 상자 한 개를 내렸다 다시 싣는 데 2분, 주문 인계에 1분이 걸립니다.','주문 전표에서 약속 시각과 실제 도착 시각을 비교하세요.'][phase];
$('extra').replaceChildren();if(phase===0){$('hint').textContent=missions[mission].brief;makeNameForm()}else if(phase===4){$('extra').append(el('p',player+' · '+points(ontime(),mins)+'점','stat'),el('p','정시 '+ontime()+'/4건 · 총 '+mins+'분','stat'),el('p','카트 이동 '+walk+'분'+(handling?' · 고정끈 점검 '+handling+'분':'')+' · 피킹 4분 · 상차 4분 · 주행 '+drive+'분 · 재취급 '+reshuffle+'분 · 인계 4분','note'));if(prior)$('extra').append(el('p','직전 근무  정시 '+prior.on+'/4건 · '+prior.mins+'분','note'));btn('다음 임무로 출동',()=>{const ids=Object.keys(missions);mission=ids[(ids.indexOf(mission)+1)%ids.length];reset();configureMission();render()});btn('같은 임무 다시 도전',start);const sw=el('button','플레이어 변경','switchPlayer');sw.onclick=()=>{reset();render();$('playerName').focus();$('playerName').select()};$('extra').append(sw)}else{if(phase===1&&picked.length===4)btn('출고장 복귀 · '+dist(where,dock)+'분',toDock);if(phase===2&&loads.length===4)btn('탑차 출발',depart)}
if(phase===1&&mission==='bouquet')$('hint').textContent+=' 화환을 실은 뒤에는 피킹마다 2분이 추가됩니다.';
 if(phase===3&&mission==='market')$('hint').textContent+=' 표시된 주행 시간에는 권역 횡단 5분이 포함됩니다.';
 $('radio').textContent=phase===0?'18시 출고조 · 오늘 맡을 배송 임무를 선택하세요.':msg;draw();mapControls()}
function renderOrders(){$('ledger').replaceChildren();orders.forEach((o,i)=>{const drop=drops.find(v=>v.i===i),tr=el('tr','');[o.id,o.name,o.item,fmt(o.limit),drop?fmt(drop.at)+(drop.at<=o.limit?' 정시':' 지연'):stack.includes(i)?'차량 적재':picked.includes(i)?'피킹 완료':'대기'].forEach(v=>tr.append(el('td',v)));$('ledger').append(tr)})}
// 작은 등각 투영 무대. 모든 지형과 소품은 게임 좌표에 맞춰 그린다.
const board=$('board'),g=board?.getContext('2d');
if(board){board.width=288;board.height=184}
const black='#14152b',night='#252345',purple='#484067',steel='#667590',ice='#b9e8eb',teal='#45c2b4',gold='#ffd066',orange='#e88b49',red='#e96872',cream='#fff1c2';
function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h)}
function label(t,x,y,c=cream,size=9){g.fillStyle=c;g.font='bold '+size+'px monospace';g.textAlign='left';g.fillText(t,Math.round(x),Math.round(y))}
const pixels={
 worker:['...aaaa....','..abbbba...','.abbbbbba..','...cccac...','...ccccc...','....cc.....','..adddda...','.adbeebda..','.acbeebca..','...bbbb....','...baab....','..aaa.aaa..'],
 truck:['..aaaaaaaaaaaa......','.aeeeeeeeeeeeeaaa...','.aebbbbbbbbbbeecca..','.aebbbbbbbbbbeeccca.','.aeeeeeeeeeeeeddddda','.addddddddddddddddda','..aaffaa......aaffaa','...affa........affa.'],
 tree:['....aa....','..aabba...','.abbbcca..','abbcccbbba','.abbbcbba.','..aaaaaa..','....dd....','...adda...']};
function sprite(name,x,y,colors,scale=1){pixels[name].forEach((row,j)=>[...row].forEach((v,i)=>{if(colors[v])rect(x+i*scale,y+j*scale,scale,scale,colors[v])}))}
function crate(x,y,w,h,c){rect(x,y,w,h,black);rect(x+1,y+1,w-2,h-3,c);rect(x+2,y+2,w-4,1,cream);rect(x+(w>>1)-1,y+1,3,4,cream);rect(x+2,y+h-4,w-4,1,'#935841')}
function skyline(){for(const [i,c] of ['#3b365d','#625075','#a8687d','#e59a7a'].entries())rect(0,i*6,288,7,c);
 rect(225,4,14,12,gold);rect(228,2,8,16,gold);
 for(let i=0;i<24;i++){let x=i*13-4,h=4+i*7%15;rect(x,29-h,11,h,purple);for(let j=0;j<h-2;j+=5)rect(x+2,27-h+j,2,1,orange)}
 rect(0,28,288,4,black)}
function warehouse(){rect(0,0,288,184,night);for(let y=31;y<184;y+=12)for(let x=(y%2)*6;x<288;x+=18){rect(x,y,17,11,'#264a52');rect(x+1,y+10,16,1,'#33606a')}
 rect(0,0,288,32,'#183e50');for(let x=6;x<286;x+=34){rect(x,3,29,17,black);rect(x+2,5,25,12,steel);rect(x+3,6,10,7,ice);rect(x+15,6,10,7,'#8ab2c9');rect(x+1,19,27,2,purple)}
 for(let x=12;x<285;x+=54){rect(x,0,2,8,black);rect(x-5,8,12,3,gold);rect(x-3,11,8,2,cream)}
 rect(0,26,288,4,black);for(let x=1;x<288;x+=17)rect(x,26,10,2,gold);
 for(const y of [86,151]){rect(10,y,266,2,'#7a725f');for(let x=12;x<280;x+=13)rect(x,y,7,1,gold)}
 rect(5,57,27,17,black);label('DOCK',8,69,teal,8)}
function rackAt(x,y,i,done){rect(x-22,y-32,44,32,black);rect(x-20,y-30,40,28,'#164457');rect(x-23,y-35,46,3,orders[i].color);rect(x+20,y-30,4,34,'#102d3c');
 for(let row=0;row<2;row++){let sy=y-27+row*12;for(let k=0;k<3;k++){if(done&&row===0&&k===1)continue;crate(x-18+k*12,sy,11,9,k===1?orders[i].color:orange)}rect(x-20,sy+9,40,2,ice)}
 rect(x-21,y-33,2,34,teal);rect(x+19,y-33,2,34,teal)}
function roadMap(){skyline();rect(0,32,288,152,'#337b70');for(let y=34;y<184;y+=8)for(let x=3+(y%3);x<288;x+=11)rect(x,y,2,1,'#82967b');
 for(const y of [82,147]){rect(0,y-2,288,17,ice);rect(0,y,288,13,'#233349');for(let x=1;x<288;x+=13)rect(x,y+6,6,1,gold)}
 for(const x of [83,211]){rect(x-6,33,15,151,'#233349');for(let y=37;y<183;y+=12)rect(x+1,y,1,5,gold)}
 for(const x of [73,201])for(const y of [81,146])for(let k=0;k<4;k++)rect(x-4,y+k*4,4,2,cream);
 for(const x of [5,137,265])for(const y of [41,104,164])sprite('tree',x,y,{a:black,b:'#398774',c:'#77bf94',d:orange})}
const signs=['BOOK','BLOOM','ART','CAFE'];
function storeAt(x,y,i){const c=orders[i].color;rect(x-22,y-36,43,35,black);rect(x-20,y-32,39,29,'#ed9650');rect(x-22,y-37,43,3,ice);rect(x-18,y-30,34,9,night);label(signs[i],x-14,y-23,c,8);
 for(let k=0;k<7;k++)rect(x-21+k*6,y-19,6,5,k%2?cream:c);rect(x-17,y-13,17,10,teal);rect(x-15,y-12,2,7,ice);rect(x+3,y-14,10,13,purple);rect(x+5,y-12,6,6,ice)}
function badge(x,y,i,done){rect(x,y,13,12,black);rect(x+1,y+1,11,9,done?teal:orders[i].color);label(orders[i].id,x+4,y+9,black,9)}
function loading(){skyline();rect(0,32,288,100,'#4c4b64');for(let x=0;x<288;x+=12)rect(x,33,2,87,purple);rect(0,124,288,60,'#264a52');for(let x=0;x<288;x+=18)rect(x,157,10,2,gold);
 rect(55,55,195,83,black);rect(57,57,191,78,ice);rect(62,62,182,65,night);rect(64,64,178,60,purple);
 for(let k=0;k<4;k++){let x=67+k*43;rect(x,85,39,36,night);if(k<stack.length){const i=stack[k];crate(x+1,88,37,32,orders[i].color);label(orders[i].id,x+14,111,black,15)}}
 rect(14,96,42,41,black);rect(17,99,36,31,teal);rect(22,88,30,15,teal);rect(26,91,23,13,ice);rect(26,93,2,10,steel);rect(14,119,7,4,gold);rect(16,136,235,6,black);
 for(const x of [30,210]){rect(x,133,20,16,black);rect(x+4,136,12,10,steel);rect(x+8,139,4,4,ice)}
 for(let k=0;k<9;k++)rect(248+k*3,130+k*2,5,3,steel);label('CAB',66,77,ice);label('DOOR >',201,77,gold);label('DOCK 02',8,48,gold)}
let marker=dock.slice(),prevPhase=-1,frame;
function draw(){
 cancelAnimationFrame(frame);if(!board.clientWidth)return;
 if(prevPhase!==phase){marker=where.slice();prevPhase=phase}
 if(phase===2){loading();return}
 const city=phase>=3;if(city){roadMap();if(mission==='market'){for(let y of [82,147]){rect(141,y-2,12,4,black);for(let j=0;j<3;j++)rect(142+j*4,y-2,2,3,gold)}label('DETOUR +5',120,126,gold,8)}}else warehouse();
 const xpos=n=>19+n*64,ypos=n=>54+n*32.5;
 for(const [i,o] of orders.entries()){const [u,v]=city?o.d:o.s,x=xpos(u),y=Math.round(ypos(v));const done=city?drops.some(d=>d.i===i):picked.includes(i);
 if(mission==='bouquet'&&i===1){rect(x+13,y-46,2,9,teal);rect(x+10,y-47,8,4,red);rect(x+12,y-49,4,8,red);rect(x+13,y-46,2,2,gold)}if(city)storeAt(x,y-4,i);else rackAt(x,y-4,i,done);if(done){rect(x-8,y-23,16,10,night);label('OK',x-6,y-15,teal,8)}badge(x-27,y-39,i,done)}
 const moving=dist(marker,where)>.02;
 if(moving){const axis=Math.abs(marker[0]-where[0])>.012?0:1;marker[axis]+=(where[axis]-marker[axis])*.18}else marker=where.slice();
 const x=xpos(marker[0]),y=ypos(marker[1]);if(city)sprite('truck',x-19,y-5,{a:black,b:cream,c:ice,d:'#fd713d',e:gold,f:steel},2);else{
 sprite('worker',x-11,y-13,{a:black,b:'#fa7738',c:'#ffc791',d:'#ffac3f',e:cream},2);crate(x+2,y-2,10,8,gold);rect(x+2,y+6,12,2,steel);rect(x+3,y+8,2,2,black);rect(x+11,y+8,2,2,black)}
 if(moving)frame=requestAnimationFrame(draw)
}
function mapControls(){
 if(!board)return;
 const art=board.parentElement;
 art.querySelectorAll('.mapTarget').forEach(button=>button.remove());
 if(phase<1||phase>3)return;
 const scale=Math.min(art.clientWidth/288,art.clientHeight/184);
 if(!scale)return;
 const left=(art.clientWidth-288*scale)/2,top=(art.clientHeight-184*scale)/2;
 orders.forEach((order,i)=>{
  const done=phase===1?picked.includes(i):phase===2?loads.includes(i):!stack.includes(i);
  if(done)return;
  const loadingBay=phase===2,[u,v]=phase===3?order.d:order.s;
  const x=loadingBay?47+i*65:19+u*64,y=loadingBay?154:34+v*32.5;
  const button=el('button',loadingBay?order.id:'','mapTarget');
  button.classList.toggle('parcel',loadingBay);
  button.style.setProperty('--tint',order.color);
  const width=Math.max(42,(loadingBay?33:42)*scale),height=Math.max(40,(loadingBay?22:31)*scale);
  Object.assign(button.style,{width:width+'px',height:height+'px',left:Math.max(0,Math.min(art.clientWidth-width,left+x*scale-width/2))+'px',top:Math.max(0,Math.min(art.clientHeight-height,top+y*scale-height/2))+'px'});
  const road=phase===3?cost(i):null;
  const detail=loadingBay?order.name:phase===1?'이동 '+dist(where,order.s)+'분':'주행 '+road.road+' · 재취급 '+road.blocks*2+'분';
  button.append(el('span',detail,'targetDetail'));
  button.setAttribute('aria-label',order.id+' '+order.name+' '+detail);
  button.onclick=()=>[null,pick,load,deliver][phase](i);art.append(button);
 });
}
if(board)new ResizeObserver(mapControls).observe(board.parentElement);
const scoreApi='https://ykbqtumseihaozznaoid.supabase.co/rest/v1';
const publicKey='sb_publishable_vCVe6t4TaDY54r_aOtUd0Q_wLdc-cEi';
const prefix='parcelShift.pending.';
let player='',runId='',recordVersion=0,sending=false,lastGame=null;
const outbox=new Map();
try{player=localStorage.getItem('parcelShift.name')||''}catch{}
function points(on,time){return on*200+Math.max(0,200-4*Math.max(0,time-missions[mission].base))}
function makeNameForm(){
 const form=el('form',''),label=el('label','플레이어 이름 또는 별명');
 const field=el('input','');field.id='playerName';field.maxLength=16;field.required=true;field.value=player;field.autocomplete='off';label.htmlFor=field.id;
 field.oninput=()=>field.setCustomValidity('');
 const picker=el('select','');picker.id='missionSelect';const missionLabel=el('label','배송 임무');missionLabel.htmlFor=picker.id;
 for(const [id,m] of Object.entries(missions)){const opt=el('option',m.title);opt.value=id;picker.append(opt)}picker.value=mission;
 picker.onchange=()=>{mission=picker.value;configureMission();$('radio').textContent='배차 접수 · '+missions[mission].title;$('hint').textContent=missions[mission].brief;try{const saved=JSON.parse(sessionStorage.getItem('logiboy.run'));if(saved){saved.mission=mission;sessionStorage.setItem('logiboy.run',JSON.stringify(saved))}}catch{}};
 form.append(missionLabel,picker,label,field,el('p','같은 이름의 기록은 합산됩니다. 순위표에 표시할 별명을 입력하세요.','note'),el('button','▶  근무 시작','primary'));
 form.onsubmit=e=>{e.preventDefault();const name=field.value.trim().normalize('NFC');if(!name){field.setCustomValidity('이름을 입력하세요.');field.reportValidity();return}player=name;try{localStorage.setItem('parcelShift.name',name)}catch{}start();refreshBoard()};$('extra').append(form)
}
function enqueue(){
 const route=ids=>ids.map(i=>orders[i].id).join('');
 const row={mission,run_id:runId,nickname:player,pick_route:route(picked),load_route:route(loads),delivery_route:route(drops.map(d=>d.i))};
 outbox.set(runId,row);try{localStorage.setItem(prefix+runId,JSON.stringify(row))}catch{}
 flushScores()
}
async function api(path,body){
 const response=await fetch(scoreApi+path,{method:'POST',headers:{apikey:publicKey,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify(body),signal:AbortSignal.timeout(18000)});
 if(!response.ok){const reason=await response.json();if(path==='/parcel_runs'&&reason.code==='23505')return;throw Error('HTTP '+response.status)}
 if(path.includes('/rpc/'))return response.json()
}
async function flushScores(){
 if(sending)return;sending=true;
 try{
  try{for(const key of Object.keys(localStorage)){if(key.startsWith(prefix)){const r=JSON.parse(localStorage.getItem(key));if(r)outbox.set(r.run_id,r)}}}catch{}
  for(const [id,row] of outbox){if($('syncMsg'))$('syncMsg').textContent='완료한 배송 기록을 등록하고 있습니다.';await api('/parcel_runs',row);try{localStorage.removeItem(prefix+id)}catch{}outbox.delete(id)}
  if($('syncMsg'))$('syncMsg').textContent='';
 }catch{if($('syncMsg'))$('syncMsg').textContent='기록 전송 대기 중입니다. 연결이 복구되면 다시 전송합니다.'}
 finally{sending=false;await refreshBoard()}
}
function rowText(body,cols){const tr=el('tr','');for(const col of cols)tr.append(el('td',String(col)));body.append(tr)}
let jointLeaders=[],leaderIndex=0;
function showLeader(){
 const leader=jointLeaders[leaderIndex];$('hudLeader').textContent=leader?leader.nickname:'첫 기록 대기';
 $('leaderTitle').textContent=jointLeaders.length>1?'공동 1위 '+(leaderIndex+1)+'/'+jointLeaders.length:'전체 1위';
}
setInterval(()=>{if(!document.hidden&&jointLeaders.length>1){leaderIndex=(leaderIndex+1)%jointLeaders.length;showLeader()}},4500);
async function refreshBoard(){
 const version=++recordVersion;
 try{const data=await api('/rpc/parcel_board',{player});if(version!==recordVersion)return;
 const leaders=$('leaders'),history=$('history');
 const winners=data.leaders.filter(r=>Number(r.place)===1);
 jointLeaders=winners;leaderIndex=leaderIndex<jointLeaders.length?leaderIndex:0;showLeader();
 $('hudLeader').title=winners.map(r=>r.nickname).join(' · ');
 $('hudScore').textContent=winners.length?winners[0].points+'점':'—';
 try{sessionStorage.setItem('logiboy.leaders',JSON.stringify(winners))}catch{}
 if(!leaders)return;leaders.replaceChildren();history.replaceChildren();
 const first=data.leaders[0];$('best').textContent=first?'역대 최고  '+first.points+'점':'첫 배송 기록을 기다립니다';
 for(const r of data.leaders)rowText(leaders,[r.place+'위',r.nickname,r.points+'점',r.runs+'회']);
 const me=data.personal;$('mine').textContent=me?player+' · 개인 최고 '+me.points+'점 · 전체 '+me.place+'위 · '+me.runs+'회':player?player+' · 등록된 기록 0회':'';
 for(const r of data.history)rowText(history,[missions[r.mission||'evening']?.title||'문래 저녁 배송',new Date(r.completed_at).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),r.points+'점',r.on_time+'/4건',r.minutes+'분']);
 $('past').hidden=!data.history.length;$('netMsg').textContent='';
 }catch{if(version===recordVersion){if($('hudLeader').textContent==='조회 중')$('hudLeader').textContent='연결 대기';else if($('hudScore').textContent!=='—')$('leaderTitle').textContent='최근 조회 1위';if($('netMsg'))$('netMsg').textContent='순위표를 불러오지 못했습니다. 새로고침으로 다시 연결하세요.'}}
}
if($('reloadScores'))$('reloadScores').onclick=flushScores;window.addEventListener('online',flushScores);
setInterval(()=>{if(!document.hidden)flushScores()},30000);

const root=document.documentElement;
function selectDevice(){
 const ua=navigator.userAgent,short=Math.min(screen.width,screen.height);
 const ipad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
 const tablet=ipad||/Tablet|PlayBook|Silk\//i.test(ua)||(/Android/i.test(ua)&&!/Mobile/i.test(ua));
 const phone=/iPhone|iPod|Android.+Mobile|Windows Phone/i.test(ua)||navigator.userAgentData?.mobile;
 const touch=matchMedia('(pointer: coarse)').matches;
 const family=tablet?'tablet':phone?'phone':touch?(short<600?'phone':'tablet'):'desktop';
 const orientation=matchMedia('(orientation: landscape)').matches?'landscape':'portrait';
 root.dataset.device=family==='desktop'?family:family+'-'+orientation;
 root.dataset.narrow=innerWidth<650?'yes':'no';root.dataset.short=innerHeight<=740?'yes':'no';
}
selectDevice();
window.addEventListener('resize',selectDevice);
matchMedia('(orientation: landscape)').addEventListener('change',selectDevice);

reset();
try{const saved=JSON.parse(sessionStorage.getItem('logiboy.run'));if(saved&&saved.phase>=0&&saved.phase<=4){({phase,mins,picked,stack,loads,drops,where,walk,reshuffle,drive,msg,prior,runId,lastGame,player}=saved);mission=Object.hasOwn(missions,saved.mission)?saved.mission:'evening';handling=saved.handling||0}}catch{}
configureMission();
$('hudPlayer').textContent=player||'참가 대기';
try{const leaders=JSON.parse(sessionStorage.getItem('logiboy.leaders'));if(Array.isArray(leaders)){jointLeaders=leaders;showLeader();$('hudScore').textContent=leaders.length?leaders[0].points+'점':'—'}}catch{}
if(board){
 new ResizeObserver(draw).observe(document.querySelector('.art'));render();
 if(phase>0){const resume=()=>{soundOn().catch(()=>{});document.removeEventListener('pointerdown',resume);document.removeEventListener('keydown',resume)};document.addEventListener('pointerdown',resume);document.addEventListener('keydown',resume)}
}
if($('ledger')){renderOrders();$('clock').textContent=fmt(mins)}
if($('playLink')&&phase>0)$('playLink').firstElementChild.textContent=phase===4?'배송 결과 보기':'배송 이어하기';
const settings=$('settings');$('settingsOpen').onclick=()=>settings.showModal();$('settingsClose').onclick=()=>settings.close();
for(const id of ['musicVol','fxVol']){const input=$(id);try{const v=localStorage.getItem('logiboy.'+id);if(v!==null)input.value=v}catch{}input.oninput=()=>{volume();try{localStorage.setItem('logiboy.'+id,input.value)}catch{}}}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
flushScores();
