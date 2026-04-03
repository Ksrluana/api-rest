import { DataSource } from "typeorm";
import { ProductCategory } from "../entity/ProductCategory.js";

export default class CreateProductCategorySeeds {
  // Arrumado o nome da variável de dataSourse para dataSource
  public async run(dataSource: DataSource): Promise<void> {
    const categoryRepository = dataSource.getRepository(ProductCategory);

    const existingCount = await categoryRepository.count();

    // Melhor deixar > 0 para ficar mais claro
    if (existingCount > 0) {
      console.log(
        "A tabela Produto Categoria já possui dados. Nenhuma alteração foi realizada!",
      );
      return;
    }

    // Usamos o .create() para transformar o array no formato exato da Entidade
    const categories = categoryRepository.create([
      { name: "Bebidas" },
      { name: "Padaria" },
      { name: "Massas" },
    ]);

    await categoryRepository.save(categories);

    console.log("Categorias cadastradas com sucesso!");
  }
}
