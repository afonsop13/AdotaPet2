# 🐾 AdotaPet

Sistema web para gerenciamento de animais disponíveis para adoção, desenvolvido
como projeto acadêmico. Permite que ONGs, protetores independentes e abrigos
cadastrem, pesquisem, atualizem e removam animais de um catálogo público de
adoção, através de um CRUD completo integrado a uma API REST.

## 📖 Sobre o projeto

O AdotaPet foi construído para demonstrar, na prática, a integração entre um
front-end estático (HTML, CSS e JavaScript puro) e uma API REST em Flask,
persistindo dados em um banco PostgreSQL hospedado no Neon. O projeto segue
boas práticas de organização em camadas (rotas → regras de acesso a dados →
conexão com o banco), tratamento de erros consistente e uma interface
responsiva.

## 🛠️ Tecnologias utilizadas

**Back-end**
- [Python 3](https://www.python.org/)
- [Flask](https://flask.palletsprojects.com/) — microframework web
- [psycopg2](https://www.psycopg.org/) — driver de conexão com PostgreSQL
- [Flask-CORS](https://flask-cors.readthedocs.io/) — liberação de origens no CORS
- [python-dotenv](https://pypi.org/project/python-dotenv/) — variáveis de ambiente
- [Gunicorn](https://gunicorn.org/) — servidor WSGI de produção

**Banco de dados**
- [PostgreSQL](https://www.postgresql.org/) hospedado no [Neon](https://neon.tech/)

**Front-end**
- HTML5, CSS3 e JavaScript puro (Vanilla JS) — sem frameworks

**Infraestrutura**
- [Git](https://git-scm.com/) e [GitHub](https://github.com/) — versionamento
- [Render](https://render.com/) — deploy e hospedagem

## 📁 Estrutura de pastas

```
AdotaPet/
├── backend/
│   ├── app.py              # Rotas da API REST (Flask)
│   ├── models.py           # Funções de acesso a dados (SQL)
│   ├── database.py         # Conexão com o PostgreSQL
│   ├── config.py           # Configurações gerais da aplicação
│   ├── requirements.txt    # Dependências Python
│   ├── sql/
│   │   ├── schema.sql          # Script de criação da tabela animais
│   │   └── testes_api.http     # Exemplos de requisições para teste manual
│   ├── .env                # Variáveis de ambiente (não versionado)
│   └── .gitignore
│
├── frontend/
│   ├── index.html          # Listagem, busca e filtros
│   ├── cadastro.html       # Formulário de cadastro (CREATE)
│   ├── editar.html         # Formulário de edição (UPDATE)
│   ├── detalhes.html       # Visualização detalhada (READ individual)
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── app.js          # Lógica da listagem
│       ├── cadastro.js
│       ├── editar.js
│       └── detalhes.js
│
├── TESTES_INTEGRACAO.md    # Checklist de testes end-to-end
└── README.md
```

## 🚀 Instalação e execução local

### Pré-requisitos

- Python 3.10 ou superior
- Uma conta gratuita no [Neon](https://neon.tech/)
- Extensão **Live Server** (VS Code) para rodar o front-end

### 1. Clonar o repositório

```bash
git clone https://github.com/SEU-USUARIO/adotapet.git
cd adotapet
```

### 2. Configurar o back-end

```bash
cd backend
python3 -m venv venv

# Ativar o ambiente virtual
source venv/bin/activate      # Linux/macOS
venv\Scripts\activate         # Windows

pip install -r requirements.txt
```

### 3. Configurar o arquivo `.env`

Crie um arquivo `.env` dentro de `backend/`, com o seguinte conteúdo,
substituindo pela sua connection string real do Neon:

```
DATABASE_URL=postgresql://usuario:senha@seu-host-pooler.regiao.aws.neon.tech/adotapet_db?sslmode=require
FLASK_ENV=development
FLASK_DEBUG=True
```

### 4. Criar a tabela no banco

Copie o conteúdo de `backend/sql/schema.sql` e execute no **SQL Editor** do
Neon Console (ou via `psql`).

### 5. Rodar o back-end

```bash
python app.py
```

A API estará disponível em `http://127.0.0.1:5000`.

### 6. Rodar o front-end

Abra a pasta `frontend/` no VS Code e clique com o botão direito em
`index.html` → **Open with Live Server**. O navegador abrirá em
`http://127.0.0.1:5500`.

## 🌐 Deploy

O back-end é hospedado no **Render** como um Web Service, conectado
diretamente a este repositório GitHub — cada `git push` na branch `main`
dispara um novo deploy automaticamente.

Variáveis de ambiente configuradas no Render:

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | Connection string do banco Neon |
| `FLASK_DEBUG` | `False` em produção |
| `PYTHON_VERSION` | Versão do Python utilizada |

Comando de build: `pip install -r requirements.txt`
Comando de start: `gunicorn --bind 0.0.0.0:$PORT app:app`

## ✅ Funcionalidades

- [x] Cadastro de animais com validação de campos obrigatórios
- [x] Listagem de animais em cards, com foto, nome, espécie, raça, sexo,
      fase de vida e status
- [x] Busca por nome e raça (parcial, case-insensitive)
- [x] Filtro por espécie e por status da adoção
- [x] Visualização detalhada de um animal específico
- [x] Edição completa dos dados de um animal
- [x] Exclusão com confirmação
- [x] Tratamento de erros consistente em toda a API (respostas em JSON)
- [x] Interface responsiva (desktop e mobile)

## 🔮 Melhorias futuras

- Upload de imagens diretamente (em vez de exigir uma URL externa)
- Autenticação para restringir cadastro/edição/exclusão a usuários logados
- Paginação na listagem de animais
- Testes automatizados (unitários e de integração) para a API
- Ordenação customizável na listagem (por nome, data de cadastro, etc.)

## 👤 Autor

Projeto acadêmico desenvolvido como exercício de integração full stack
(Flask + PostgreSQL + JavaScript puro).
