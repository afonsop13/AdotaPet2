/* ============================================================
   app.js
   Logica da pagina de listagem (index.html): busca animais na
   API, renderiza os cards, aplica filtros e trata as acoes de
   ver detalhes, editar e excluir.
   ============================================================ */

// URL base da API Flask. Em producao (Render), este valor devera
// ser atualizado para o dominio real do backend hospedado.
const API_URL = "https://adotapet-ys48.onrender.com";

// Referencias aos elementos do DOM usados nesta pagina. Buscamos
// todas de uma vez, no topo do arquivo, para nao repetir
// document.getElementById em varias funcoes.
const listaAnimaisEl = document.getElementById("listaAnimais");
const mensagemCarregandoEl = document.getElementById("mensagemCarregando");
const mensagemVazioEl = document.getElementById("mensagemVazio");
const mensagemErroEl = document.getElementById("mensagemErro");

const filtroNomeEl = document.getElementById("filtroNome");
const filtroRacaEl = document.getElementById("filtroRaca");
const filtroEspecieEl = document.getElementById("filtroEspecie");
const filtroStatusEl = document.getElementById("filtroStatus");
const botaoLimparFiltrosEl = document.getElementById("botaoLimparFiltros");


/**
 * Busca a lista de animais na API, aplicando os filtros informados.
 *
 * @param {Object} filtros - objeto com as chaves nome, raca, especie e
 *                            status. Chaves com valor vazio sao ignoradas.
 * @returns {Promise<Array>} lista de animais retornada pela API.
 * @throws {Error} se a requisicao falhar ou a API responder com erro.
 */
async function listarAnimais(filtros = {}) {
    // Monta a query string apenas com os filtros que tem valor,
    // evitando enviar parametros vazios (ex: ?nome=&raca=) para a API.
    const parametros = new URLSearchParams();

    for (const [chave, valor] of Object.entries(filtros)) {
        if (valor) {
            parametros.append(chave, valor);
        }
    }

    const url = `${API_URL}/animais?${parametros.toString()}`;

    const resposta = await fetch(url);

    if (!resposta.ok) {
        throw new Error("Nao foi possivel carregar a lista de animais.");
    }

    return resposta.json();
}


/**
 * Solicita a exclusao de um animal pelo id.
 *
 * @param {number} id - id do animal a ser excluido.
 * @throws {Error} se a requisicao falhar ou a API responder com erro.
 */
async function excluirAnimal(id) {
    const resposta = await fetch(`${API_URL}/animais/${id}`, {
        method: "DELETE",
    });

    if (!resposta.ok) {
        throw new Error("Nao foi possivel excluir o animal.");
    }

    return resposta.json();
}


/**
 * Alterna qual mensagem de estado (carregando, vazio, erro) ou a
 * propria lista de animais deve ficar visivel, escondendo as demais.
 *
 * @param {"carregando"|"vazio"|"erro"|"lista"} estado
 */
function mostrarEstado(estado) {
    mensagemCarregandoEl.hidden = estado !== "carregando";
    mensagemVazioEl.hidden = estado !== "vazio";
    mensagemErroEl.hidden = estado !== "erro";
    listaAnimaisEl.hidden = estado !== "lista";
}


/**
 * Traduz o valor de status vindo do banco (ex: "Em processo") para a
 * classe CSS modificadora correspondente, usada na etiqueta do card.
 *
 * @param {string} status
 * @returns {string} nome da classe CSS modificadora (sem o prefixo).
 */
function classeStatusCard(status) {
    const mapa = {
        "Disponivel": "",
        "Em processo": "card__status--em-processo",
        "Adotado": "card__status--adotado",
    };
    return mapa[status] || "";
}


/**
 * Cria o elemento DOM correspondente ao card de um unico animal.
 *
 * Usamos textContent (nao innerHTML) para inserir dados vindos da API,
 * evitando que texto malicioso seja interpretado como HTML (XSS).
 *
 * @param {Object} animal - objeto retornado pela API.
 * @returns {HTMLElement} elemento <article> pronto para ser inserido na pagina.
 */
