import { AppDataSource } from "./data-source.js";
import CreateSituationsSeeds from "./seeds/CreateSituationsSeeds.js";
import CreateProductCategorySeeds from "./seeds/CreateProductCategorySeeds.js";
import CreateUserSeeds from "./seeds/CreateUserSeeds.js";

const runSeeds = async () => {
  console.log("Conectando ao banco de dados...");

  await AppDataSource.initialize();
  console.log("✅ Banco conectado com sucesso!");

  try {
    // 1. Rodar Situações PRIMEIRO (Usuários precisam delas)
    const situationsSeeds = new CreateSituationsSeeds();
    await situationsSeeds.run(AppDataSource);

    // 2. Rodar Categorias de Produtos
    const categorySeeds = new CreateProductCategorySeeds();
    await categorySeeds.run(AppDataSource);

    // 3. Rodar Usuários por último
    const userSeeds = new CreateUserSeeds();
    await userSeeds.run(AppDataSource);

    console.log("TODAS AS SEEDS FORAM FINALIZADAS!");
  } catch (error) {
    console.error("Ops, deu erro nas seeds:", error);
  } finally {
    await AppDataSource.destroy();
    console.log("Servidor desconectado. Pode olhar o Workbench!");
  }
};

runSeeds();
