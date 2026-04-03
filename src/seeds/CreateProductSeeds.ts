import { DataSource } from "typeorm"
import { Product } from "../entity/Product.js"
import { ProductSituation } from "../entity/ProductSituation.js"
import { ProductCategory } from "../entity/ProductCategory.js"

export default class CreateProductSeeds {

    public async run (dataSourse: DataSource): Promise<void>{

        const productRepository = dataSourse.getRepository(Product);
        const situationRepository = dataSourse.getRepository(ProductSituation);
        const categoryRepository = dataSourse.getRepository(ProductCategory);

        const existingCount = await productRepository.count();

        if(existingCount){
            console.log("A tabela Produto ja posssui dados. Nenhuma alteração foi realizada!");
            return;
        }

        // Busca as categorias ja cadastradas
        const bebidas = await categoryRepository.findOne({
            where: { name: "Bebidas" }
        });

        const padaria = await categoryRepository.findOne({
            where: { name: "Padaria" }
        });

        const massas = await categoryRepository.findOne({
            where: { name: "Massas" }
        });

        if(!bebidas || !padaria || !massas){
            console.log("Categorias necessárias não encontradas.");
            return;
        }

        // Busca as situations já cadastradas
        const disponivel = await situationRepository.findOne({
            where: { name: "Disponível" }
        });

        const esgotado = await situationRepository.findOne({
            where: { name: "Esgotado" }
        });

        const baixoEstoque = await situationRepository.findOne({
            where: { name: "Baixo estoque" }
        });

        if(!disponivel || !esgotado || !baixoEstoque){
            console.log("Situações necessárias não encontradas.");
            return;
        }

        const product = [
            {
                name: "Coca-Cola",
                productCategory: bebidas,
                productSituation: disponivel

            },
            {
                name: "Espaguete",
                productCategory: massas,
                productSituation: baixoEstoque
            }
        ]

        await productRepository.save(product);

        console.log("Produtos cadastrados")
    }
}
