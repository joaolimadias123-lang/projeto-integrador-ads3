let listaAnimais = [];
let listaServicos = [];
let filtroStatusAtual = 'Todos';
let chartTiposInstance = null;
let chartEspeciesInstance = null;

function mostrarToast(mensagem) {
    const toast = document.getElementById('toast');
    toast.textContent = mensagem;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3200);
}

function formatarData(dataIso) {
    if (!dataIso) return '-';
    const apenasData = String(dataIso).split('T')[0];
    const partes = apenasData.split('-');
    if (partes.length !== 3) return dataIso;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function formatarMoeda(valor) {
    const num = Number(valor) || 0;
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function dentroDoPeriodo(dataIso, inicio, fim) {
    if (!dataIso) return false;
    const dataStr = String(dataIso).split('T')[0];
    if (inicio && dataStr < inicio) return false;
    if (fim && dataStr > fim) return false;
    return true;
}

// Navegação entre abas
function ativarAba(nomeAba) {
    document.querySelectorAll('.nav-tab').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.tab === nomeAba);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
        panel.classList.toggle('active', panel.id === `tab-${nomeAba}`);
    });
    if (nomeAba === 'dashboard') {
        renderizarDashboard();
    }
}

document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => ativarAba(btn.dataset.tab));
});

// Controle de Modais
function abrirModal(id) {
    document.getElementById(id).classList.add('open');
}

function fecharModal(id) {
    document.getElementById(id).classList.remove('open');
}

document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => fecharModal(btn.dataset.close));
});

document.getElementById('btnAbrirModalPaciente').addEventListener('click', () => {
    document.getElementById('formPaciente').reset();
    document.getElementById('pacienteId').value = '';
    document.getElementById('tituloModalPaciente').textContent = 'Cadastrar Novo Paciente & Tutor';
    abrirModal('modalPaciente');
});

document.getElementById('btnAbrirModalServico').addEventListener('click', () => {
    document.getElementById('formServico').reset();
    document.getElementById('servicoData').valueAsDate = new Date();
    abrirModal('modalServico');
});

// Carregar dados da API
async function carregarDados() {
    try {
        const [resAnimais, resServicos] = await Promise.all([
            fetch('/animais'),
            fetch('/servicos')
        ]);

        if (!resAnimais.ok || !resServicos.ok) {
            throw new Error('Falha ao buscar dados no servidor.');
        }

        listaAnimais = await resAnimais.json();
        listaServicos = await resServicos.json();

        atualizarIndicadores();
        preencherSelectsAnimais();
        renderizarTabelaServicos();
        renderizarTabelaPacientes();
        renderizarDashboard();
    } catch (erro) {
        console.error(erro);
        mostrarToast('Erro ao carregar dados do servidor.');
    }
}

function atualizarIndicadores() {
    const agendados = listaServicos.filter((s) => s.status === 'Agendado').length;
    const realizados = listaServicos.filter((s) => s.status === 'Realizado');
    const faturamento = realizados.reduce((acc, item) => acc + (Number(item.valor) || 0), 0);

    document.getElementById('kpiPacientes').textContent = listaAnimais.length;
    document.getElementById('kpiAgendados').textContent = agendados;
    document.getElementById('kpiRealizados').textContent = realizados.length;
    document.getElementById('kpiFaturamento').textContent = formatarMoeda(faturamento);
}

function preencherSelectsAnimais() {
    const selectServico = document.getElementById('servicoAnimalId');
    const selectHistorico = document.getElementById('selectAnimalHistorico');
    const valorHistAtual = selectHistorico.value;

    selectServico.innerHTML = '<option value="">-- Selecione um paciente --</option>';
    selectHistorico.innerHTML = '<option value="">-- Selecione um paciente --</option>';

    listaAnimais.forEach((animal) => {
        const texto = `${animal.nome} (${animal.especie}) — Tutor: ${animal.nome_tutor}`;
        selectServico.insertAdjacentHTML('beforeend', `<option value="${animal.id}">${texto}</option>`);
        selectHistorico.insertAdjacentHTML('beforeend', `<option value="${animal.id}">${texto}</option>`);
    });

    if (valorHistAtual) {
        selectHistorico.value = valorHistAtual;
    }
}

