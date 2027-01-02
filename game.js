const $ = (id) => document.getElementById(id);
// video game
const cv=$("cv"),g=cv.getContext("2d"),hero=new Image();
hero.src=getComputedStyle(document.querySelector("footer .pk")).backgroundImage.slice(5,-2);
const R=(a,b)=>a+Math.random()*(b-a),near=(a,b,d=34)=>Math.hypot(a.x-b.x,a.y-b.y)<d,say=t=>$("msg").textContent=t;
const doors=[["Moat",60,90,"Muddy boots","Collect 12 muddy footprints. Avoid the frogs!"],["Stables",320,60,"Left-handed","Catch the runaway horse 6 times."],["Kitchen",580,90,"Red scarf","Grab 12 clues while pies fly."],["Armoury",60,340,"Opens 1.d4","Step on the stones 1 to 10 in order. Avoid the guards."],["Tower",580,340,"Wears a ring","Survive the rolling barrels for 45 seconds."],["Throne",320,370,"",""],["",-999,-999,"",""],["Orchard",190,215,"","Throw knives to slice 15 flying fruits. Watch out for bees."],["Ropes",450,215,"","Cut 8 ropes to free the royal court. Bats are in the way."],["Dungeon",190,370,"","Hit the dungeon ogre 15 times."]];
const suspects=["Mina|clean boots, left, red, d4, ring","Alphonso|muddy, right, red, d4, ring","Kesar|muddy, left, blue, d4, ring","Totapuri|muddy, left, red, d4, ring","Neelam|muddy, left, red, e4, ring","Jester|muddy, left, red, d4, no ring"];
let P,won,hearts,room,foes,items,score,time,safe,target=null,keys={},last=0,running=false,finished;
function hub(x=320,y=210){room=-1;P={x,y};foes=[];items=[];hearts=3}
function enter(i){
 if(i===5&&won.size<8){P.y-=50;return say(`The throne door is locked. You have ${won.size} of 8 levels.`)}
 room=i;P={x:320,y:210};hearts=3;score=0;time=0;safe=2;items=[];foes=[];
 const foe=(n,e,v)=>{for(let k=0;k<n;k++)foes.push({x:k%2?600:40,y:R(30,390),vx:R(v*.6,v)*(k%2?-1:1),vy:R(-v,v),e})};
 const item=(e,x=R(40,600),y=R(40,380))=>items.push({x,y,e});
 if(i===0){for(let k=0;k<12;k++)item("👣");foe(5,"🐸",110)}
 if(i===1){item("🐴",80,80);foe(3,"🌾",120)}
 if(i===2){for(let k=0;k<12;k++)item("🔎");foe(7,"🥧",170)}
 if(i===3){for(let k=1;k<=10;k++)item(k,70+(k*7%10)*55,k%2?R(40,180):R(240,380));foe(4,"💂",100)}
 if(i===4)foe(8,"🛢️",150);
 if(i===5){suspects.forEach((n,k)=>item("🥭",90+(k%3)*230,k<3?110:310));items.forEach((t,k)=>t.n=k);P={x:320,y:210};say("Walk into the guilty mango. "+suspects.map(t=>t.replace("|",": ")).join(" / "))}
  if(i===7){for(let k=0;k<15;k++){item(["🍎","🍐","🍉"][k%3]);Object.assign(items[k],{vx:R(-90,90),vy:R(-90,90)})}foe(3,"🐝",130)}
 if(i===8){for(let k=0;k<8;k++){item("🪢",60+k*74,40+k%3*55);Object.assign(items[k],{vx:k%2?80:-80,vy:0})}foe(4,"🦇",140)}
 if(i===9){item("👹",100,80);Object.assign(items[0],{vx:150,vy:110})}
 shots=[];if(i!==5)say(doors[i][4]+" Press E or use Throw Knife to attack.");
}
function win(){won.add(room);const d=doors[room];hub();say((d[3]?`CLUE FOUND: the killer has this trait: ${d[3]}.`:"Level cleared!")+(won.size===8?" The throne door is open!":""))}
function hurt(){safe=1.5;if(--hearts<1){const i=room;if(i===6){boss();say("Totapuri got away! Try the chase again.")}else{enter(i);say("Squished! Try again. "+doors[i][4])}}}
let gap,scroll,stuck,shots=[],mouse=null,face={x:0,y:-1},cool=0;
function boss(){room=6;P={x:320,y:360};hearts=3;safe=2;time=0;gap=100;scroll=0;shots=[];stuck=0;target=null;items=[{x:320,y:60}];foes=[];say("Totapuri runs! Steer left and right to dodge, and catch up with him.")}
function toss(at=mouse){
 if(!running||room<0||cool>0||stuck)return;
 const x=at?at.x-P.x:face.x,y=at?at.y-P.y:face.y,l=Math.hypot(x,y)||1;
 shots.push({x:P.x,y:P.y,vx:x/l*600,vy:y/l*600});cool=.35;
}
function fly(dt){
 cool-=dt;
 for(const k of shots){k.x+=k.vx*dt;k.y+=k.vy*dt;
  for(const f of foes)if(!(f.off>0)&&near(k,f,30)){f.off=3;k.hit=true}
  if(room===7||room===8){const n=items.findIndex(t=>near(k,t,30));if(n>=0){items.splice(n,1);score++;k.hit=true}}
  if(room===9&&items[0]&&near(k,items[0],42)){k.hit=true;score++}
 }
 shots=shots.filter(k=>!k.hit&&k.x>-20&&k.x<660&&k.y>-20&&k.y<440);
}
let hp,dash,volley;
function duel(){gap=0;hp=10;hearts=8;P={x:320,y:370};foes=[];shots=[];safe=2;time=0;dash=0;volley=0;say("BOSS FIGHT! Dodge his seeds and charges, and hit him with 10 knives.")}
function fight(dt){
 const b=items[0],rage=hp<=4;time+=dt;dash+=dt;
 if(dash>(rage?6:9)){if(!b.charge)b.charge={x:P.x,y:P.y};const c=b.charge,x=c.x-b.x,y=c.y-b.y,l=Math.hypot(x,y);
  if(l<12){dash=0;b.charge=null}else{const v=Math.min(l,(rage?260:200)*dt);b.x+=x/l*v;b.y+=y/l*v}}
 else{b.x+=(320+Math.sin(scroll/140)*240-b.x)*3*dt;b.y+=(80-b.y)*3*dt}
 scroll+=(rage?220:150)*dt;
 if(time>(rage?1.4:1.8)){time=0;const a=Math.atan2(P.y-b.y,P.x-b.x),n=++volley%3?(rage?1:0):(rage?2:1);
  for(let k=-n;k<=n;k++)foes.push({x:b.x,y:b.y,vx:Math.cos(a+k*.35)*130,vy:Math.sin(a+k*.35)*130,e:"🌰"})}
 for(const f of foes){f.x+=f.vx*dt;f.y+=f.vy*dt;if(typeof f.off==='number')f.off-=dt}
 foes=foes.filter(f=>f.x>-30&&f.x<670&&f.y>-30&&f.y<450&&!(f.off>0));
 if(safe<0&&(near(P,b,44)||foes.some(f=>near(P,f,24)))){safe=2.5;if(--hearts<1)return duel()}
 for(const k of shots)if(near(k,b,40)&&!k.hit){k.hit=true;hp--}
 shots=shots.filter(k=>!k.hit);
 if(hp<=0){stuck=.01;foes=[];shots=[]}
}
function chase(dt){
 const b=items[0];
 if(stuck){stuck+=dt;if(stuck>2.5){finished=true;running=false;say("The knife goes through Baron Totapuri's head and he becomes royal mango salad. The Golden Seed is back and you are Royal Detective!");rain($("msg").textContent)}return}
 if(gap<=0)return fight(dt);
 scroll+=260*dt;time+=dt;b.x=320+Math.sin(scroll/(gap>0?230:330))*200;b.y=60+gap*.4;
 gap-=2.5*dt;if(gap<=0)return duel();
 if(time>.55){time=0;foes.push({x:R(140,500),y:-30,e:["🪨","🛢️","🌵"][Math.floor(R(0,3))]})}
 foes.forEach(f=>{f.y+=260*dt;f.off-=dt});foes=foes.filter(f=>f.y<450);
 for(const f of foes)if(!(f.off>0)&&safe<0&&near(P,f,32)){safe=1.5;gap=Math.min(100,Math.max(gap,0)+12);if(--hearts<1)return boss()}
}
function drawChase(){
 const b=items[0];g.fillStyle="#4f7d3c";g.fillRect(0,0,640,420);g.fillStyle="#b9935a";g.fillRect(100,0,440,420);
 g.fillStyle="#000";for(let y=-100;y<500;y+=100){const yy=y+scroll%100;put("🌲",45,yy,46);put("🌲",595,yy+50,46);g.fillStyle="#fff6";g.fillRect(316,yy,8,45);g.fillStyle="#000"}
 foes.filter(f=>!(f.off>0)).forEach(f=>{disc(f.x,f.y,"#fff",24);put(f.e,f.x,f.y,34)});
 if(stuck){disc(b.x,b.y,"#ffd23f",34);put("😵",b.x,b.y,44);put("🔪",b.x+6,b.y-30,48);put("✨",b.x-48,b.y-20);put("✨",b.x+50,b.y+14)}else{disc(b.x,b.y,"#ffd23f",30);put("🥭",b.x,b.y,44)}
 for(const k of shots)put("🔪",k.x,k.y,30);
 g.globalAlpha=safe>0?.5:1;g.drawImage(hero,P.x-24,P.y-24,48,48);g.globalAlpha=1;
 g.fillStyle="#fff";put("❤️".repeat(hearts),60,20,20);put(gap>0?`Distance ${Math.ceil(gap)} m`:hp<=4?"HE IS FURIOUS!":"BOSS FIGHT",530,20,20);
 if(gap<=0&&!stuck){g.fillStyle="#2b1638";g.fillRect(170,36,300,16);g.fillStyle=hp<=4?"#ff3b30":"#ffd23f";g.fillRect(173,39,294*hp/10,10)}
}
function update(dt){
 let dx=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0),dy=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0);
 if(target&&!near(P,target,8)){dx=target.x-P.x;dy=target.y-P.y}
 const m=Math.hypot(dx,dy)||1;if(dx||dy)face={x:dx/m,y:dy/m};P.x=Math.max(20,Math.min(620,P.x+dx/m*210*dt));P.y=Math.max(20,Math.min(400,P.y+dy/m*210*dt));
 if(room<0){doors.forEach((d,i)=>{if(room<0&&near(P,{x:d[1],y:d[2]}))enter(i)});return}
 safe-=dt;fly(dt);
 if(room===6){if(gap>0)P.y=360;return chase(dt)}
 time+=dt;
 for(const f of foes){if(f.off>0){f.off-=dt;continue}f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.x<20||f.x>620)f.vx*=-1,f.x=Math.max(20,Math.min(620,f.x));if(f.y<20||f.y>400)f.vy*=-1,f.y=Math.max(20,Math.min(400,f.y));if(safe<0&&near(P,f,28))return hurt()}
 if(room===1){const t=items[0],ax=t.x-P.x,ay=t.y-P.y,l=Math.hypot(ax,ay)||1;
  if(l<170){t.x+=ax/l*150*dt;t.y+=ay/l*150*dt}
  t.x=Math.max(30,Math.min(610,t.x));t.y=Math.max(30,Math.min(390,t.y));
  if((t.x<40||t.x>600)&&(t.y<40||t.y>380))t.x=320,t.y=210;
  if(near(P,t)){score++;t.x=P.x<320?R(420,600):R(40,220);t.y=R(40,380);if(score===6)return win()}
 }else if(room===5){for(const t of items)if(near(P,t,36)){if(t.n===3)return boss();P={x:320,y:210};target=null;say(suspects[t.n].split("|")[0]+" is innocent! Check your clues.")}}
 else if(room>6){
  for(const t of items){t.x+=t.vx*dt;t.y+=t.vy*dt;if(t.x<30||t.x>610)t.vx=t.x<30?Math.abs(t.vx):-Math.abs(t.vx);if(t.y<30||t.y>390)t.vy=t.y<30?Math.abs(t.vy):-Math.abs(t.vy)}
  if(room===9){const t=items[0];if(score>=15)return win();if(safe<0&&near(P,t,44))return hurt();if(time>1.1){time=0;const a=Math.atan2(P.y-t.y,P.x-t.x);foes.push({x:t.x,y:t.y,vx:Math.cos(a)*170,vy:Math.sin(a)*170,e:"🌰"});if(foes.length>6)foes.shift()}}
  else if(!items.length)win()}
 else if(room===4){if(time>=45)win()}
 else for(let k=0;k<items.length;k++){const t=items[k];if(near(P,t)&&(room!==3||t.e===score+1)){items.splice(k,1);score++;if(!items.length)win();break}}
}
function disc(x,y,c,r){g.fillStyle=c;g.strokeStyle="#c1121f";g.lineWidth=4;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.fillStyle="#000"}
function put(e,x,y,z=32){g.font=z+"px sans-serif";g.fillText(e,x,y)}
function draw(){
 if(room===6){g.textAlign="center";g.textBaseline="middle";return drawChase()}
 g.textAlign="center";g.textBaseline="middle";g.fillStyle=["#6b8f7a","#c9a15c","#d8b48a","#8d8a99","#5d5580","#a8455c","#a8455c","#5f9e4a","#7d6a94","#4a4a55","#7a9e5a"].at(room);g.fillRect(0,0,640,420);
 g.fillStyle="#0002";for(let x=0;x<640;x+=64)for(let y=0;y<420;y+=64)if((x+y)%128)g.fillRect(x,y,64,64);
 if(room<0)doors.forEach((d,i)=>{g.fillStyle="#2b1638";g.fillRect(d[1]-34,d[2]-30,68,60);put(won.has(i)?"✅":i===5&&won.size<8?"🔒":"🚪",d[1],d[2]);g.fillStyle="#fff";put(d[0],d[1],d[2]+(i===5?-44:44),18)});
 for(const t of items){g.fillStyle="#000";if(typeof t.e==="number"){g.fillStyle="#fff0c2";g.beginPath();g.arc(t.x,t.y,18,0,7);g.fill();g.fillStyle="#2b1638";put(t.e,t.x,t.y,20)}else{put(t.e,t.x,t.y,room===5||room===6?52:32);if(room===5){g.fillStyle="#fff";put(suspects[t.n].split("|")[0],t.x,t.y+42,18)}}}
 for(const f of foes.filter(f=>!(f.off>0))){disc(f.x,f.y,"#fff",22);put(f.e,f.x,f.y,34)}
 if(room>=0)for(const k of shots)put("🔪",k.x,k.y,30);
 g.globalAlpha=safe>0&&room>=0?.5:1;g.drawImage(hero,P.x-22,P.y-22,44,44);g.globalAlpha=1;g.fillStyle="#000";
 if(room>=0&&room!==5){g.fillStyle="#fff";put("❤️".repeat(hearts)+(room===4?`  ${Math.ceil(45-time)}s`:`  ${score}`),90,20,20)}
}
let clockT=0;
function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;const r=cv.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){clockT+=dt;update(dt)}draw();if(running)requestAnimationFrame(loop)}
let code="";
addEventListener("keydown",e=>{code=(code+e.key).slice(-3);if(code!=="555"||/INPUT|SELECT/.test(e.target.tagName))return;code="";
 $("play").onclick({target:$("play")});boss();duel();scroll=0;cv.scrollIntoView({block:"center"})},true);
