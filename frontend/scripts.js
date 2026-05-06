// API aponta para o mesmo servidor que serviu a página
const API = '';

async function fetchJSON(url, opts) {
  const res = await fetch(url, opts);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

async function carregarEventos() {
  const eventos = await fetchJSON(API + '/eventos');
  const sel = document.getElementById('eventoSelect');
  sel.innerHTML = eventos.map(e => `<option value="${e.id}">${e.data_evento} — ${e.descricao}</option>`).join('');
  if (eventos.length) {
    sel.value = eventos[0].id;
    carregarPessoas();
    carregarFrequencias(eventos[0].id);
  }
  sel.addEventListener('change', (e) => {
    carregarFrequencias(e.target.value);
  });
}

async function carregarPessoas() {
  const pessoas = await fetchJSON(API + '/pessoas');
  const sel = document.getElementById('pessoaSelect');
  sel.innerHTML = pessoas.map(p => `<option value="${p.id}">${p.nome} (${p.sexo})</option>`).join('');
}

async function carregarFrequencias(evento_id) {
  const lista = document.getElementById('listaPresencas');
  lista.innerHTML = '<li class="list-group-item">Carregando...</li>';
  const freqs = await fetchJSON(API + '/frequencias?evento_id=' + evento_id);
  if (!freqs.length) {
    lista.innerHTML = '<li class="list-group-item">Nenhuma frequência registrada para este evento.</li>';
    atualizarResumo(freqs);
    return;
  }
  lista.innerHTML = freqs.map(f => {
    const status = f.presente === true ? '<span class="badge bg-success">Presente</span>' 
                 : f.presente === false ? '<span class="badge bg-danger">Falta</span>' 
                 : '<span class="badge bg-secondary">Pendente</span>';
    return `<li class="list-group-item d-flex justify-content-between align-items-center">
              <div>${f.nome} <small class="text-muted">(${f.sexo})</small></div>
              <div>
                ${status}
                <button class="btn btn-sm btn-outline-success ms-2" onclick="marcar(${f.pessoa_id}, ${f.evento_id}, true)">Presente</button>
                <button class="btn btn-sm btn-outline-danger ms-1" onclick="marcar(${f.pessoa_id}, ${f.evento_id}, false)">Falta</button>
              </div>
            </li>`;
  }).join('');
  atualizarResumo(freqs);
}

async function marcar(pessoa_id, evento_id, presente) {
  try {
    await fetchJSON(API + '/frequencias', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pessoa_id, evento_id, presente })
    });
    carregarFrequencias(evento_id);
  } catch (err) {
    alert('Erro ao marcar presença: ' + err.message);
  }
}

function atualizarResumo(freqs) {
  const total = freqs.length;
  const presentes = freqs.filter(f => f.presente === true).length;
  const faltas = freqs.filter(f => f.presente === false).length;
  const pendentes = total - presentes - faltas;
  const resumo = document.getElementById('resumo');
  resumo.innerHTML = `
    Total: ${total} <br>
    Presentes: ${presentes} <br>
    Faltas: ${faltas} <br>
    Pendentes: ${pendentes}
  `;
}

document.getElementById && window.addEventListener('load', carregarEventos);