// Renderizar Agenda & Atendimentos
function renderizarTabelaServicos() {
    const tbody = document.getElementById('tabelaServicosBody');
    const dataInicio = document.getElementById('agendaDataInicio').value;
    const dataFim = document.getElementById('agendaDataFim').value;

    const filtrados = listaServicos.filter((s) => {
        const passaStatus = filtroStatusAtual === 'Todos' || s.status === filtroStatusAtual;
        const passaData = dentroDoPeriodo(s.data_servico, dataInicio, dataFim);
        return passaStatus && passaData;
    });

    if (filtrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-cell">Nenhum atendimento ou agendamento encontrado neste período/filtro.</td></tr>';
        return;
    }

    tbody.innerHTML = filtrados.map((s) => {
        const classeBadge = s.status === 'Agendado'
            ? 'badge-agendado'
            : s.status === 'Cancelado'
                ? 'badge-cancelado'
                : 'badge-realizado';

        const botoesAcao = s.status === 'Agendado'
            ? `
                <button type="button" class="btn-mini btn-mini-success" onclick="alterarStatusServico(${s.id}, 'Realizado')">Concluir</button>
                <button type="button" class="btn-mini" onclick="alterarStatusServico(${s.id}, 'Cancelado')">Cancelar</button>
              `
            : `<button type="button" class="btn-mini" onclick="verHistoricoDirect(${s.animal_id})">Prontuário</button>`;

        return `
            <tr>
                <td><strong>${formatarData(s.data_servico)}</strong></td>
                <td>${s.animal_nome} <small style="color:#6b7280">(${s.animal_especie})</small></td>
                <td>${s.nome_tutor}<br><small style="color:#6b7280">${s.telefone_tutor || 'Sem telefone'}</small></td>
                <td><strong>${s.tipo_servico}</strong></td>
                <td>${s.descricao}</td>
                <td>${formatarMoeda(s.valor)}</td>
                <td><span class="badge ${classeBadge}">${s.status}</span></td>
                <td><div class="action-btns">${botoesAcao}</div></td>
            </tr>
        `;
    }).join('');
}

document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
        document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        filtroStatusAtual = chip.dataset.status;
        renderizarTabelaServicos();
    });
});

document.getElementById('agendaDataInicio').addEventListener('change', renderizarTabelaServicos);
document.getElementById('agendaDataFim').addEventListener('change', renderizarTabelaServicos);
document.getElementById('btnLimparDatasAgenda').addEventListener('click', () => {
    document.getElementById('agendaDataInicio').value = '';
    document.getElementById('agendaDataFim').value = '';
    renderizarTabelaServicos();
});