$("play").onclick=e=>{won=new Set;clockT=0;finished=false;hub();say("Enter a door to search for a clue.");e.target.textContent="Start again";cv.focus({preventScroll:true});if(!running){running=true;last=0;requestAnimationFrame(loop)}};
const point=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*420/r.height}};
// Keyboard movement works even when a touch control has focus.
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(!running || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
 if(k==='e'){e.preventDefault();toss();return;}
 if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){keys[k]=true;e.preventDefault();}
});
window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
cv.onblur=()=>{keys={};target=null};
// Tap/click the floor to walk there. Use E or the Throw Knife button to attack.
cv.onpointerdown=e=>{cv.focus({preventScroll:true});e.preventDefault();target=point(e)};
cv.onpointermove=e=>{if(e.pointerType==='mouse')mouse=point(e)};
cv.onpointerleave=()=>mouse=null;
const throwButton=document.getElementById('throwKnife');
if(throwButton) throwButton.addEventListener('click',()=>{cv.focus({preventScroll:true});toss()});
document.querySelectorAll('[data-game-dir]').forEach(button=>{
 const dir=button.dataset.gameDir;
 const start=e=>{e.preventDefault();keys[dir]=true;button.setPointerCapture?.(e.pointerId)};
 const stop=e=>{e.preventDefault();keys[dir]=false};
 button.addEventListener('pointerdown',start);
 ['pointerup','pointercancel','lostpointercapture','pointerleave'].forEach(name=>button.addEventListener(name,stop));
});
