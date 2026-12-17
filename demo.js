const names = {visao:'Visão geral', agenda:'Agenda', crm:'Retornos', caixa:'Caixa', cadastro:'Cadastro'};
const visits = [
  ['09:00','Paciente Teste 01','Chegou'],
  ['10:30','Paciente Teste 02','Confirmado'],
  ['14:00','Paciente Teste 03','Marcado']
];
const views = {
  visao: {title:'A clínica hoje', graph:'Atendimentos por período', bars:[['Manhã',2],['Tarde',1],['Noite',0]], ring:['Situação da agenda','3',['Chegou','Confirmado','Marcado']]},
  agenda:{title:'Agenda da recepção', graph:'Horários marcados', bars:[['Manhã',2],['Tarde',1]], ring:['Distribuição do dia','3',['Manhã','Tarde','Noite']]},
  crm:{title:'Acompanhamento de contatos', stats:[['Prioritários','2'],['Novos','1'],['Na fila','3']], graph:'Pontuação dos retornos', bars:[['Contato 01',80],['Contato 02',70],['Contato 03',30]], ring:['Fila de retornos','3',['Para hoje','Programado']], columns:['Contato','Próxima ação','Pontos'], rows:[['Contato Teste 01','Responder hoje','80'],['Contato Teste 02','Retomar conversa','70'],['Contato Teste 03','Enviar horários','30']]},
  caixa:{title:'Movimentos do caixa', stats:[['Entradas','R$ 250'],['Saídas','R$ 35'],['Saldo','R$ 215']], graph:'Movimentos do dia', bars:[['Entradas',250],['Saídas',35]], ring:['Formas de entrada','2',['Pix','Cartão']], columns:['Movimento','Forma','Valor'], rows:[['Atendimento teste','Pix','R$ 160'],['Atendimento teste','Cartão','R$ 90'],['Material teste','Pix','− R$ 35']]},
  cadastro:{title:'Cadastros da clínica', stats:[['Cadastrados','3'],['Agendados','3'],['Atendidos','0']], graph:'Cadastros por canal', bars:[['WhatsApp',2],['Telefone',1]], ring:['Canal de contato','3',['WhatsApp','Telefone']], columns:['Paciente','Canal','Histórico'], rows:[['Paciente Teste 01','WhatsApp','1 agendamento'],['Paciente Teste 02','Telefone','1 agendamento'],['Paciente Teste 03','WhatsApp','1 agendamento']]}
};

