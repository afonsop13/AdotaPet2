/* ============================================================
   editar.js
   Logica da pagina de edicao (editar.html): carrega os dados
   atuais de um animal (via id na URL), pre-preenche o formulario
   e envia as alteracoes para a API via PUT /animais/<id>.
   ============================================================ */

const API_URL = "https://adotapet-ys48.onrender.com";

const mensagemCarregandoEl = document.getElementById("mensagemCarregando");
const mensagemErroCarregamentoEl = document.getElementById("mensagemErroCarregamento");
const formularioEl = document.getElementById("formularioEditar");
const botaoSalvarEl = document.getElementById("botaoSalvar");
const mensagemFormularioEl = document.getElementById("mensagemFormulario");

const campos = {
    id: document.getElementById("animalId"),
    nome: document.getElementById("nome"),
    especie: document.getElementById("especie"),
    raca: document.getElementById("raca"),
    cor: document.getElementById("cor"),
    sexo: document.getElementById("sexo"),
    faseVida: document.getElementById("faseVida"),
    status: document.getElementById("status"),
    contato: document.getElementById("contato"),
    foto: document.getElementById("foto"),
    castrado: document.getElementById("castrado"),
    vacinado: document.getElementById("vacinado"),
};


/**
 * Extrai o id do animal a partir da query string da URL atual
 * (ex: editar.html?id=5 -> "5").
 *
 * @returns {string|null} o id como string, ou null se ausente.
 */
function obterIdDaUrl() {
    const parametros = new URLSearchParams(window.location.search);
    return parametros.get("id");
}


/**
 * Busca os dados de um unico animal na API.
 *
 * @param {string|number} id
 * @returns {Promise<Object>} os dados do animal.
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
 * Envia as alteracoes de um animal existente para a API.
 *
 * @param {string|number} id
 * @param {Object} dados - mesmo formato usado em cadastrarAnimal().
 * @returns {Promise<Object>} o animal atualizado.
 * @throws {Error} com mensagem amigavel, em caso de dados invalidos ou falha.
 */
async function editarAnimal(id, dados) {
    const resposta = await fetch(`${API_URL}/animais/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(dados),
    });

    const corpoResposta = await resposta.json();

    if (!resposta.ok) {
        const detalhes = Array.isArray(corpoResposta.detalhes)
            ? corpoResposta.detalhes.join(" ")
            : corpoResposta.erro;
        throw new Error(detalhes || "Nao foi possivel salvar as alteracoes.");
    }

    return corpoResposta;
}


/**
 * Preenche cada campo do formulario com os dados de um animal
 * recebido da API.
 *
 * @param {Object} animal
 */
function preencherFormulario(animal) {
    campos.id.value = animal.id;
    campos.nome.value = animal.nome;
    campos.especie.value = animal.especie;
    campos.raca.value = animal.raca || "";
    campos.cor.value = animal.cor || "";
    campos.sexo.value = animal.sexo;
    campos.faseVida.value = animal.fase_vida;
    campos.status.value = animal.status;
    campos.contato.value = animal.contato;
    campos.foto.value = animal.foto || "";
    campos.castrado.checked = Boolean(animal.castrado);
    campos.vacinado.checked = Boolean(animal.vacinado);
}


/**
 * Le os valores atuais do formulario e monta o objeto de dados no
 * formato esperado pela API (chaves em snake_case). Identico ao
 * usado em cadastro.js, exceto por nao incluir o id (que vai na URL,
 * nao no corpo da requisicao).
 */
function coletarDadosFormulario() {
    return {
        nome: campos.nome.value.trim(),
        especie: campos.especie.value,
        raca: campos.raca.value.trim(),
        cor: campos.cor.value.trim(),
        sexo: campos.sexo.value,
        fase_vida: campos.faseVida.value,
        status: campos.status.value,
        contato: campos.contato.value.trim(),
        foto: campos.foto.value.trim(),
        castrado: campos.castrado.checked,
        vacinado: campos.vacinado.checked,
    };
}


function validarDadosFormulario(dados) {
    const erros = [];

    if (!dados.nome) erros.push("Informe o nome do animal.");
    if (!dados.especie) erros.push("Selecione a especie.");
    if (!dados.sexo) erros.push("Selecione o sexo.");
    if (!dados.fase_vida) erros.push("Selecione a fase de vida.");
    if (!dados.status) erros.push("Selecione o status da adocao.");
    if (!dados.contato) erros.push("Informe um contato.");

    return erros;
}


function exibirMensagem(texto, tipo) {
    mensagemFormularioEl.textContent = texto;
    mensagemFormularioEl.hidden = false;
    mensagemFormularioEl.className = tipo === "sucesso"
        ? "formulario__mensagem formulario__campo--largura-total formulario__mensagem--sucesso"
        : "formulario__mensagem formulario__campo--largura-total formulario__mensagem--erro";
}


/**
 * Carrega os dados do animal ao abrir a pagina: le o id da URL,
 * busca na API e preenche o formulario, ou mostra erro se algo falhar.
 */
async function inicializarPagina() {
    const id = obterIdDaUrl();

    if (!id) {
        mensagemCarregandoEl.hidden = true;
        mensagemErroCarregamentoEl.hidden = false;
        return;
    }

    try {
        const animal = await buscarAnimal(id);

        preencherFormulario(animal);

        mensagemCarregandoEl.hidden = true;
        formularioEl.hidden = false;

    } catch (erro) {
        console.error(erro);
        mensagemCarregandoEl.hidden = true;
        mensagemErroCarregamentoEl.hidden = false;
    }
}


async function tratarEnvioFormulario(event) {
    event.preventDefault();

    const id = campos.id.value;
    const dados = coletarDadosFormulario();
    const errosValidacao = validarDadosFormulario(dados);

    if (errosValidacao.length > 0) {
        exibirMensagem(errosValidacao.join(" "), "erro");
        return;
    }

    botaoSalvarEl.disabled = true;
    botaoSalvarEl.textContent = "Salvando...";

    try {
        await editarAnimal(id, dados);

        exibirMensagem("Alteracoes salvas com sucesso! Redirecionando...", "sucesso");

        setTimeout(() => {
            window.location.href = "index.html";
        }, 1200);

    } catch (erro) {
        console.error(erro);
        exibirMensagem(erro.message, "erro");

    } finally {
        botaoSalvarEl.disabled = false;
        botaoSalvarEl.textContent = "Salvar alterações";
    }
}


formularioEl.addEventListener("submit", tratarEnvioFormulario);
document.addEventListener("DOMContentLoaded", inicializarPagina);
