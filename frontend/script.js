const API_URL = 'http://localhost:3000';
let listaAnimais = [];

// Carrega os animais nas listas de seleção assim que a página abre
document.addEventListener('DOMContentLoaded', () => {
    carregarAnimais();
});

async function carregarAnimais() {
    try {
        const resposta = await fetch(`${API_URL}/animais`);
        listaAnimais = await resposta.json();

        const selectServico = document.getElementById('select-animal-servico');
        const selectHistorico = document.getElementById('select-animal-historico');

        selectServico.innerHTML = '<option value="">-- Selecione um animal --</option>';
        selectHistorico.innerHTML = '<option value="">-- Escolha um animal para ver o histórico --</option>';

        listaAnimais.forEach(animal => {
            const texto = `${animal.nome} (${animal.especie} - Tutor: ${animal.nome_tutor})`;
            selectServico.innerHTML += `<option value="${animal.id}">${texto}</option>`;
            selectHistorico.innerHTML += `<option value="${animal.id}">${texto}</option>`;
        });
    } catch (erro) {
        console.error('Erro ao carregar animais:', erro);
    }
}

// 1. Submeter formulário de cadastro de animal
document.getElementById('form-animal').addEventListener('submit', async (e) => {
    e.preventDefault();

    const dados = {
        nome: document.getElementById('nome').value,
        especie: document.getElementById('especie').value,
        raca: document.getElementById('raca').value,
        idade: document.getElementById('idade').value || null,
        nome_tutor: document.getElementById('nome_tutor').value,
        telefone_tutor: document.getElementById('telefone_tutor').value
    };

    try {
        const resposta = await fetch(`${API_URL}/animais`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        const resultado = await resposta.json();
        if (resposta.ok) {
            alert(resultado.mensagem);
            document.getElementById('form-animal').reset();
            carregarAnimais();
        } else {
            alert('Erro: ' + resultado.erro);
        }
    } catch (erro) {
        alert('Erro de ligação ao servidor.');
    }
});

// 2. Submeter formulário de registo de serviço
document.getElementById('form-servico').addEventListener('submit', async (e) => {
    e.preventDefault();

    const dados = {
        animal_id: document.getElementById('select-animal-servico').value,
        tipo_servico: document.getElementById('tipo_servico').value,
        descricao: document.getElementById('descricao').value,
        valor: document.getElementById('valor').value || 0,
        data_servico: document.getElementById('data_servico').value
    };

    try {
        const resposta = await fetch(`${API_URL}/servicos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        const resultado = await resposta.json();
        if (resposta.ok) {
            alert(resultado.mensagem);
            document.getElementById('form-servico').reset();
        } else {
            alert('Erro: ' + resultado.erro);
        }
    } catch (erro) {
        alert('Erro de ligação ao servidor.');
    }
});

// 3. Consultar histórico de serviços do animal selecionado
document.getElementById('btn-buscar-historico').addEventListener('click', async () => {
    const animalId = document.getElementById('select-animal-historico').value;
    if (!animalId) {
        alert('Por favor, selecione um animal primeiro.');
        return;
    }

    const animalSelecionado = listaAnimais.find(a => a.id == animalId);
    const infoBox = document.getElementById('info-animal');
    infoBox.innerHTML = `<strong>Paciente:</strong> ${animalSelecionado.nome} | <strong>Espécie/Raça:</strong> ${animalSelecionado.especie} (${animalSelecionado.raca || 'SRD'}) | <strong>Tutor:</strong> ${animalSelecionado.nome_tutor} (${animalSelecionado.telefone_tutor || 'Sem telefone'})`;
    infoBox.classList.remove('hidden');

    try {
        const resposta = await fetch(`${API_URL}/animais/${animalId}/historico`);
        const historico = await resposta.json();

        const tabela = document.getElementById('tabela-historico');
        const corpo = document.getElementById('corpo-tabela-historico');
        const msgVazio = document.getElementById('msg-sem-historico');

        corpo.innerHTML = '';

        if (historico.length === 0) {
            tabela.classList.add('hidden');
            msgVazio.classList.remove('hidden');
        } else {
            msgVazio.classList.add('hidden');
            tabela.classList.remove('hidden');

            historico.forEach(item => {
                const dataFormatada = item.data_servico.split('-').reverse().join('/');
                const valorFormatado = Number(item.valor).toFixed(2).replace('.', ',');
                corpo.innerHTML += `
                    <tr>
                        <td>${dataFormatada}</td>
                        <td><strong>${item.tipo_servico}</strong></td>
                        <td>${item.descricao}</td>
                        <td>R$ ${valorFormatado}</td>
                    </tr>
                `;
            });
        }
    } catch (erro) {
        alert('Erro ao consultar o histórico.');
    }
});