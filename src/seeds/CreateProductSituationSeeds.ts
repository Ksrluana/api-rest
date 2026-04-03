import { DataSource } from "typeorm"
import { ProductSituation } from "../entity/ProductSituation.js"


export default class CreateProductSituationSeeds{

    public async run (dataSourse: DataSource): Promise<void>{

        const situationRepository = dataSourse.getRepository(ProductSituation);

        const existingCount = await situationRepository.count();

        if(existingCount){
            console.log("A tabela produto situações ja posssui dados. Nenhuma alteração foi realizada!");
            return;
        }

        const situation = [
            {name: "Disponível"},
            {name: "Esgotado"},
            {name: "Baixo estoque"}
        ]

        await situationRepository.save(situation);

        console.log("Situações cadastradas")
    }
}