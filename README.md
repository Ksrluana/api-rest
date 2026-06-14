# PASSO 1

--> Instalar o node.js na versao 22 ou superior;

# PASSO 2

--> Criar o arquivo package - comando: npm init

# PASSO 3

--> Instalar o Express para gerenciar as requisições, rotas e URLs, entre outras funcionalidades. - comando: npm i express

# PASSO 4

--> Instalar pacotes de suporte para o TypeScript - comandos: npm i --save-dev @types/express
npm i --save-dev @types/node

# PASSO 5

--> Instalar o compilador do TS - comando: npm i --save-dev ts-node

# PASSO 6

--> Gerar o arquivo para configuração do TS. - comando: npx tsc --init

--> Configurar dois arquivos dentro do tsconfig.json
"outDir": "dist",
"rootDir": "src",

# PASSO 7

--> Importar a biblioteca do express - comando: import express, {type Request, type Response} from 'express';

# PASSO 8

--> Compilar o arquivo tsc - comando: npx tsc

--> criar a aplicação (const app = express) e rota principal: app.get('/', (req: Request, res: Response) => {res.send('Olá, mundo!');})

--> iniciar o servidor - comando: node dist/index.js

# PASSO 9

--> Automatizar a execução do servidor - comando:
"build": "tsc",
"start": "node dist/index.js",
"watch": "tsc --watch",
"start:watch": "npm run watch & node --dist/index.js"

# PASSO 10

--> Instalar uma dependencia para operacionalizar o processo simultaneo. - comando: npm i --save-dev concurrently

--> Atualizar o script do tsconfig para:
"start:watch": "concurrently \"npm run watch\" \"node --dist/index.js\""

# IMPORTANTE:

Foi necessário alterar o script "dev" para "node --loader ts-node/esm src/index.ts", devido ao fato de que o Node.js (nas versões mais recentes) não reconhece nativamente a extensão .ts quando o projeto está configurado como ES Modules ("type": "module"). O uso do --loader serve para "ensinar" o Node a interpretar o TypeScript em tempo de execução.

Também foi necessário adaptar o script de desenvolvimento porque o Node 22 exige um loader específico para trabalhar com ES Modules e TypeScript simultaneamente.

# PASSO 11

--> Criar a pasta "controllers" dentro da src;
--> na pasta, criar o arquivo "login.ts" e replicar o mesmo código do index.ts (alterando app para router).
--> dentro do index.ts alteramos as rotas e incluimos o controller:
import login from "./controllers/login.js";
import {log} from "console";
app.use('/', login);

# FIM DA PARTE 1

# PASSO 12

--> Instalar a MYSQL.
--> configurar o MYSQL dentro do VSCODE pelo comando: "mysql -h localhost -u root -p"

# PASSO 13

--> criar uma Query no banco de dados: CREATE DATABASE nodeapi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
--> para sair do banco, só digitar EXIT.

# PASSO 14

--> Instalar as dependências para conectar o Node.js (TS) com o banco de dados.
--> Instalar as seguintes bibliotecas:

1. npm install typeorm --save
2. npm install reflect-metadata --save
3. npm install mysql2

# PASSO 15

--> adicionar o arquivo data-source.ts dentro da pasta SRC;
--> copiar o código do site TypeORM e colar no data-source;
--> fazer as seguintes inclusões/alterações:

1.importar a biblioteca: import "reflect-metadata";
2.importar o datasource: import {DataSource} from "typeorm";
3.alterar informações do banco, para o que estamos usando.

# COMANDO PARA INICIALIZAR O SERVIDOR:

--> npm run dev

# PASSO 16

Instalar as variaveis de ambiente:

1. npm i dotenv --save
2. npm i --save-dev @types/dotenv

# PASSO 17

--> criar o arquivo .env e configurar as informações do banco.
--> no arquivo index.ts fazer as importações do env.
--> atualizar as rotas das portas no data-sour ces.

# PASSO 18

npx typeorm migration:create src/migration/CreateSituationsTable

npx typeorm migration:create src/migration/CreateUsersTable

npx typeorm migration:run -d dist/data-source.js

node dist/run-seeds.js

# PASSO 19

--> vamos vincular um validador de formulários

- npm i yup

--> vamos vincular ao código TypeScript

---

| const schema = yup.object().shape({
| nameSituation: yup
| .string()
| .required("O campo nome é obrigatório!")
| .min(3, "O campo nome deve conter no mínimo 3 caracteres!"),
| });
| await schema.validate(req.body, { abortEarly: false });

---