const safe = value => String(value).replace(/[&<>"']/g, character =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character]);

function dashboard(key, interactive = false, list = visits, override = {}) {
  const view = {...views[key], ...override};
  const [ringTitle, ringTotal, labels] = view.ring;
  const isAgenda = key === 'visao' || key === 'agenda';
  const metrics = view.stats || [
    ['Na agenda', list.length],['Confirmados', list.filter(row => row[2] === 'Confirmado').length],
    ['Na recepção',list.filter(row => row[2] === 'Chegou').length]
  ];
  const bars = isAgenda ? [
    ['Manhã',list.filter(row => row[0] < '12:00').length],
    ['Tarde',list.filter(row => row[0] >= '12:00' && row[0] < '18:00').length],
    ['Noite',list.filter(row => row[0] >= '18:00').length]
  ] : view.bars;
  const largest = Math.max(1, ...bars.map(([, n]) => n));
  const nav = Object.entries(names).map(([id, name]) => {
    const attr = id === key ? ' class="sel"' : '';
    return interactive ? '<button type="button" data-screen="'+id+'"'+attr+' aria-pressed="'+(id === key)+'">'+name+'</button>' : '<span'+attr+'>'+name+'</span>';
  }).join('');
  const toolbar = interactive && (isAgenda || key === 'crm' || key === 'caixa')
    ? '<button type="button" class="badge" id="new-visit">'+({crm:'Novo retorno',caixa:'Nova entrada'}[key] || 'Novo atendimento')+'</button>'
    : '<span class="badge">Dados fictícios</span>';
  const numbers = metrics.map(([label,n]) => '<div><small>'+label+'</small><strong>'+n+'</strong></div>').join('');
  const graph = bars.map(([label,n]) => '<div class="bar-row"><span>'+label+'</span><i><b style="width:'+n/largest*100+'%"></b></i><span>'+n+'</span></div>').join('');
  const distribution = view.distribution || {
    visao: list.reduce((totals,row) => {
      const index = ['Chegou','Confirmado','Marcado'].indexOf(row[2]);
      if (index >= 0) totals[index]++;
      return totals;
    }, [0,0,0]),
    agenda: [bars[0][1], bars[1][1], bars[2]?.[1] || 0],
    crm: [2,1,0],
    caixa: [160,90,0],
    cadastro: [2,1,0]
  }[key];
  const total = distribution.reduce((sum,value) => sum + value,0) || 1;
  const firstStop = distribution[0] / total * 100;
  const secondStop = (distribution[0] + distribution[1]) / total * 100;
  const ringStyle = 'background:conic-gradient(#249b80 0 '+firstStop+'%,#6e95be '+firstStop+'% '+secondStop+'%,#e6bb68 '+secondStop+'%)';
  const legend = labels.map(label => '<span>'+label+'</span>').join('');
  const header = (view.columns || ['Hora','Paciente','Status']).map(label => '<th scope="col">'+label+'</th>').join('');
  const rows = (view.rows || list).map(([a,b,c]) => '<tr><td>'+safe(a)+'</td><td>'+safe(b)+'</td><td class="state">'+safe(c)+'</td></tr>').join('');
  return '<div class="dash" data-layout="'+key+'"><div class="side"><strong>Clínica em Dia</strong>'+nav+'</div><div class="content"><div class="dash-head"><span class="dash-title">'+view.title+'</span>'+toolbar+'</div><div class="numbers">'+numbers+'</div><div class="charts"><div class="chart"><strong>'+view.graph+'</strong>'+graph+'</div><div class="chart"><strong>'+ringTitle+'</strong><div class="ring-layout"><div class="ring" style="'+ringStyle+'"><span>'+(isAgenda ? list.length : ringTotal)+'</span></div><div class="legend">'+legend+'</div></div></div></div><table class="mini-table"><thead><tr>'+header+'</tr></thead><tbody>'+rows+'</tbody></table></div></div>';
}

for (const preview of document.querySelectorAll('[data-preview]')) preview.innerHTML = dashboard(preview.dataset.preview);

const dialog = document.querySelector('#demo-dialog');
const interactive = document.querySelector('#interactive');
const form = document.querySelector('#visit-form');
const time = document.querySelector('#visit-time');
const person = document.querySelector('#visit-name');
const message = document.querySelector('#form-message');
const demoVisits = visits.map(row => [...row]);
const demoReturns = views.crm.rows.map(row => [...row]);
const demoCash = [
  {description:'Atendimento teste',method:'Pix',value:160},
  {description:'Atendimento teste',method:'Cartão',value:90},
  {description:'Material teste',method:'Pix',value:-35}
];
const asMoney = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:2});
const displayMoney = value => asMoney.format(value).replace(/,00$/,'').replace(/\s/g,' ');

function modelFor(key, returns, cash) {
  if (key === 'crm') {
    const ordered = [...returns].sort((a,b) => Number(b[2])-Number(a[2]));
    const urgent = ordered.filter(row => Number(row[2]) >= 50).length;
    return {
      stats:[['Prioritários',urgent],['Programados',ordered.length-urgent],['Na fila',ordered.length]],
      bars:ordered.slice(0,3).map((row,i)=>['Prioridade '+(i+1),Number(row[2])]),
      rows:ordered,ring:['Fila de retornos',ordered.length,['Para hoje','Programado']],
      distribution:[urgent,ordered.length-urgent,0]
    };
  }
  if (key === 'caixa') {
    const income = cash.filter(row=>row.value>0).reduce((sum,row)=>sum+row.value,0);
    const outcome = -cash.filter(row=>row.value<0).reduce((sum,row)=>sum+row.value,0);
    const totals = ['Pix','Cartão','Dinheiro'].map(method=>cash.filter(row=>row.value>0 && row.method===method)
      .reduce((sum,row)=>sum+row.value,0));
    return {
      stats:[['Entradas',displayMoney(income)],['Saídas',displayMoney(outcome)],['Saldo',displayMoney(income-outcome)]],
      bars:[['Entradas',income],['Saídas',outcome]],distribution:totals,
      ring:['Formas de entrada',totals.filter(Boolean).length,['Pix','Cartão','Dinheiro']],
      rows:cash.map(row=>[row.description,row.method,displayMoney(row.value)])
    };
  }
  return {};
}
let active = 'visao';

function render(key) {
  active = key;
  interactive.innerHTML = '<div class="live">'+dashboard(key,true,demoVisits,modelFor(key,demoReturns,demoCash))+'</div>';
  form.hidden = true;
}

