import "reflect-metadata";
import { DataSource } from "typeorm";
import dotenv from "dotenv";
import { join, dirname } from "node:path"; // Adicionei o dirname aqui
import { fileURLToPath } from "node:url"; // Adicionei este import novo

// 1. Carregar as informações do arquivo .env
dotenv.config();

// 2. CRIAR O __dirname (Obrigatório para o seu projeto não travar)
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 3. Definir o dialeto
const dialect = (process.env.DB_DIALECT || "mysql") as
  | "mysql"
  | "mariadb"
  | "postgres"
  | "mongodb";

export const AppDataSource = new DataSource({
  type: dialect,
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USERNAME || "root",
  password: process.env.DB_PASSWORD || "root123",
  database: process.env.DB_DATABASE || "nodeapi",
  synchronize: false, // Deixe true para ele criar a tabela no MySQL agora!
  logging: false,

  // Agora o __dirname vai funcionar porque nós criamos ele ali em cima
  entities: [join(__dirname, "entity", "*.{ts,js}")],

  migrations: [join(__dirname, "migration", "*.{ts,js}")],
  subscribers: [],
});

// 4. Inicializar a conexão
AppDataSource.initialize()
  .then(() => {
    console.log("✅ Conexão com o banco de dados realizada com sucesso!");
  })
  .catch((error) => {
    console.error("❌ Erro na conexão com o banco de dados!", error);
  });
