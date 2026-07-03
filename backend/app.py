"""
app.py

Ponto de entrada da aplicacao Flask do sistema AdotaPet.

Define as rotas REST responsaveis pelo CRUD de animais:
    GET    /animais       -> lista todos os animais (com filtros opcionais)
    GET    /animais/<id>  -> retorna um unico animal
    POST   /animais       -> cadastra um novo animal
    PUT    /animais/<id>  -> atualiza um animal existente
    DELETE /animais/<id>  -> remove um animal

Este arquivo nao contem logica de SQL (isso fica em models.py) nem logica
de conexao com o banco (isso fica em database.py) -- aqui apenas
interpretamos requisicoes HTTP, validamos entrada e formatamos respostas.
"""

from flask import Flask, jsonify, request
from flask_cors import CORS

from config import Config
import models


app = Flask(__name__)
app.config.from_object(Config)

# Habilita CORS apenas para as origens explicitamente permitidas em
# Config.ORIGENS_PERMITIDAS, evitando liberar a API para qualquer site
# da internet.
CORS(app, origins=Config.ORIGENS_PERMITIDAS)


# Campos que sao obrigatorios (NOT NULL) na tabela animais, conforme o
# script SQL que sera criado na proxima etapa.
CAMPOS_OBRIGATORIOS = [
    "nome", "especie", "sexo", "fase_vida",
    "castrado", "vacinado", "contato", "status",
]


def validar_dados_animal(dados):
    """
    Valida o dicionario de dados recebido no corpo da requisicao (POST/PUT).

    Retorna uma lista de mensagens de erro. Lista vazia significa que os
    dados sao validos.
    """
    erros = []

    if not isinstance(dados, dict):
        return ["O corpo da requisicao deve ser um objeto JSON."]

    for campo in CAMPOS_OBRIGATORIOS:
        valor = dados.get(campo)
        if valor is None or (isinstance(valor, str) and valor.strip() == ""):
            erros.append(f"O campo '{campo}' e obrigatorio.")

    # castrado e vacinado devem ser especificamente booleanos (True/False),
    # nao strings como "sim"/"nao", para bater com o tipo BOOLEAN do banco.
    for campo_booleano in ("castrado", "vacinado"):
        valor = dados.get(campo_booleano)
        if valor is not None and not isinstance(valor, bool):
            erros.append(f"O campo '{campo_booleano}' deve ser verdadeiro ou falso.")

    sexos_validos = {"Macho", "Femea"}
    if dados.get("sexo") and dados["sexo"] not in sexos_validos:
        erros.append("O campo 'sexo' deve ser 'Macho' ou 'Femea'.")

    fases_validas = {"Filhote", "Adulto", "Idoso"}
    if dados.get("fase_vida") and dados["fase_vida"] not in fases_validas:
        erros.append("O campo 'fase_vida' deve ser 'Filhote', 'Adulto' ou 'Idoso'.")

    status_validos = {"Disponivel", "Em processo", "Adotado"}
    if dados.get("status") and dados["status"] not in status_validos:
        erros.append("O campo 'status' deve ser 'Disponivel', 'Em processo' ou 'Adotado'.")

    return erros


@app.route("/animais", methods=["GET"])
def rota_listar_animais():
    """
    GET /animais

    Lista todos os animais cadastrados. Aceita filtros opcionais via
    query string:
        ?nome=Rex           -> busca parcial por nome
        ?raca=Labrador       -> busca parcial por raca
        ?especie=Cachorro    -> filtro exato por especie
        ?status=Disponivel   -> filtro exato por status

    Resposta de sucesso: 200 OK, com uma lista de objetos animal em JSON.
    """
    filtros = {
        "nome": request.args.get("nome"),
        "raca": request.args.get("raca"),
        "especie": request.args.get("especie"),
        "status": request.args.get("status"),
    }

    animais = models.listar_animais(filtros)
    return jsonify(animais), 200


@app.route("/animais/<int:animal_id>", methods=["GET"])
def rota_buscar_animal(animal_id):
    """
    GET /animais/<id>

    Retorna os dados de um unico animal.

    Resposta de sucesso: 200 OK, com o objeto animal em JSON.
    Resposta de erro: 404 Not Found, se nenhum animal existir com esse id.
    """
    animal = models.buscar_animal_por_id(animal_id)

    if animal is None:
        return jsonify({"erro": f"Animal com id {animal_id} nao encontrado."}), 404

    return jsonify(animal), 200


@app.route("/animais", methods=["POST"])
def rota_cadastrar_animal():
    """
    POST /animais

    Cadastra um novo animal. Espera um corpo JSON com os campos:
        nome, especie, raca, sexo, fase_vida, cor,
        castrado, vacinado, contato, foto, status

    Resposta de sucesso: 201 Created, com o objeto do animal recem-criado
    (incluindo o "id" gerado pelo banco).
    Resposta de erro: 400 Bad Request, se algum campo obrigatorio estiver
    ausente ou invalido.
    """
    dados = request.get_json(silent=True)

    erros = validar_dados_animal(dados)
    if erros:
        return jsonify({"erro": "Dados invalidos.", "detalhes": erros}), 400

    novo_animal = models.inserir_animal(dados)
    return jsonify(novo_animal), 201


@app.route("/animais/<int:animal_id>", methods=["PUT"])
def rota_editar_animal(animal_id):
    """
    PUT /animais/<id>

    Atualiza todos os campos de um animal existente. Espera o mesmo
    formato de corpo JSON do POST /animais.

    Resposta de sucesso: 200 OK, com o objeto do animal atualizado.
    Resposta de erro: 400 Bad Request (dados invalidos) ou
    404 Not Found (animal inexistente).
    """
    dados = request.get_json(silent=True)

    erros = validar_dados_animal(dados)
    if erros:
        return jsonify({"erro": "Dados invalidos.", "detalhes": erros}), 400

    animal_atualizado = models.atualizar_animal(animal_id, dados)

    if animal_atualizado is None:
        return jsonify({"erro": f"Animal com id {animal_id} nao encontrado."}), 404

    return jsonify(animal_atualizado), 200


@app.route("/animais/<int:animal_id>", methods=["DELETE"])
def rota_excluir_animal(animal_id):
    """
    DELETE /animais/<id>

    Remove um animal do banco de dados.

    Resposta de sucesso: 200 OK, com uma mensagem de confirmacao.
    Resposta de erro: 404 Not Found, se nenhum animal existir com esse id.
    """
    excluido = models.excluir_animal(animal_id)

    if not excluido:
        return jsonify({"erro": f"Animal com id {animal_id} nao encontrado."}), 404

    return jsonify({"mensagem": f"Animal com id {animal_id} excluido com sucesso."}), 200


@app.errorhandler(404)
def rota_nao_encontrada(erro):
    """
    Tratador para rotas que nao existem na API (ex: /rota-invalida).
    Sem isso, o Flask retornaria uma pagina HTML de erro em vez de JSON.
    """
    return jsonify({"erro": "Rota nao encontrada."}), 404


@app.errorhandler(Exception)
def tratar_erro_inesperado(erro):
    """
    Tratador global para qualquer excecao nao capturada explicitamente
    dentro das rotas (ex: falha de conexao com o banco). Garante que a
    API sempre responda em JSON, mesmo diante de um erro inesperado.
    """
    return jsonify({"erro": "Erro interno no servidor.", "detalhes": str(erro)}), 500


if __name__ == "__main__":
    app.run(host=Config.HOST, port=Config.PORT, debug=Config.DEBUG)
