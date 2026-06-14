import { AppDataSource } from "./data-source.js";
import CreateSituationsSeeds from "./seeds/CreateSituationsSeeds.js";
import CreateProductCategorySeeds from "./seeds/CreateProductCategorySeeds.js";
import CreateUserSeeds from "./seeds/CreateUserSeeds.js";

const runSeeds = async () => {
  console.log("Conectando ao banco de dados...");
  await AppDataSource.initialize();
  console.log("✅ Banco conectado com sucesso!");

  try {
    const situationsSeeds = new CreateSituationsSeeds();
    await situationsSeeds.run(AppDataSource);

    const categorySeeds = new CreateProductCategorySeeds();
    await categorySeeds.run(AppDataSource);

    const userSeeds = new CreateUserSeeds();
    await userSeeds.run(AppDataSource);

    console.log("✨ TODAS AS SEEDS FORAM FINALIZADAS COM SUCESSO!");
  } catch (error) {
    console.error("Ops, deu erro nas seeds:", error);
  } finally {
    await AppDataSource.destroy();
  }
};

runSeeds();