document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => {
  render(button.dataset.open);
  message.textContent = '';
  dialog.showModal();
}));
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
interactive.addEventListener('click', event => {
  const tab = event.target.closest('[data-screen]');
  if (tab) {
    render(tab.dataset.screen);
    interactive.querySelector('[aria-pressed=true]').focus();
  }
  if (event.target.id === 'new-visit') {
    form.hidden = false;
    message.textContent = '';
    const action = {crm:['Contato de teste','Data de retorno','date',''],caixa:['Descrição','Valor em reais','number','120']}[active]
      || ['Nome de teste','Horário','time','15:30'];
    document.querySelector('#entry-label').textContent=action[0];
    document.querySelector('#detail-label').textContent=action[1];
    time.type=action[2];
    time.value=action[3];
    time.min=active==='caixa' ? '0.01' : '';
    time.step=active==='caixa' ? '0.01' : '';
    person.focus();
  }
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const name = person.value.trim();
  if (!name) return;
  if (active === 'crm') {
    const today = new Date();
    const due = new Date(time.value+'T23:59:59');
    const points = due <= new Date(today.getFullYear(),today.getMonth(),today.getDate(),23,59,59) ? 80 : 30;
    demoReturns.push([name,points===80 ? 'Responder hoje' : 'Retorno programado',String(points)]);
  } else if (active === 'caixa') {
    const value=Number(time.value);
    if (value <= 0) return;
    demoCash.push({description:name,method:'Pix',value});
  } else if (demoVisits.some(row => row[0] === time.value)) {
    message.textContent = 'Já existe um atendimento nesse horário. Escolha outro.';
    return;
  } else {
    demoVisits.push([time.value,name,'Marcado']);
    demoVisits.sort((a,b) => a[0].localeCompare(b[0]));
  }
  form.reset();
  render(active);
  interactive.querySelector('#new-visit').focus();
});

const rail = document.querySelector('.rail');
const slides = [...rail.querySelectorAll('.slide')];
const rotation = document.querySelector('#rotation');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let timer;
let visible = false;
let rotate = !reduced.matches;
let hovered = false;

function scroll(direction) {
  const distance = slides[1].offsetLeft - slides[0].offsetLeft;
  const max = rail.scrollWidth - rail.clientWidth;
  const edge = direction > 0 ? rail.scrollLeft >= max - 4 : rail.scrollLeft <= 4;
  const target = edge ? (direction > 0 ? 0 : max) : rail.scrollLeft + direction * distance;
  rail.scrollTo({left:target,behavior:reduced.matches ? 'instant' : 'smooth'});
}

function updateRotation() {
  clearInterval(timer);
  if (rotate && visible && !hovered) timer = setInterval(() => scroll(1), 3300);
  rotation.textContent = rotate ? 'Pausar rotação' : 'Reproduzir telas';
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateRotation();
}).observe(rail);
rail.addEventListener('mouseenter', () => { hovered = true; updateRotation(); });
rail.addEventListener('mouseleave', () => { hovered = false; updateRotation(); });
rotation.addEventListener('click', () => { rotate = !rotate; updateRotation(); });
document.querySelectorAll('[data-slide]').forEach(button => button.addEventListener('click', () => {
  rotate = false;
  updateRotation();
  scroll(Number(button.dataset.slide));
}));
updateRotation();




const recorded = {
  agenda:'Prévia em vídeo da simulação de agendamento',
  crm:'Prévia em vídeo da simulação de retorno com prioridade',
  caixa:'Prévia em vídeo da simulação de lançamento no caixa'
};
const motionControl=document.querySelector('#gallery-motion');
const clips=[];
let playClips=!reduced.matches;

for (const card of document.querySelectorAll('.gallery .screen-link')) {
  const key=card.dataset.open;
  const caption=document.createElement('span');
  caption.className='gallery-cta';
  caption.textContent='Abrir demonstração';
  card.append(caption);
  if (!recorded[key]) continue;

  const preview=card.querySelector('[data-preview]');
  const clip=document.createElement('img');
  clip.className='recorded-demo';
  clip.alt=recorded[key];
  clip.width=700;
  clip.height=430;
  clip.loading='lazy';
  preview.replaceChildren(clip);
  clips.push({key,clip});
}

function applyClips(){
  for(const {key,clip} of clips) clip.src='telas/'+key+(playClips ? '' : '-capa')+'.webp';
  motionControl.textContent=playClips ? 'Pausar prévias' : 'Reproduzir prévias';
}

motionControl.addEventListener('click',()=>{
  playClips=!playClips;
  applyClips();
});
reduced.addEventListener('change',()=>{
  playClips=!reduced.matches;
  applyClips();
});
applyClips();
