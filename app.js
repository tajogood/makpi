const $=s=>document.querySelector(s), num=n=>n.toLocaleString('ko-KR')
let d,year,seed=0
function original(){
 $('#caption').textContent=year+'년 원본'
 $('#save').href=$('#old').src=year+'.webp'
 $('dialog').showModal()
}
function bars(box,arr,label,unit){
 let peak=Math.max(...arr),idx=arr.indexOf(peak)
 box.innerHTML='<div class="bars">'+arr.map((n,i)=>`<button aria-label="${label(i)} ${num(n)}${unit}"><i style="height:${Math.max(2,74*n/peak)}%"></i>${arr.length===24&&i%3?'&nbsp;':label(i)}</button>`).join('')+'</div><small></small>'
 function show(i){
 box.querySelectorAll('.bars button').forEach((b,j)=>b.classList.toggle('active',j===i))
 box.querySelector('small').textContent=label(i)+' · '+num(arr[i])+unit+(arr[i]===peak?'　★ 최다':'')
 }
 box.querySelectorAll('button').forEach((b,i)=>b.onclick=b.onfocus=b.onmouseenter=()=>show(i))
 show(idx)
}
function selectWord(i){
 let [k,v,m,list]=d.words[i]
 let top=list[0][1],leaders=list.filter(r=>r[1]===top).map(r=>d.people[r[0]].name)
 let winner=leaders[0]+(leaders.length>1?' 외 '+(leaders.length-1)+'명':'')
 document.querySelectorAll('.rank').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('#focus').textContent=k+' · '+num(v)+'회'
 $('#champ').innerHTML=`<span>★ ${k}왕　${winner} · ${num(top)}회</span><span>전체 순위 ›</span>`
 $('#wordRanks').innerHTML=`<div class="row"><h2>${year}년 단어별 순위</h2><button onclick="this.closest('dialog').close()">닫기 ✕</button></div>
 <select aria-label="순위를 볼 단어" onchange="selectWord(+this.value);document.querySelector('#wordRanks select').focus()">${d.words.map(([t,n],j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+t+' · '+num(n)+'회</option>').join('')}</select>
 <small>‘${k}’ 사용 횟수 · 전체 ${num(v)}회 중 비율</small>
 ${list.map(([id,n])=>`<div class="member" style="--pct:${100*n/top}%"><span>${list.findIndex(r=>r[1]===n)+1}</span><b>${d.people[id].name}</b><strong>${num(n)}회</strong><small>${(100*n/v).toFixed(1)}%</small></div>`).join('')}
 <small>한 번 이상 쓴 사람만 표시해요. 횟수가 같으면 공동 순위예요.</small>`
 $('#detail').innerHTML=`<div class="row"><b>${k}</b><strong>${num(v)}회</strong></div><button class="winner" onclick="openRanks()">${leaders.length>1?"공동 ":""}1위　${winner} · ${num(top)}회　›</button><div id="trend"></div><small>${Object.keys(data).map(y=>{let n=data[y].words.find(w=>w[0]===k);return y.slice(2)+'년 '+(n?num(n[1]):'—')}).join(' · ')}</small>`
 bars($('#trend'),m,i=>i+1+'월','회')
}
function openRanks(){
 $('#wordRanks').showModal()
 $('#wordRanks').scrollTop=0
}
function cloud(){
 let c=$('#cloud');if(!c)return
 c.replaceChildren()
 let W=c.clientWidth,H=c.clientHeight,rects=[],scale=Math.sqrt(W*H/250000)
 let colors=['#d4ff70','#ff916b','#fff7db','#86dfda','#ffcc66','#ffb5cc','#bcbeff']
 d.words.forEach(([k,n],i)=>{
 let b=document.createElement('button');b.textContent=k;b.title=k+' '+num(n)+'회';b.onclick=()=>selectWord(i)
 b.style.color=colors[(i+seed)%colors.length];c.append(b)
 let size=Math.min(W/(k.length+.2),scale*(12+90*Math.pow(n/d.words[0][1],.6)),scale*(i===0?109:i===1?76:i===2?64:15+170/(i+1)))
 if(year===2027)size=Math.min(size,W/k.length*.8,scale*(i?29:72))
 for(;size>=Math.min(13,scale*14);size*=.88){
 b.style.fontSize=size+'px'
 let w=b.offsetWidth+8,h=b.offsetHeight+6
 for(let j=0;j<2600;j++){
 let angle=j*.39+i*1.3+seed*2.4,r=Math.sqrt(j/2600)*.66
 let x=W*(.5+r*Math.cos(angle))-w/2,y=H*(.5+r*Math.sin(angle))-h/2
 if(x<0||x+w>W||y<0||y+h>H||rects.some(([a,b,u,v])=>a<x+w&&a+u>x&&b<y+h&&b+v>y))continue
 rects.push([x,y,w,h]);b.style.left=x+4+'px';b.style.top=y+3+'px';return
 }
 }
 b.remove()
 })
}
function activity(type){
 document.querySelectorAll('.plot button[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===type))
 bars($('#chart'),d[type],i=>type==='hours'?i+'시':type==='months'?i+1+'월':'월화수목금토일'[i]+'요일','건')
}
function render(){
 year=Number(location.hash.slice(1));if(![2021,2022,2023,2024,2025,2026,2027].includes(year))year=2026
 d=data[year];seed=0
 $('nav').innerHTML=Array.from({length:7},(_,i)=>`<button aria-pressed="${year===2021+i}" onclick="location.hash='${2021+i}'">${2021+i}</button>`).join('')
 $('#tag').textContent=year===2027?'새해 첫날':year+'년'
 if(!d){$('#view').innerHTML=`<div id="archive" class="plot"><div class="row"><h2>${year}년 워드클라우드</h2><button class="plain" onclick="original()">원본 보기 ↗</button></div><img src="${year}.webp" alt="${year}년 워드클라우드" onclick="original()"><small>이 해는 대화 파일 없이 옛 그림만 남아 있어요.</small></div>`;return}
 let cards=[['주고받은 톡',num(d.total)+'건','대화한 날 '+d.days+'일','M5 20Q-3 3 14 3T15 23L4 27Z M9 12h2m3 0h2m3 0h2'],['가장 시끄러운 날',d.best[0].slice(5).replace('-','.') ,'하루에 '+num(d.best[1])+'건','M4 6h22v20H4Z M9 3v6m12-6v6M4 12h22M10 18h4'],['폭풍 채팅',d.peak[1]+'건 / 분',d.peak[0]+'의 1분간','M18 2L4 17h9l-1 11 14-17h-9Z'],['ㅋㅋ가 담긴 톡',num(d.laugh)+'건',d.longest?'최장 기록은 ㅋ '+d.longest+'개 연속':'아직 웃음 대기 중','M28 15a13 13 0 1 1-26 0 13 13 0 1 1 26 0M8 12l3-2 1 3m6 0 1-3 3 2M9 17q6 10 12 0Z']]
 $('#view').innerHTML=`<div class="layout"><section class="panel"><div class="row"><h2>워드클라우드</h2><div class="tools">${year<2026?'<button onclick="original()">옛 그림 ↗</button>':''}<button onclick="seed++;cloud()">↻ 섞기</button></div></div><div id="cloud"></div><div class="row"><button id="champ" onclick="openRanks()"></button></div><div class="row"><small>단어를 눌러 보세요</small><strong id="focus" aria-live="polite"></strong></div></section>
 <aside><div class="row"><h2>올해의 단어 TOP 5</h2><span style="color:#f66a3e;font-size:23px">★</span></div><div>${d.words.slice(0,5).map(([k,v],i)=>`<button class="rank" onclick="selectWord(${i})"><i>0${i+1}</i><b>${k}</b><span>${num(v)}회</span></button>`).join('')}</div><div id="detail"></div></aside></div>
 <div class="stats">${cards.map(([title,n,s,p])=>`<article><svg viewBox="0 0 30 30"><path d="${p}" stroke="#1c332b" fill="${title==='폭풍 채팅'?'#ff865f':'none'}" stroke-width="2.2" stroke-linejoin="round"/></svg>${title}<strong>${n}</strong><small>${s}</small></article>`).join('')}</div>
 <section class="plot"><div class="row"><h2>언제 제일 떠들었을까?</h2><div class="tools">${['hours','week','months'].map((t,i)=>`<button data-mode="${t}" onclick="activity('${t}')">${['시간별','요일별','월별'][i]}</button>`).join('')}</div></div><div id="chart"></div></section>`
 $('#tag').textContent=year===2027?'2027.1.1 14:42까지':year===2024?'2024.4.23부터':year+'년'
 selectWord(0);activity('hours');cloud();members()
}
window.onhashchange=render;window.onresize=cloud;render()
function members(){
 let modes={n:['수다왕','메시지','건'],first:['첫 톡왕','날짜가 바뀌고 첫 톡을 보낸 날','일'],laugh:['웃음왕','ㅋㅋ가 들어간 톡','건'],night:['새벽반','0시부터 오전 6시 전까지 보낸 톡','건'],photos:['사진왕','사진 전송 메시지','건']}
 let section=document.createElement('section')
 section.className='plot members'
 section.innerHTML='<div class="row"><h2>막피 시상식</h2><small>참여자 '+d.people.length+'명 · 이름을 눌러 보세요</small></div><div class="tools" id="modes"></div><div class="duo"><div id="people"></div><div id="person"></div></div>'
 $('.stats').after(section)
 function rank(mode){
 let people=[...d.people].sort((a,b)=>b[mode]-a[mode])
 $('#modes').innerHTML=Object.entries(modes).map(([k,[s]])=>`<button data-cat="${k}" aria-pressed="${k===mode}">${s}</button>`).join('')
 $('#modes').querySelectorAll('button').forEach(b=>b.onclick=()=>rank(b.dataset.cat))
 $('#people').innerHTML=people.map((p,i)=>`<button class="member" style="--pct:${100*p[mode]/(people[0][mode]||1)}%"><span>${people.findIndex(q=>q[mode]===p[mode])+1}</span><b>${p.name}</b> ${num(p[mode])}${modes[mode][2]}</button>`).join('')
 function profile(i){
 let p=people[i]
 $('#people').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('#person').innerHTML=`<small>${modes[mode][1]} · ${num(p[mode])}${modes[mode][2]}</small><h2>${p.name}</h2><strong>전체 톡의 ${(p.n*100/d.total).toFixed(1)}% · ${num(p.n)}건</strong><p>자주 쓴 말</p>${p.fav.map(([k,n])=>`<span>${k} ${num(n)}회</span>`).join('')||'순위에 든 단어가 없어요'}<p>시간대별 메시지</p><div id="timeline"></div>`
 bars($('#timeline'),p.hours,i=>i+'시','건')
 }
 $('#people').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{profile(i);if(innerWidth<741)$('#person').scrollIntoView({block:'nearest'})})
 profile(0)
 }
 rank('n')
}
