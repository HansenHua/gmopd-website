const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
let zh = false, stage = 0, model = '30';
const translate = (en,cn) => zh ? cn : en;
const strings=all('[data-zh]');
strings.forEach(el=>el.dataset.en=el.textContent);
$('#language').onclick = () => {
  zh = !zh;
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  strings.forEach(el => el.textContent = zh ? el.dataset.zh : el.dataset.en);
  $('h1[lang=en]').hidden=zh;
  $('h1[lang=zh-CN]').hidden=!zh;
  document.dispatchEvent(new Event('languagechange'));
  showFormula();
  showResults();
  closeMenu();
};

function closeMenu() {
  $('#links').classList.remove('open');
  $('#menu-toggle').setAttribute('aria-expanded','false');
  $('#menu-toggle use').setAttribute('href','#menu');
}
$('#menu-toggle').onclick = () => {
  const open = $('#links').classList.toggle('open');
  $('#menu-toggle').setAttribute('aria-expanded',String(open));
  $('#menu-toggle use').setAttribute('href',open?'#close':'#menu');
};
document.addEventListener('click',e=>{if(!e.target.closest('.tools')) closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
const sections = all('main>section');
function highlight() {
  const current = (window.innerHeight+window.scrollY>=document.body.scrollHeight-3) ?
    sections.at(-1) : sections.filter(el=>el.getBoundingClientRect().top<window.innerHeight*.3).pop();
  all('nav a').forEach(link=>{
    if(link.hash==='#'+current?.id)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',highlight,{passive:true});
highlight();

const dialog=$('dialog');
$('dialog code').textContent=$('#bib').textContent;
$('#cite').onclick=()=>dialog.showModal();
$('#dismiss').onclick=()=>dialog.close();
dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) dialog.close();
};
all('.copy').forEach(btn=>{
  btn.onclick=async()=>{
    const label=btn.querySelector('span');
    let copied=false;
    try {
      await navigator.clipboard.writeText($('#bib').textContent);
      copied=true;
    } catch {
      const range=document.createRange();
      range.selectNodeContents(dialog.open?$('dialog code'):$('#bib'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      copied=document.execCommand('copy');
      if(copied) window.getSelection().removeAllRanges();
    }
    label.textContent=copied?translate('Copied','已复制'):translate('Select and copy','请手动复制');
    setTimeout(()=>label.textContent=translate('Copy BibTeX','复制 BibTeX'),2000);
  };
});

const levels=[
  [47,62,45,55,68,58,43,62,52,60,51,46],
  [22,89,16,48,95,64,13,27,84,78,32,39],
  [51,69,38,45,78,57,36,51,65,64,44,50]
];
$('#ranks').innerHTML=levels[0].map(()=>'<span></span>').join('');
function showFormula() {
  const equations=[
    'θ = W₀ + B diag(ω) A',
    'ωᵢ = ω − η ∇<sub>ω</sub> fᵢ(ω)',
    'F<sub>ad</sub> = ∑ᵢ ρᵢ fᵢ(ωᵢ)'
  ];
  $('#formula-name').textContent=translate(['Shared gate','Teacher-specific gate','Updated shared gate'][stage],
    ['共享门控','领域专属门控','更新后的共享门控'][stage]);
  $('#equation').innerHTML=equations[stage];
  $('#formula-note').textContent=translate('Illustrative rank weights · rank 64 in training','秩权重示意图 · 训练时秩为 64');
  all('#ranks span').forEach((el,i)=>el.style.height=levels[stage][i]+'%');
  all('[data-stage]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.stage)===stage)));
}
all('[data-stage]').forEach(el=>el.onclick=()=>{stage=Number(el.dataset.stage);showFormula()});
showFormula();

const methods=['Initial student','RouteRL','RouteOPD','Mix-RL','MOPD','ExPO','ExOPD','SMOPD','Open-MOPD','GMOPD'];
const tests=['AIME25','LiveCodeBench v6','GPQA-Diamond','IFBench','BFCL-v4','MMLU-Pro'];
const colors=['#a6b1c7','#9ec7f5','#6c4ded'];
const visible=[4,1,9];
function showResults() {
  const data=benchmarks[model], rec=data[9][6].toFixed(2), size=model==='30'?'30B-A3B':model+'B';
  const domains=translate(['Math','Code','Science','Instruction','Tool use','Reasoning'],['数学','代码','科学','指令遵循','工具使用','通用推理']);
  all('[data-model]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.model===model)));
  $('#finding').innerHTML=translate(
    `On Qwen3-${size}, GMOPD achieves <strong>${rec}×</strong> average teacher recovery and scores higher than the routed teachers on all six benchmarks.`,
    `在 Qwen3-${size} 上，GMOPD 的平均教师恢复率为 <strong>${rec} 倍</strong>，六项基准得分均超过对应领域的教师。`);
  const legend=['MOPD',translate('Domain teacher','领域教师'),'GMOPD'];
  $('#legend').innerHTML=legend.map((v,i)=>`<span><i style="--color:${colors[i]}"></i>${v}</span>`).join('');
  $('#plot').innerHTML=domains.map((name,i)=>{
    const bars=visible.map((row,j)=>{
      const val=data[row][i].toFixed(1);
      return `<div title="${legend[j]} · ${val}%" aria-label="${legend[j]} ${val}%"><span style="--color:${colors[j]};--w:${val}%"></span>${val}</div>`;
    }).join('');
    return `<div class="result-row"><div class="benchmark">${name}<small>${tests[i]}</small></div><div class="bars">${bars}</div></div>`;
  }).join('');
  const num={'4':4,'8':5,'30':6}[model];
  $('#source').textContent=translate(`Benchmark scores (%) from Table ${num} · Qwen3-${size} · Non-thinking mode · Mean over three seeds.`,
    `基准得分（%）取自论文表 ${num} · Qwen3-${size} · 非思考模式 · 三次不同随机种子的均值。`);
  const columns=[translate('Method','方法'),...domains,...translate(['Avg. RecT','Worst RecT','Avg. RecOPD'],['平均 RecT','最差 RecT','平均 RecOPD'])];
  $('#scores').innerHTML='<thead><tr>'+columns.map(t=>`<th scope="col">${t}</th>`).join('')+'</tr></thead><tbody>'+
    data.map((row,i)=>'<tr><th scope="row">'+(i===0&&zh?'初始学生':methods[i])+'</th>'+
      row.map((v,j)=>'<td>'+(v===null?'—':v.toFixed(j<6?1:2))+'</td>').join('')+'</tr>').join('')+'</tbody>';
}
all('[data-model]').forEach(el=>el.onclick=()=>{model=el.dataset.model;showResults()});
showResults();
