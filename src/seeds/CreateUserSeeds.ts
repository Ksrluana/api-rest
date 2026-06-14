import { DataSource } from "typeorm";
import { User } from "../entity/Users.js"; // Arquivo no plural (Users)
import { Situation } from "../entity/Situations.js"; // Arquivo no plural (Situations)

export default class CreateUserSeeds {
  public async run(dataSource: DataSource): Promise<void> {
    // Pegando os repositórios (ajustado para usar Users no plural, como na sua entidade)
    const userRepository = dataSource.getRepository(User);
    const situationRepository = dataSource.getRepository(Situation);

    const existingCount = await userRepository.count();

    if (existingCount > 0) {
      console.log(
        "A tabela de usuários já possui dados. Nenhuma alteração foi realizada!",
      );
      return;
    }

    // Busca as situations já cadastradas
    const ativo = await situationRepository.findOne({
      where: { nameSituation: "Ativo" },
    });

    const inativo = await situationRepository.findOne({
      where: { nameSituation: "Inativo" },
    });

    const pendente = await situationRepository.findOne({
      where: { nameSituation: "Pendente" },
    });

    if (!ativo || !inativo || !pendente) {
      console.log(
        "Situações não encontradas no banco. Rode as seeds de Situations primeiro!",
      );
      return;
    }

    // Passando pelo .create() para formatar certinho
    const users = userRepository.create([
      {
        name: "Everaldo silva",
        email: "everaldo@email.com",
        password: "123456",
        situation: ativo,
      },
      {
        name: "Helena sousa",
        email: "helena@email.com",
        password: "123456",
        situation: inativo,
      },
    ]);

    await userRepository.save(users);

    console.log("Usuários cadastrados com sucesso!");
  }
}
