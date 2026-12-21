// A schematic of the training paths. Opacity here is illustrative, not a learned weight.
(() => {
  const svg = document.querySelector('#diagram');
  const motion = document.querySelector('#motion');
  const mobile = matchMedia('(max-width:700px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, selected = -1;
  const lanes = [
    ['Math','数学','#397bf4','M18 5H6l7 7-7 7h12v-2M18 5v2'],
    ['Code','代码','#7951eb','M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16'],
    ['Science','科学','#0ca799','M9 3h6M10 3v7L4 19q0 2 2 2h12q2 0 2-2l-6-9V3M7 14h10'],
    ['Instruction','指令','#ed9129','M9 5h10v16H5V5h2M9 3h6v4H9zM8 12h8M8 16h5'],
    ['Tool use','工具','#eb558a','M14.5 4a5 5 0 0 0-6.1 6.7l-6 6a2.7 2.7 0 0 0 4 4l6-6a5.5 5.5 0 0 0 7-7l-4 4-3.2-3.2L16 4Z'],
    ['Reasoning','推理','#199ccc','M9 17C9 14 5 14 5 9a7 7 0 1 1 14 0c0 5-4 5-4 8zM10 21h4M12 17v-6M9.5 9l2.5 2 2.5-2']
  ];
  const many = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const grad = (id,colors,dir='x2="1" y2="1"') => '<linearGradient id="'+id+'" '+dir+'>'+
    colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const defs = '<defs>'+
    grad('pane',['#fbfeff','#c6cbff','#f4f1ff','#b6abff'])+
    grad('paneEdge',['#9dbaff','#836cf7','#5d3dd2','#ae92ff'])+
    grad('bar',['#fff','#dcd6ff','#baabff'])+
    grad('faceTop',['#baaaff','#9985ff','#6748f0','#956ffc'])+
    grad('faceLeft',['#c4bbff','#7958f8','#5432df','#4124c4'])+
    grad('faceRight',['#9186fb','#6949ee','#4a2acc','#7761fc'])+
    grad('beam',['#77a5ff','#7858eb','#a04efa','#6133e8'],'x2="1" y2="0"')+
    '<radialGradient id="haze"><stop stop-color="#9880fa" stop-opacity=".48"/><stop offset="1" stop-color="#9a84ef" stop-opacity="0"/></radialGradient>'+
    '<linearGradient id="light"><stop stop-color="#fff" stop-opacity=".13"/><stop offset=".48" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".15"/></linearGradient>'+
    '<pattern id="mesh" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1" fill="white" opacity=".95"/></pattern>'+
    '</defs>';

  function plate(x,z,scale) {
    const pattern = [[.7,.43,.85,.2,.95,.6],[.38,.93,.56,.72,.29,.86],[.83,.42,.91,.6,.34,.74]][z];
    const tracks = pattern.map((v,i)=>{
      const y = 28+i*31;
      return `<g transform="translate(13 ${y})">
        <rect width="76" y="-7" height="15" rx="7.5" fill="#6752c7" opacity=".22"/>
        <rect width="76" y="-8" height="15" rx="7.5" fill="#f9f9ff" stroke="#fff" opacity=".93"/>
        <rect width="${9+v*61}" y="-6.5" x="1.5" height="12" rx="6" fill="${lanes[i][2]}" opacity=".78"/>
        <rect width="${6+v*61}" y="-5" x="3" height="3" rx="2" fill="white" opacity=".32"/>
        <circle cx="${4+v*61}" cy="-.5" r="5.7" fill="white" stroke="${lanes[i][2]}" stroke-width="1.2"/>
      </g>`;
    }).join('');
    return `<g transform="translate(${x} 161) scale(${scale}) translate(0 -82) skewY(-24)">
      <rect x="6" y="5" width="104" height="210" rx="13" fill="url(#paneEdge)" fill-opacity=".45" stroke="#826bea" stroke-width="1.4"/>
      <rect width="104" height="210" rx="13" fill="url(#pane)" fill-opacity=".88" stroke="url(#paneEdge)" stroke-width="1.9"/>
      <rect x="2" y="2" width="100" height="206" rx="11" fill="url(#mesh)" fill-opacity=".68" stroke="#fff" stroke-width="2"/>
      <path d="M3 71 101 22v47L3 119Z" fill="white" opacity=".24"/>
      ${tracks}
      <path d="M13 199h77" stroke="white" stroke-width="1.6" opacity=".7"/>
      <path d="M107 18v176" stroke="white" opacity=".7"/>
    </g>`;
  }

  function student(x,small) {
    // An isometric stack with fine grid lines on all three faces.
    const tile = (y,i) => `<g transform="translate(0 ${y})">
      <path d="M-74 0 0 36 74 0v23L0 60l-74-37Z" fill="#5833d6"/>
      <path d="m-74 0 74 36v24l-74-37z" fill="url(#faceLeft)"/>
      <path d="M74 0 0 36v24l74-37z" fill="url(#faceRight)"/>
      <path d="M-74 0 0-36 74 0 0 37Z" fill="${i ? 'url(#faceTop)':'#c3baff'}" stroke="#efeaff" stroke-width="1.7"/>
      ${many(9,k=>{
        const t=(k+1)/10;
        return `<path d="M${-74+74*t} ${-36*t}l74 36.5v23 M${74-74*t} ${-36*t}l-74 36.5v23" fill="none" stroke="white" opacity=".32" stroke-width=".85"/>`;
      })}
      <path d="m-74 0 74 37 74-37M0 37v22" fill="none" stroke="white" stroke-width="1.7" opacity=".85"/>
      <path d="m-74 22 74 37 74-37" fill="none" stroke="white" stroke-width="1.3" opacity=".55"/>
      <path d="m-74 8 74 37 74-37M-74 16l74 37 74-37" fill="none" stroke="#dfdfff" stroke-width=".7" opacity=".37"/>
    </g>`;
    return `<g transform="translate(${x} 160) scale(${small?.83:1.02})">
      <ellipse cy="90" rx="119" ry="30" fill="url(#haze)"/>
      <path d="M-98 66 0 18 98 66 0 114Z M-87 66 0 24 87 66 0 108Z" fill="none" stroke="#ad9cfb" opacity=".5"/>
      ${tile(23,0)}${tile(-12,0)}${tile(-47,1)}
      <g transform="translate(0 -46) scale(1 .5)">
        <path d="M0-42C4-11 10-6 39 0 9 5 4 10 0 42-4 10-10 5-39 0-10-6-4-11 0-42" fill="white"/>
      </g>
    </g>`;
  }

  function stream(path,color,width,opacity) {
    return `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}"/>`;
  }
  function pulse(path,c,i) {
    return `<circle r="3.4" fill="${c}" stroke="#fff" stroke-width="1.3"><animateMotion path="${path}" dur="${3.9+i*.23}s" begin="-${1.4+i*.73}s" repeatCount="indefinite"/></circle>`;
  }
  function paint() {
    const small=mobile.matches, zh=document.documentElement.lang==='zh-CN';
    const start=small?105:237, gate=small?302:458, end=small?677:958;
    const scale=small?.78:1;
    const out=gate+218*scale;
    const width=small?760:1100;
    svg.setAttribute('viewBox','0 0 '+width+' 322');
    svg.setAttribute('aria-label',zh?'选择领域查看教师与共享学生之间的路径':'Select a domain to trace a teacher’s path through the gate');
    let incoming='', outgoing='', teachers='';
    lanes.forEach(([en,cn,color,icon],i)=>{
      const y=36+i*50, dest=161+(i-2.5)*27*scale, dy=161+(i-2.5)*14;
      const path=(k)=>`M${start} ${y} C${start+(gate-start)*.43} ${y+k*5} ${gate-95} ${dest+k*12} ${gate+35} ${dest+k*2}`;
      const weave=(k)=>`M${out-28} ${dest+k*2} C${out+55} ${dest+k*9} ${end-155} ${322-dy+k*11} ${end-60} ${dy+k*1.6}`;
      incoming+=`<g class="stream" data-lane="${i}">${stream(path(0),color,8,.07)}
        ${many(7,j=>stream(path((j-3)*.55),color,j===3?2.1:1,j===3?.85:.36))}
        ${pulse(path(0),color,i)}
        <circle cx="${start}" cy="${y}" r="4.2" fill="${color}" stroke="white" stroke-width="1.6"/></g>`;
      outgoing+=`<g class="stream" data-lane="${i}">
        ${many(9,j=>stream(weave((j-4)*.58),j%4===0?color:'url(#beam)',j===4?2.2:1.15,j===4?.88:.4))}
        ${pulse(weave(0),color,5-i)}</g>`;
      const label=zh?cn:en;
      teachers+=`<g class="teacher" role="button" tabindex="0" aria-label="${label}" aria-pressed="false" data-lane="${i}"
        style="color:${color}" transform="translate(${small?53:54} ${y})">
        <rect x="-4" y="-23" width="${small?60:188}" height="46" fill="transparent"/>
        <rect class="box" x="0" y="-18" width="36" height="36" rx="11" fill="${color}" fill-opacity=".09" stroke="${color}" stroke-opacity=".32"/>
        <path class="symbol" transform="translate(6 -12)" d="${icon}"/>
        ${small?'':`<text x="50" y="5.5">${label}</text>`}
      </g>`;
    });
    svg.innerHTML=defs+teachers+incoming+outgoing+
      `<ellipse cx="${gate+113*scale}" cy="286" rx="${173*scale}" ry="24" fill="url(#haze)"/>`+
      many(3,i=>plate(gate+60*i*scale,i,scale))+student(end,small);
    if(paused) svg.pauseAnimations();
    update(selected);
    svg.querySelectorAll('.teacher').forEach(t=>{
      const index=Number(t.dataset.lane);
      const toggle=()=>{selected=selected===index?-1:index;update(selected)};
      t.onclick=toggle;
      t.onpointerenter=e=>{if(e.pointerType==='mouse') update(index)};
      t.onpointerleave=()=>update(selected);
      t.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();toggle()}};
    });
    motionLabel();
  }
  function update(i) {
    svg.querySelectorAll('[data-lane]').forEach(g=>{
      const id=Number(g.dataset.lane);
      g.classList.toggle('faint',i!==-1&&i!==id);
      if(g.matches('.teacher')) g.setAttribute('aria-pressed',String(selected===id));
    });
  }
  function motionLabel(){
    const zh=document.documentElement.lang==='zh-CN';
    const desc=paused?(zh?'播放动画':'Play animation'):(zh?'暂停动画':'Pause animation');
    motion.setAttribute('aria-label',desc);
    motion.title=desc;
    motion.querySelector('use').setAttribute('href',paused?'#play':'#pause');
  }
  motion.onclick=()=>{
    paused=!paused;
    if(paused) svg.pauseAnimations(); else svg.unpauseAnimations();
    motionLabel();
  };
  mobile.addEventListener('change',paint);
  document.addEventListener('languagechange',paint);
  paint();
})();
