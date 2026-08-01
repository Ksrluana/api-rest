# API REST

Projeto acadêmico de uma API REST para gerenciamento de usuários, produtos, categorias e situações de produtos.

A aplicação foi implementada individualmente como exercício de aprendizagem, acompanhando as videoaulas e orientações do professor Adriano Rodrigues Baião.

> Este é um projeto acadêmico guiado. A estrutura, as funcionalidades e as etapas de implementação seguiram o conteúdo apresentado durante as aulas.

## Objetivo do projeto

O objetivo deste projeto foi praticar conceitos de desenvolvimento back-end, incluindo:

- Criação de uma API REST
- Organização de rotas e controllers
- Persistência de dados
- Integração com banco de dados MySQL
- Autenticação de usuários
- Validação de informações
- Criptografia de senhas
- Uso de migrations
- Paginação de resultados

## Funcionalidades

- Autenticação de usuários
- Geração e validação de token JWT
- Cadastro e gerenciamento de usuários
- Criptografia de senhas
- Recuperação de senha por e-mail
- CRUD de produtos
- CRUD de categorias de produtos
- CRUD de situações de produtos
- Paginação de resultados
- Validação dos dados recebidos
- Verificação de registros duplicados
- Geração de slug para produtos
- Migrations para criação e atualização das tabelas
- Seeds para inserção de dados iniciais

## Tecnologias utilizadas

- Node.js
- TypeScript
- Express
- TypeORM
- MySQL
- JSON Web Token
- bcrypt
- Yup
- Nodemailer
- Dotenv
- CORS
- Git e GitHub

## Organização do projeto

```text
src/
├── controllers/    # Recebem e controlam as requisições
├── entity/         # Representam as tabelas do banco de dados
├── middlewares/    # Realizam verificações antes das requisições
├── migration/      # Controlam alterações na estrutura do banco
├── seeds/          # Inserem dados iniciais no banco
├── services/       # Contêm serviços e regras reutilizáveis
├── data-source.ts  # Configuração da conexão com o banco
└── index.ts        # Inicialização da aplicação
```

## Principais rotas

### Autenticação

| Método | Rota | Descrição |
|---|---|---|
| POST | `/` | Realiza o login |
| GET | `/validate-token` | Valida o token JWT |
| POST | `/new-users` | Cadastra um novo usuário |
| POST | `/recover-password` | Solicita a recuperação de senha |
| POST | `/validate-recover-password` | Valida a chave de recuperação |
| PUT | `/update-password` | Atualiza a senha do usuário |

### Usuários

| Método | Rota | Descrição |
|---|---|---|
| POST | `/usuario` | Cadastra um usuário |
| GET | `/usuario` | Lista os usuários |
| GET | `/usuario/:id` | Busca um usuário pelo ID |
| PUT | `/usuario/:id` | Atualiza um usuário |
| DELETE | `/usuario/:id` | Remove um usuário |

### Produtos

| Método | Rota | Descrição |
|---|---|---|
| POST | `/produto` | Cadastra um produto |
| GET | `/produto` | Lista os produtos |
| GET | `/produto/:id` | Busca um produto pelo ID |
| PUT | `/produto/:id` | Atualiza um produto |
| DELETE | `/produto/:id` | Remove um produto |

### Categorias de produtos

| Método | Rota | Descrição |
|---|---|---|
| POST | `/categoriaproduto` | Cadastra uma categoria |
| GET | `/categoriaproduto` | Lista as categorias |
| GET | `/categoriaproduto/:id` | Busca uma categoria pelo ID |
| PUT | `/categoriaproduto/:id` | Atualiza uma categoria |
| DELETE | `/categoriaproduto/:id` | Remove uma categoria |

### Situações de produtos

| Método | Rota | Descrição |
|---|---|---|
| POST | `/situacaoproduto` | Cadastra uma situação |
| GET | `/situacaoproduto` | Lista as situações |
| GET | `/situacaoproduto/:id` | Busca uma situação pelo ID |
| PUT | `/situacaoproduto/:id` | Atualiza uma situação |
| DELETE | `/situacaoproduto/:id` | Remove uma situação |

## Como executar o projeto

### Pré-requisitos

Antes de começar, tenha instalado:

- Node.js
- MySQL
- Git

### 1. Clone o repositório

```bash
git clone https://github.com/Ksrluana/api-rest.git
```

### 2. Entre na pasta do projeto

```bash
cd api-rest
```

### 3. Instale as dependências

```bash
npm install
```

### 4. Crie o banco de dados

Abra o MySQL e execute:

```sql
CREATE DATABASE IF NOT EXISTS nodeapi
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Esse comando cria um banco chamado `nodeapi`.

### 5. Configure as variáveis de ambiente

Crie um arquivo chamado `.env` na raiz do projeto:

```env
DB_DIALECT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=nodeapi
DB_USERNAME=root
DB_PASSWORD=sua_senha

PORT=8080
JWT_SECRET=coloque_uma_chave_secreta

EMAIL_HOST=
EMAIL_PORT=
EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM=
EMAIL_ADM=

APP=API REST
```

> O arquivo `.env` contém informações particulares e não deve ser publicado no GitHub.

### 6. Compile o projeto

```bash
npm run build
```

### 7. Execute as migrations

```bash
npx typeorm migration:run -d dist/data-source.js
```

As migrations criam as tabelas necessárias dentro do banco de dados.

### 8. Inicie a aplicação

```bash
npm run dev
```

A API será executada localmente em:

```text
http://localhost:8080
```

## Paginação

As rotas de listagem podem receber parâmetros de paginação.

Exemplo:

```text
GET /produto?page=1&limit=10
```

Nesse exemplo:

- `page=1` representa a primeira página
- `limit=10` limita o resultado a dez registros

## Autenticação

As rotas protegidas utilizam token JWT.

O token deve ser enviado no cabeçalho da requisição:

```text
Authorization: Bearer SEU_TOKEN
```

## Aprendizados

Durante o desenvolvimento deste projeto, foram praticados conceitos como:

- Funcionamento de uma API REST
- Requisições HTTP
- Criação de rotas
- Controllers e entidades
- Integração com MySQL
- Mapeamento de dados com TypeORM
- Autenticação com JWT
- Criptografia de senhas
- Validação de dados
- Variáveis de ambiente
- Migrations e seeds
- Organização de um projeto back-end

## Melhorias futuras

- Adicionar testes automatizados
- Documentar a API com Swagger ou OpenAPI
- Criar um tratamento global de erros
- Padronizar as respostas da API
- Adicionar Docker
- Publicar a API em um serviço de hospedagem
- Criar uma aplicação front-end para consumir a API

## Desenvolvimento

Projeto implementado individualmente por Luana Kesia como atividade acadêmica guiada.

O desenvolvimento acompanhou as aulas do professor Adriano Rodrigues Baião, com o objetivo de praticar a construção de APIs REST, autenticação, validação de dados e persistência em banco de dados.

## Origem e créditos

Este projeto foi desenvolvido acompanhando as videoaulas e orientações do professor Adriano Rodrigues Baião.

A estrutura inicial, as funcionalidades e as etapas de implementação seguiram o conteúdo apresentado durante as aulas.

[Canal do professor Adriano Rodrigues Baião](https://www.youtube.com/@adrianobaiao1266/playlists)
