"""
database.py

Responsavel exclusivo por abrir e fechar conexoes com o banco PostgreSQL (Neon).

Nenhum outro modulo do projeto deve importar psycopg2 diretamente ou montar
a connection string. Toda comunicacao com o banco passa por este arquivo,
seguindo o principio de responsabilidade unica.
"""

import os
import psycopg2
from dotenv import load_dotenv

# Carrega as variaveis definidas no arquivo .env para o ambiente do processo
# Python. Precisa ser chamado antes de qualquer os.getenv() que dependa do
# .env, por isso fica no topo do modulo, fora de qualquer funcao.
load_dotenv()

# Le a connection string do banco a partir da variavel de ambiente DATABASE_URL.
# Se a variavel nao existir, o valor sera None -- isso e tratado em get_connection().
DATABASE_URL = os.getenv("DATABASE_URL")


def get_connection():
    """
    Abre e retorna uma nova conexao com o banco PostgreSQL.

    Cada chamada desta funcao cria uma conexao independente. E
    responsabilidade de quem chamar esta funcao fechar a conexao
    (connection.close()) assim que terminar de usa-la, idealmente
    dentro de um bloco try/except/finally.

    Levanta uma excecao (RuntimeError) se a variavel DATABASE_URL nao
    estiver configurada, evitando que o erro apareca de forma confusa
    mais adiante, dentro do psycopg2.
    """
    if not DATABASE_URL:
        raise RuntimeError(
            "A variavel de ambiente DATABASE_URL nao foi encontrada. "
            "Verifique se o arquivo .env existe na pasta backend/ e "
            "se ele contem a linha DATABASE_URL=... com a string de "
            "conexao copiada do Neon."
        )

    connection = psycopg2.connect(DATABASE_URL)
    return connection


def test_connection():
    """
    Funcao utilitaria para testar rapidamente se a conexao com o banco
    esta funcionando. Executa uma consulta simples (SELECT 1) e imprime
    o resultado no terminal.

    Uso: python database.py
    """
    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("SELECT 1;")
        resultado = cursor.fetchone()

        print("Conexao com o banco Neon estabelecida com sucesso!")
        print(f"Resultado do teste (SELECT 1): {resultado}")

    except Exception as erro:
        print("Falha ao conectar com o banco de dados.")
        print(f"Detalhes do erro: {erro}")

    finally:
        # Fecha cursor e conexao independentemente do resultado acima,
        # evitando conexoes penduradas no banco.
        if cursor is not None:
            cursor.close()
        if connection is not None:
            connection.close()


# Permite testar este arquivo isoladamente, rodando: python database.py
if __name__ == "__main__":
    test_connection()