function criarCardAnimal(animal) {
    const card = document.createElement("article");
    card.className = "card";

    // --- Foto + etiqueta de status ---
    const fotoContainer = document.createElement("div");
    fotoContainer.className = "card__foto-container";

    const foto = document.createElement("img");
    foto.className = "card__foto";
    foto.src = animal.foto && animal.foto.trim() !== ""
        ? animal.foto
        : "https://placehold.co/400x300?text=Sem+foto";
    foto.alt = `Foto de ${animal.nome}`;
    fotoContainer.appendChild(foto);

    const status = document.createElement("span");
    status.className = `card__status ${classeStatusCard(animal.status)}`.trim();
    status.textContent = animal.status;
    fotoContainer.appendChild(status);

    card.appendChild(fotoContainer);

    // --- Corpo do card (nome + detalhes) ---
    const corpo = document.createElement("div");
    corpo.className = "card__corpo";

    const nome = document.createElement("h2");
    nome.className = "card__nome";
    nome.textContent = animal.nome;
    corpo.appendChild(nome);

    const especieRaca = document.createElement("p");
    especieRaca.className = "card__detalhe";
    especieRaca.textContent = animal.raca
        ? `${animal.especie} · ${animal.raca}`
        : animal.especie;
    corpo.appendChild(especieRaca);

    const sexoFase = document.createElement("p");
    sexoFase.className = "card__detalhe";
    sexoFase.textContent = `${animal.sexo} · ${animal.fase_vida}`;
    corpo.appendChild(sexoFase);

    card.appendChild(corpo);

    // --- Acoes (ver detalhes, editar, excluir) ---
    const acoes = document.createElement("div");
    acoes.className = "card__acoes";

    const botaoDetalhes = document.createElement("a");
    botaoDetalhes.className = "botao botao--secundario";
    botaoDetalhes.href = `detalhes.html?id=${animal.id}`;
    botaoDetalhes.textContent = "Ver detalhes";
    acoes.appendChild(botaoDetalhes);

    const botaoEditar = document.createElement("a");
    botaoEditar.className = "botao botao--secundario";
    botaoEditar.href = `editar.html?id=${animal.id}`;
    botaoEditar.textContent = "Editar";
    acoes.appendChild(botaoEditar);

    const botaoExcluir = document.createElement("button");
    botaoExcluir.type = "button";
    botaoExcluir.className = "botao botao--perigo";
    botaoExcluir.textContent = "Excluir";
    botaoExcluir.addEventListener("click", () => tratarCliqueExcluir(animal));
    acoes.appendChild(botaoExcluir);

    card.appendChild(acoes);

    return card;
}


/**
 * Renderiza a lista completa de animais dentro do container, substituindo
 * qualquer conteudo anterior.
 *
 * @param {Array} animais
 */
function renderizarAnimais(animais) {
    listaAnimaisEl.innerHTML = "";

    const fragmento = document.createDocumentFragment();
    animais.forEach((animal) => {
        fragmento.appendChild(criarCardAnimal(animal));
    });
    listaAnimaisEl.appendChild(fragmento);
}


/**
 * Le os valores atuais dos campos de filtro na tela e retorna um
 * objeto pronto para ser passado a listarAnimais().
 */
function obterFiltrosAtuais() {
    return {
        nome: filtroNomeEl.value.trim(),
        raca: filtroRacaEl.value.trim(),
        especie: filtroEspecieEl.value,
        status: filtroStatusEl.value,
    };
}


/**
 * Orquestra o carregamento da lista: mostra o estado de carregando,
 * busca os dados na API, e decide entre mostrar a lista, o estado
 * vazio ou o estado de erro, conforme o resultado.
 */
async function carregarAnimais() {
    mostrarEstado("carregando");

    try {
        const filtros = obterFiltrosAtuais();
        const animais = await listarAnimais(filtros);

        if (animais.length === 0) {
            mostrarEstado("vazio");
            return;
        }

        renderizarAnimais(animais);
        mostrarEstado("lista");

    } catch (erro) {
        console.error(erro);
        mostrarEstado("erro");
    }
}


/**
 * Trata o clique no botao "Excluir" de um card: pede confirmacao,
 * chama a API e recarrega a lista em caso de sucesso.
 *
 * @param {Object} animal
 */
async function tratarCliqueExcluir(animal) {
    const confirmou = window.confirm(
        `Tem certeza que deseja excluir "${animal.nome}"? Esta acao nao pode ser desfeita.`
    );

    if (!confirmou) {
        return;
    }

    try {
        await excluirAnimal(animal.id);
        await carregarAnimais();
    } catch (erro) {
        console.error(erro);
        window.alert("Nao foi possivel excluir o animal. Tente novamente.");
    }
}


// --- Debounce simples para os campos de texto (nome e raca) ---
// Evita disparar uma requisicao a cada tecla digitada, esperando
// 400ms de pausa na digitacao antes de buscar.
let temporizadorBusca = null;

function agendarBusca() {
    clearTimeout(temporizadorBusca);
    temporizadorBusca = setTimeout(carregarAnimais, 400);
}


// --- Ligacao dos eventos ---

filtroNomeEl.addEventListener("input", agendarBusca);
filtroRacaEl.addEventListener("input", agendarBusca);
filtroEspecieEl.addEventListener("change", carregarAnimais);
filtroStatusEl.addEventListener("change", carregarAnimais);

botaoLimparFiltrosEl.addEventListener("click", () => {
    filtroNomeEl.value = "";
    filtroRacaEl.value = "";
    filtroEspecieEl.value = "";
    filtroStatusEl.value = "";
    carregarAnimais();
});

// Carrega a lista de animais assim que a pagina termina de carregar.
document.addEventListener("DOMContentLoaded", carregarAnimais);
