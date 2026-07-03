/* ============================================================
   detalhes.js
   Logica da pagina de detalhes (detalhes.html): carrega e exibe
   as informacoes completas de um unico animal, e trata a acao
   de exclusao diretamente por esta tela.
   ============================================================ */

const API_URL = "https://adotapet-ys48.onrender.com";

const mensagemCarregandoEl = document.getElementById("mensagemCarregando");
const mensagemErroEl = document.getElementById("mensagemErro");
const detalheAnimalEl = document.getElementById("detalheAnimal");

const elementos = {
    foto: document.getElementById("animalFoto"),
    status: document.getElementById("animalStatus"),
    nome: document.getElementById("animalNome"),
    especieRaca: document.getElementById("animalEspecieRaca"),
    sexo: document.getElementById("animalSexo"),
    faseVida: document.getElementById("animalFaseVida"),
    cor: document.getElementById("animalCor"),
    castrado: document.getElementById("animalCastrado"),
    vacinado: document.getElementById("animalVacinado"),
    contato: document.getElementById("animalContato"),
    linkEditar: document.getElementById("linkEditar"),
    botaoExcluir: document.getElementById("botaoExcluir"),
};


/**
 * Extrai o id do animal a partir da query string da URL atual.
 * @returns {string|null}
 */
function obterIdDaUrl() {
    const parametros = new URLSearchParams(window.location.search);
    return parametros.get("id");
}


/**
 * Busca os dados de um unico animal na API.
 * @param {string|number} id
 * @throws {Error} se o animal nao for encontrado ou a requisicao falhar.
 */
async function buscarAnimal(id) {
    const resposta = await fetch(`${API_URL}/animais/${id}`);

    if (!resposta.ok) {
        throw new Error("Animal nao encontrado.");
    }

    return resposta.json();
}


/**
 * Exclui um animal pelo id.
 * @param {string|number} id
 * @throws {Error} se a requisicao falhar.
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
 * Converte um valor booleano em um texto legivel para o usuario final.
 * @param {boolean} valor
 * @returns {"Sim"|"Não"}
 */
function textoSimNao(valor) {
    return valor ? "Sim" : "Não";
}


/**
 * Aplica a classe CSS modificadora correta na etiqueta de status,
 * espelhando a mesma logica usada nos cards da listagem (app.js).
 * @param {string} status
 * @returns {string}
 */
function classeStatus(status) {
    const mapa = {
        "Disponivel": "",
        "Em processo": "card__status--em-processo",
        "Adotado": "card__status--adotado",
    };
    return mapa[status] || "";
}


/**
 * Preenche todos os elementos da pagina com os dados do animal
 * recebido da API.
 * @param {Object} animal
 */
function preencherDetalhes(animal) {
    elementos.foto.src = animal.foto && animal.foto.trim() !== ""
        ? animal.foto
        : "https://placehold.co/700x400?text=Sem+foto";
    elementos.foto.alt = `Foto de ${animal.nome}`;

    elementos.status.textContent = animal.status;
    elementos.status.className = `card__status ${classeStatus(animal.status)}`.trim();
    elementos.status.style.position = "static";
    elementos.status.style.display = "inline-block";
    elementos.status.style.marginBottom = "0.75rem";

    elementos.nome.textContent = animal.nome;
    elementos.especieRaca.textContent = animal.raca
        ? `${animal.especie} · ${animal.raca}`
        : animal.especie;

    elementos.sexo.textContent = animal.sexo;
    elementos.faseVida.textContent = animal.fase_vida;
    elementos.cor.textContent = animal.cor || "Não informado";
    elementos.castrado.textContent = textoSimNao(animal.castrado);
    elementos.vacinado.textContent = textoSimNao(animal.vacinado);
    elementos.contato.textContent = animal.contato;

    elementos.linkEditar.href = `editar.html?id=${animal.id}`;
}


/**
 * Trata o clique no botao "Excluir": confirma a acao, chama a API
 * e redireciona para a listagem em caso de sucesso.
 * @param {Object} animal
 */
async function tratarCliqueExcluir(animal) {
    const confirmou = window.confirm(
        `Tem certeza que deseja excluir "${animal.nome}"? Esta acao nao pode ser desfeita.`
    );

    if (!confirmou) {
        return;
    }

    elementos.botaoExcluir.disabled = true;
    elementos.botaoExcluir.textContent = "Excluindo...";

    try {
        await excluirAnimal(animal.id);
        window.location.href = "index.html";

    } catch (erro) {
        console.error(erro);
        window.alert("Nao foi possivel excluir o animal. Tente novamente.");
        elementos.botaoExcluir.disabled = false;
        elementos.botaoExcluir.textContent = "Excluir";
    }
}


/**
 * Ponto de entrada da pagina: le o id da URL, busca o animal e
 * preenche a tela, ou mostra o estado de erro se algo falhar.
 */
async function inicializarPagina() {
    const id = obterIdDaUrl();

    if (!id) {
        mensagemCarregandoEl.hidden = true;
        mensagemErroEl.hidden = false;
        return;
    }

    try {
        const animal = await buscarAnimal(id);

        preencherDetalhes(animal);
        elementos.botaoExcluir.addEventListener("click", () => tratarCliqueExcluir(animal));

        mensagemCarregandoEl.hidden = true;
        detalheAnimalEl.hidden = false;

    } catch (erro) {
        console.error(erro);
        mensagemCarregandoEl.hidden = true;
        mensagemErroEl.hidden = false;
    }
}


document.addEventListener("DOMContentLoaded", inicializarPagina);