async function alterarStatusServico(id, novoStatus) {
    try {
        const resp = await fetch(`/servicos/${id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: novoStatus })
        });
        const dados = await resp.json();
        if (!resp.ok) throw new Error(dados.erro || 'Erro ao atualizar status');

        mostrarToast(dados.mensagem);
        await carregarDados();
    } catch (erro) {
        mostrarToast(erro.message);
    }
}

// Renderizar Pacientes & Tutores
function renderizarTabelaPacientes() {
    const tbody = document.getElementById('tabelaPacientesBody');
    const termo = (document.getElementById('buscaPacienteTutor').value || '').toLowerCase().trim();

    const filtrados = listaAnimais.filter((a) =>
        a.nome.toLowerCase().includes(termo) ||
        a.nome_tutor.toLowerCase().includes(termo) ||
        (a.raca && a.raca.toLowerCase().includes(termo))
    );

    if (filtrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-cell">Nenhum paciente ou tutor encontrado.</td></tr>';
        return;
    }

    tbody.innerHTML = filtrados.map((a) => `
        <tr>
            <td><strong>${a.nome}</strong></td>
            <td>${a.especie}${a.raca ? ` — ${a.raca}` : ''}</td>
            <td>${a.idade !== null && a.idade !== undefined ? `${a.idade} ano(s)` : '-'}</td>
            <td>${a.nome_tutor}</td>
            <td>${a.telefone_tutor || 'Não informado'}</td>
            <td>
                <div class="action-btns">
                    <button type="button" class="btn-mini" onclick="editarPaciente(${a.id})">Editar Tutor / Pet</button>
                    <button type="button" class="btn-mini btn-mini-success" onclick="verHistoricoDirect(${a.id})">Histórico</button>
                </div>
            </td>
        </tr>
    `).join('');
}

document.getElementById('buscaPacienteTutor').addEventListener('input', renderizarTabelaPacientes);

function editarPaciente(id) {
    const animal = listaAnimais.find((a) => a.id === id);
    if (!animal) return;

    document.getElementById('pacienteId').value = animal.id;
    document.getElementById('animalNome').value = animal.nome;
    document.getElementById('animalEspecie').value = animal.especie;
    document.getElementById('animalRaca').value = animal.raca || '';
    document.getElementById('animalIdade').value = animal.idade ?? '';
    document.getElementById('tutorNome').value = animal.nome_tutor;
    document.getElementById('tutorTelefone').value = animal.telefone_tutor || '';

    document.getElementById('tituloModalPaciente').textContent = `Editar Cadastro — ${animal.nome}`;
    abrirModal('modalPaciente');
}

// Salvar Novo ou Editar Paciente/Tutor
document.getElementById('formPaciente').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('pacienteId').value;
    const payload = {
        nome: document.getElementById('animalNome').value.trim(),
        especie: document.getElementById('animalEspecie').value,
        raca: document.getElementById('animalRaca').value.trim(),
        idade: document.getElementById('animalIdade').value ? Number(document.getElementById('animalIdade').value) : null,
        nome_tutor: document.getElementById('tutorNome').value.trim(),
        telefone_tutor: document.getElementById('tutorTelefone').value.trim()
    };

    try {
        const url = id ? `/animais/${id}` : '/animais';
        const method = id ? 'PUT' : 'POST';

        const resp = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const dados = await resp.json();
        if (!resp.ok) throw new Error(dados.erro || 'Erro ao salvar cadastro.');

        fecharModal('modalPaciente');
        mostrarToast(dados.mensagem);
        await carregarDados();
    } catch (erro) {
        mostrarToast(erro.message);
    }
});

// Salvar Agendamento ou Serviço Realizado
document.getElementById('formServico').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        animal_id: Number(document.getElementById('servicoAnimalId').value),
        status: document.getElementById('servicoStatus').value,
        tipo_servico: document.getElementById('servicoTipo').value,
        data_servico: document.getElementById('servicoData').value,
        valor: document.getElementById('servicoValor').value ? Number(document.getElementById('servicoValor').value) : 0,
        descricao: document.getElementById('servicoDescricao').value.trim()
    };

    try {
        const resp = await fetch('/servicos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const dados = await resp.json();
        if (!resp.ok) throw new Error(dados.erro || 'Erro ao registrar procedimento.');

        fecharModal('modalServico');
        mostrarToast(dados.mensagem);
        await carregarDados();
    } catch (erro) {
        mostrarToast(erro.message);
    }
});

// Histórico Clínico por Animal
async function consultarHistorico(animalId) {
    const container = document.getElementById('resultadoHistorico');
    if (!animalId) {
        container.innerHTML = '<div class="empty-state">Selecione um paciente acima para listar os registros clínicos.</div>';
        return;
    }

    try {
        const resp = await fetch(`/animais/${animalId}/historico`);
        const historico = await resp.json();

        if (!resp.ok) throw new Error(historico.erro || 'Erro ao consultar histórico.');

        if (historico.length === 0) {
            container.innerHTML = '<div class="empty-state">Este paciente ainda não possui consultas ou procedimentos registrados.</div>';
            return;
        }

        container.innerHTML = historico.map((item) => {
            const classeBadge = item.status === 'Agendado'
                ? 'badge-agendado'
                : item.status === 'Cancelado'
                    ? 'badge-cancelado'
                    : 'badge-realizado';

            return `
                <div class="history-item">
                    <div class="history-item-top">
                        <div>
                            <strong>${item.tipo_servico}</strong> — <span>${formatarData(item.data_servico)}</span>
                        </div>
                        <div>
                            <span class="badge ${classeBadge}">${item.status}</span>
                            <strong style="margin-left: 10px;">${formatarMoeda(item.valor)}</strong>
                        </div>
                    </div>
                    <p style="color:#374151; font-size:0.92rem;">${item.descricao}</p>
                </div>
            `;
        }).join('');
    } catch (erro) {
        mostrarToast(erro.message);
    }
}

document.getElementById('btnConsultarHistorico').addEventListener('click', () => {
    const id = document.getElementById('selectAnimalHistorico').value;
    consultarHistorico(id);
});

function verHistoricoDirect(animalId) {
    ativarAba('historico');
    const select = document.getElementById('selectAnimalHistorico');
    select.value = String(animalId);
    consultarHistorico(animalId);
}

// ==========================================
// DASHBOARD GERENCIAL (GRÁFICOS E TABELAS)
// ==========================================
function renderizarDashboard() {
    if (typeof Chart === 'undefined') return;

    const dashInicio = document.getElementById('dashDataInicio').value;
    const dashFim = document.getElementById('dashDataFim').value;
    const servicosFiltrados = listaServicos.filter((s) => dentroDoPeriodo(s.data_servico, dashInicio, dashFim));

    // 1. Agrupamento por Tipo de Procedimento
    const tiposBase = ['Consulta', 'Exame', 'Cirurgia', 'Vacinação'];
    const resumoTipos = tiposBase.map((tipo) => {
        const itens = servicosFiltrados.filter((s) => s.tipo_servico === tipo);
        const realizados = itens.filter((s) => s.status === 'Realizado');
        const receita = realizados.reduce((acc, s) => acc + (Number(s.valor) || 0), 0);
        return {
            tipo,
            total: itens.length,
            realizados: realizados.length,
            receita
        };
    });

    document.getElementById('dashTabelaTipos').innerHTML = resumoTipos.map((r) => `
        <tr>
            <td><strong>${r.tipo}</strong></td>
            <td>${r.total}</td>
            <td>${r.realizados}</td>
            <td>${formatarMoeda(r.receita)}</td>
        </tr>
    `).join('');

    const ctxTipos = document.getElementById('chartTipoServico');
    if (ctxTipos) {
        if (chartTiposInstance) chartTiposInstance.destroy();
        chartTiposInstance = new Chart(ctxTipos, {
            type: 'bar',
            data: {
                labels: resumoTipos.map((r) => r.tipo),
                datasets: [
                    {
                        label: 'Total Registrado',
                        data: resumoTipos.map((r) => r.total),
                        backgroundColor: '#cbd5e1',
                        borderRadius: 6
                    },
                    {
                        label: 'Realizados',
                        data: resumoTipos.map((r) => r.realizados),
                        backgroundColor: '#16a34a',
                        borderRadius: 6
                    }
                ]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { beginAtZero: true, ticks: { stepSize: 1 } },
                    y: { grid: { display: false } }
                }
            }
        });
    }

    // 2. Agrupamento por Espécie
    const especiesUnicas = [...new Set(['Cão', 'Gato', ...listaAnimais.map((a) => a.especie)])];
    const resumoEspecies = especiesUnicas.map((esp) => {
        const pets = listaAnimais.filter((a) => a.especie === esp);
        const servs = servicosFiltrados.filter((s) => s.animal_especie === esp);
        const execs = servs.filter((s) => s.status === 'Realizado');
        return {
            especie: esp,
            pacientes: pets.length,
            total: servs.length,
            realizados: execs.length
        };
    });

    document.getElementById('dashTabelaEspecies').innerHTML = resumoEspecies.map((r) => `
        <tr>
            <td><strong>${r.especie}</strong></td>
            <td>${r.pacientes}</td>
            <td>${r.total}</td>
            <td>${r.realizados}</td>
        </tr>
    `).join('');

    const ctxEspecies = document.getElementById('chartEspecie');
    if (ctxEspecies) {
        if (chartEspeciesInstance) chartEspeciesInstance.destroy();
        chartEspeciesInstance = new Chart(ctxEspecies, {
            type: 'bar',
            data: {
                labels: resumoEspecies.map((r) => r.especie),
                datasets: [
                    {
                        label: 'Total Registrado',
                        data: resumoEspecies.map((r) => r.total),
                        backgroundColor: '#cbd5e1',
                        borderRadius: 6
                    },
                    {
                        label: 'Realizados',
                        data: resumoEspecies.map((r) => r.realizados),
                        backgroundColor: '#16a34a',
                        borderRadius: 6
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 } },
                    x: { grid: { display: false } }
                }
            }
        });
    }

    // 3. Tabela de Desempenho / Execução por Paciente
    const tbodyPacientes = document.getElementById('dashTabelaPacientes');
    if (listaAnimais.length === 0) {
        tbodyPacientes.innerHTML = '<tr><td colspan="6" class="empty-cell">Nenhum paciente cadastrado ainda.</td></tr>';
        return;
    }

    tbodyPacientes.innerHTML = listaAnimais.map((animal) => {
        const servs = servicosFiltrados.filter((s) => s.animal_id === animal.id);
        const realizados = servs.filter((s) => s.status === 'Realizado');
        const cancelados = servs.filter((s) => s.status === 'Cancelado').length;
        const pct = servs.length > 0 ? ((realizados.length / servs.length) * 100).toFixed(1) : '0.0';
        const valorTotal = realizados.reduce((acc, s) => acc + (Number(s.valor) || 0), 0);

        return `
            <tr>
                <td><strong>${animal.nome}</strong> <small style="color:#6b7280">(${animal.nome_tutor})</small></td>
                <td>${servs.length}</td>
                <td>${realizados.length}</td>
                <td>
                    <div class="progress-cell">
                        <div class="progress-track">
                            <div class="progress-fill" style="width: ${pct}%"></div>
                        </div>
                        <span class="progress-text">${pct.replace('.', ',')}%</span>
                    </div>
                </td>
                <td>${cancelados}</td>
                <td><strong>${formatarMoeda(valorTotal)}</strong></td>
            </tr>
        `;
    }).join('');
}

document.getElementById('dashDataInicio').addEventListener('change', renderizarDashboard);
document.getElementById('dashDataFim').addEventListener('change', renderizarDashboard);
document.getElementById('btnLimparDatasDash').addEventListener('click', () => {
    document.getElementById('dashDataInicio').value = '';
    document.getElementById('dashDataFim').value = '';
    renderizarDashboard();
});

// Inicialização
carregarDados();