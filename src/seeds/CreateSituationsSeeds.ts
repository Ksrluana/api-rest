import { DataSource } from "typeorm";
import { Situation } from "../entity/Situations.js"; // Colocamos o "s" no final do arquivo aqui!

export default class CreateSituationSeeds {
  public async run(dataSource: DataSource): Promise<void> {
    const situationRepository = dataSource.getRepository(Situation);

    const existingCount = await situationRepository.count();

    if (existingCount > 0) {
      console.log("A tabela situações já possui dados. Nenhuma alteração foi realizada!");
      return;
    }

    // Passando pelo .create() para transformar no formato da entidade
    const situations = situationRepository.create([
      { nameSituation: "Ativo" },
      { nameSituation: "Inativo" },
      { nameSituation: "Pendente" },
    ]);

    await situationRepository.save(situations);

    console.log("Situações cadastradas com sucesso!");
  }
}