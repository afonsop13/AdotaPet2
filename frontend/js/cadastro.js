/* ============================================================
   cadastro.js
   Logica da pagina de cadastro (cadastro.html): valida e envia
   os dados de um novo animal para a API via POST /animais.
   ============================================================ */

const API_URL = "https://adotapet-ys48.onrender.com";

const formularioEl = document.getElementById("formularioCadastro");
const botaoSalvarEl = document.getElementById("botaoSalvar");
const mensagemFormularioEl = document.getElementById("mensagemFormulario");

// Referencias aos campos do formulario, reunidas em um unico objeto
// para facilitar a leitura e a montagem do payload enviado a API.
const campos = {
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
 * Envia os dados de um novo animal para a API.
 *
 * @param {Object} dados - objeto no formato esperado pelo backend
 *                          (chaves em snake_case: fase_vida, etc.).
 * @returns {Promise<Object>} o animal criado, incluindo o id gerado.
 * @throws {Error} com uma mensagem amigavel, caso a API rejeite os dados
 *                  ou a requisicao falhe por outro motivo.
 */
async function cadastrarAnimal(dados) {
    const resposta = await fetch(`${API_URL}/animais`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(dados),
    });

    const corpoResposta = await resposta.json();

    if (!resposta.ok) {
        // A API retorna { erro, detalhes } em caso de dados invalidos
        // (ver validar_dados_animal em app.py). Usamos essa informacao
        // para mostrar uma mensagem especifica ao usuario.
        const detalhes = Array.isArray(corpoResposta.detalhes)
            ? corpoResposta.detalhes.join(" ")
            : corpoResposta.erro;
        throw new Error(detalhes || "Nao foi possivel cadastrar o animal.");
    }

    return corpoResposta;
}


/**
 * Le os valores atuais do formulario e monta o objeto de dados no
 * formato esperado pela API (chaves em snake_case).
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


/**
 * Validacao no lado do cliente, espelhando as regras obrigatorias do
 * backend (validar_dados_animal em app.py), para dar feedback imediato
 * ao usuario sem depender de uma requisicao de rede.
 *
 * @param {Object} dados
 * @returns {string[]} lista de mensagens de erro (vazia se tudo valido).
 */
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


/**
 * Exibe uma mensagem no formulario, alternando entre o estilo de
 * sucesso e o de erro.
 *
 * @param {string} texto
 * @param {"sucesso"|"erro"} tipo
 */
function exibirMensagem(texto, tipo) {
    mensagemFormularioEl.textContent = texto;
    mensagemFormularioEl.hidden = false;
    mensagemFormularioEl.className = tipo === "sucesso"
        ? "formulario__mensagem formulario__campo--largura-total formulario__mensagem--sucesso"
        : "formulario__mensagem formulario__campo--largura-total formulario__mensagem--erro";
}


/**
 * Handler principal do envio do formulario.
 */
async function tratarEnvioFormulario(event) {
    event.preventDefault();

    const dados = coletarDadosFormulario();
    const errosValidacao = validarDadosFormulario(dados);

    if (errosValidacao.length > 0) {
        exibirMensagem(errosValidacao.join(" "), "erro");
        return;
    }

    botaoSalvarEl.disabled = true;
    botaoSalvarEl.textContent = "Salvando...";

    try {
        await cadastrarAnimal(dados);

        exibirMensagem("Animal cadastrado com sucesso! Redirecionando...", "sucesso");
        formularioEl.reset();

        // Pequena pausa para o usuario ler a mensagem antes de navegar
        // de volta para a listagem, onde o novo animal ja vai aparecer.
        setTimeout(() => {
            window.location.href = "index.html";
        }, 1200);

    } catch (erro) {
        console.error(erro);
        exibirMensagem(erro.message, "erro");

    } finally {
        botaoSalvarEl.disabled = false;
        botaoSalvarEl.textContent = "Cadastrar animal";
    }
}


formularioEl.addEventListener("submit", tratarEnvioFormulario);
