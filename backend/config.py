"""
config.py

Centraliza as configuracoes gerais da aplicacao Flask (modo debug, host,
porta e origens permitidas pelo CORS).

Diferente do database.py (que cuida exclusivamente da conexao com o banco),
este arquivo cuida do comportamento da aplicacao web em si.
"""

import os
from dotenv import load_dotenv

# Garante que as variaveis do .env estejam disponiveis, mesmo que este
# modulo seja importado antes do database.py em algum ponto do projeto.
load_dotenv()


def _str_to_bool(valor: str) -> bool:
    """
    Converte uma variavel de ambiente (sempre lida como string) para um
    booleano Python de forma segura.

    Variaveis de ambiente nunca sao booleanas de verdade -- "True", "true",
    "1" e "yes" devem ser tratados como equivalentes a True; qualquer outro
    valor (incluindo ausencia da variavel) e tratado como False.
    """
    if valor is None:
        return False
    return valor.strip().lower() in ("true", "1", "yes")


class Config:
    """
    Classe de configuracao da aplicacao Flask.

    Mantida como uma classe (em vez de variaveis soltas) para permitir,
    no futuro, criar variacoes como DevelopmentConfig e ProductionConfig
    que herdam desta classe base, caso o projeto cresca.
    """

    # Ativa ou desativa o modo debug do Flask (reinício automático do
    # servidor e paginas de erro detalhadas). Deve ser True apenas em
    # desenvolvimento -- no Render (producao), sera configurado como False.
    DEBUG = _str_to_bool(os.getenv("FLASK_DEBUG"))

    # Host e porta em que o servidor Flask vai escutar localmente.
    # 0.0.0.0 significa "aceitar conexoes de qualquer interface de rede",
    # necessario para que o servidor tambem funcione corretamente quando
    # hospedado no Render.
    HOST = os.getenv("FLASK_HOST", "0.0.0.0")
    PORT = int(os.getenv("FLASK_PORT", 5000))

    # Lista de origens (dominios) autorizadas a fazer requisicoes para esta
    # API, usada na configuracao do Flask-CORS em app.py. Durante o
    # desenvolvimento, liberamos o front-end rodando localmente atraves do
    # Live Server (porta padrao 5500) e do proprio navegador aberto direto
    # no arquivo (origem "null"). Em producao, este valor devera ser
    # atualizado para o dominio real do frontend no Render.
    ORIGENS_PERMITIDAS = [
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:5501",
        "http://localhost:5501",
        "null",  # navegador ao abrir o index.html direto do disco (file://)
    ]
