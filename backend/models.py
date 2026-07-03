"""
models.py

Camada de acesso a dados do sistema AdotaPet.

Contem as funcoes que executam as operacoes de CRUD (Create, Read, Update,
Delete) sobre a tabela "animais", usando as conexoes fornecidas por
database.py. Nenhuma logica de rota HTTP deve existir aqui -- este modulo
so conhece SQL e nao sabe nada sobre requisicoes/respostas web.
"""

from psycopg2.extras import RealDictCursor
from database import get_connection


def listar_animais(filtros=None):
    """
    Retorna a lista de todos os animais cadastrados, na forma de uma lista
    de dicionarios. Aceita um dicionario opcional de filtros com as chaves:
    "nome", "raca", "especie" e "status", usados para pesquisa e filtragem.

    Todos os filtros sao opcionais e combinados com AND quando presentes.
    """
    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor(cursor_factory=RealDictCursor)

        condicoes = []
        valores = []

        if filtros:
            if filtros.get("nome"):
                condicoes.append("nome ILIKE %s")
                valores.append(f"%{filtros['nome']}%")

            if filtros.get("raca"):
                condicoes.append("raca ILIKE %s")
                valores.append(f"%{filtros['raca']}%")

            if filtros.get("especie"):
                condicoes.append("especie = %s")
                valores.append(filtros["especie"])

            if filtros.get("status"):
                condicoes.append("status = %s")
                valores.append(filtros["status"])

        sql = "SELECT * FROM animais"
        if condicoes:
            sql += " WHERE " + " AND ".join(condicoes)
        sql += " ORDER BY id DESC;"

        cursor.execute(sql, tuple(valores))
        animais = cursor.fetchall()

        return list(animais)

    finally:
        if cursor is not None:
            cursor.close()
        if connection is not None:
            connection.close()


def buscar_animal_por_id(animal_id):
    """
    Retorna um unico animal (dicionario) correspondente ao id informado,
    ou None caso nenhum animal seja encontrado com esse id.
    """
    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor(cursor_factory=RealDictCursor)

        cursor.execute("SELECT * FROM animais WHERE id = %s;", (animal_id,))
        animal = cursor.fetchone()

        return animal

    finally:
        if cursor is not None:
            cursor.close()
        if connection is not None:
            connection.close()


def inserir_animal(dados):
    """
    Insere um novo animal no banco de dados a partir de um dicionario com
    os dados recebidos (ja validados por quem chamou esta funcao).

    Retorna o dicionario completo do animal recem-criado, incluindo o "id"
    gerado automaticamente pelo banco (SERIAL).
    """
    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor(cursor_factory=RealDictCursor)

        sql = """
            INSERT INTO animais
                (nome, especie, raca, sexo, fase_vida, cor,
                 castrado, vacinado, contato, foto, status)
            VALUES
                (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING *;
        """
        valores = (
            dados.get("nome"),
            dados.get("especie"),
            dados.get("raca"),
            dados.get("sexo"),
            dados.get("fase_vida"),
            dados.get("cor"),
            dados.get("castrado"),
            dados.get("vacinado"),
            dados.get("contato"),
            dados.get("foto"),
            dados.get("status"),
        )

        cursor.execute(sql, valores)
        novo_animal = cursor.fetchone()

        # INSERT altera dados no banco, por isso precisa de commit explicito.
        connection.commit()

        return novo_animal

    except Exception:
        # Em caso de erro, desfaz qualquer alteracao parcial antes de propagar
        # a excecao para quem chamou esta funcao (a rota em app.py).
        if connection is not None:
            connection.rollback()
        raise

    finally:
        if cursor is not None:
            cursor.close()
        if connection is not None:
            connection.close()


def atualizar_animal(animal_id, dados):
    """
    Atualiza todos os campos de um animal existente, identificado por
    animal_id, com os novos valores fornecidos em "dados".

    Retorna o dicionario atualizado do animal, ou None caso nenhum animal
    exista com o id informado.
    """
    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor(cursor_factory=RealDictCursor)

        sql = """
            UPDATE animais
            SET nome = %s,
                especie = %s,
                raca = %s,
                sexo = %s,
                fase_vida = %s,
                cor = %s,
                castrado = %s,
                vacinado = %s,
                contato = %s,
                foto = %s,
                status = %s
            WHERE id = %s
            RETURNING *;
        """
        valores = (
            dados.get("nome"),
            dados.get("especie"),
            dados.get("raca"),
            dados.get("sexo"),
            dados.get("fase_vida"),
            dados.get("cor"),
            dados.get("castrado"),
            dados.get("vacinado"),
            dados.get("contato"),
            dados.get("foto"),
            dados.get("status"),
            animal_id,
        )

        cursor.execute(sql, valores)
        animal_atualizado = cursor.fetchone()

        connection.commit()

        return animal_atualizado

    except Exception:
        if connection is not None:
            connection.rollback()
        raise

    finally:
        if cursor is not None:
            cursor.close()
        if connection is not None:
            connection.close()


def excluir_animal(animal_id):
    """
    Remove um animal do banco de dados a partir do seu id.

    Retorna True se algum registro foi de fato excluido, ou False caso
    nenhum animal existisse com o id informado.
    """
    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("DELETE FROM animais WHERE id = %s;", (animal_id,))

        # cursor.rowcount informa quantas linhas foram afetadas pelo ultimo
        # comando -- usamos isso para saber se o animal realmente existia.
        linhas_afetadas = cursor.rowcount

        connection.commit()

        return linhas_afetadas > 0

    except Exception:
        if connection is not None:
            connection.rollback()
        raise

    finally:
        if cursor is not None:
            cursor.close()
        if connection is not None:
            connection.close()
