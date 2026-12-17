const views = {
  agenda: {
    metrics: [['Na agenda', '3'], ['Confirmados', '1'], ['Na recepção', '1']],
    columns: ['Hora', 'Paciente', 'Status'],
    rows: [['09:00', 'Paciente Teste 01', 'Chegou'], ['10:30', 'Paciente Teste 02', 'Confirmado'], ['14:00', 'Paciente Teste 03', 'Marcado']]
  },
  crm: {
    metrics: [['Prioritários', '2'], ['Novos', '1'], ['Concluídos', '1']],
    columns: ['Contato', 'Próxima ação', 'Pontos'],
    rows: [['Contato Teste 01', 'Responder hoje', '80'], ['Contato Teste 02', 'Retomar conversa', '70'], ['Contato Teste 03', 'Enviar horários', '30']]
  },
  caixa: {
    metrics: [['Entradas', 'R$ 250'], ['Saídas', 'R$ 35'], ['Saldo', 'R$ 215']],
    columns: ['Movimento', 'Forma', 'Valor'],
    rows: [['Atendimento teste', 'Pix', 'R$ 160'], ['Atendimento teste', 'Cartão', 'R$ 90'], ['Material teste', 'Pix', '− R$ 35']]
  }
};

const tabs = [...document.querySelectorAll('[data-tab]')];
const screen = document.querySelector('#tela');
const rotation = document.querySelector('#rotacao');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let timer;

function show(index) {
  current = index;
  const active = tabs[index];
  const view = views[active.dataset.tab];
  tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab === active)));
  const metrics = view.metrics.map(([label, value]) =>
    '<div class="metric"><small>'+label+'</small><strong>'+value+'</strong></div>').join('');
  const headers = view.columns.map(label => '<th scope="col">'+label+'</th>').join('');
  const rows = view.rows.map(([first, second, last]) =>
    '<tr><td>'+first+'</td><td>'+second+'</td><td><span class="pill">'+last+'</span></td></tr>').join('');
  screen.innerHTML = '<div class="entrada"><div class="metrics">'+metrics+'</div><table><thead><tr>'+headers+'</tr></thead><tbody>'+rows+'</tbody></table></div>';
}

function setRotation(on) {
  clearInterval(timer);
  timer = on ? setInterval(() => show((current + 1) % tabs.length), 5200) : undefined;
  rotation.textContent = on ? 'Pausar rotação' : 'Reproduzir telas';
  screen.setAttribute('aria-live', on ? 'off' : 'polite');
}

tabs.forEach((tab, index) => tab.addEventListener('click', () => {
  setRotation(false);
  show(index);
}));
rotation.addEventListener('click', () => setRotation(!timer));
show(0);
setRotation(!reducedMotion.matches);
