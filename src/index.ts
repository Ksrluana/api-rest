import express from "express";
import dotenv from "dotenv";
import { AppDataSource } from "./data-source.js";

// 1. Importar os Controllers
import AuthController from "./controllers/AuthController.js";
import SituationController from "./controllers/SituationController.js";
import UserController from "./controllers/UserController.js";
import ProductController from "./controllers/ProductController.js";
import ProductCategoryController from "./controllers/ProductCategoryController.js";
import ProductSituationController from "./controllers/ProductSituationControlller.js";
import TesteConectionController from "./controllers/TesteConectionController copy.js";
import cors from "cors";

dotenv.config();

const app = express();
app.use(express.json());
app.set("json spaces", 2);

//criar o mididleware de CORS
app.use(cors());

// 2. Definir as Rotas
app.use("/", TesteConectionController);
app.use("/", AuthController);
app.use("/", SituationController);
app.use("/", UserController);
app.use("/", ProductController);
app.use("/", ProductCategoryController);
app.use("/", ProductSituationController);

const PORT = process.env.PORT || 8080;

// 3. Inicializar o Banco e depois o Servidor
AppDataSource.initialize()
  .then(() => {
    console.log("Conexão com o banco de dados realizada com sucesso!");
    app.listen(PORT, () => {
      console.log(`Servidor rodando em: http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("❌ Erro ao conectar no banco:", error);
  });
