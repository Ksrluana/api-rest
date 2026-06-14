import { AppDataSource } from "../data-source.js"; // <-- Adicionado .js
import { User } from "../entity/Users.js"; // <-- Adicionado .js
import jwt from "jsonwebtoken"; // <-- Adicionado para a linha do token funcionar

export class AuthService {
  // Uma boa prática é passar a Entidade direto em vez da string "User"
  private userRepository = AppDataSource.getRepository(User);

  /**
   * Autentica um usuário com base em e-mail e senha.
   * @param email - O e-mail do usuário
   * @param password - A senha do usuário
   * @returns O usuário autenticado ou null se a autenticação falhar
   * @throws Erro se ocorrer um problema durante a autenticação
   */
  async login(
    email: string,
    password: string,
  ): Promise<{ id: number; name: string; email: string; token: string }> {
    // Buscar o usuário no banco de dados
    const user = await this.userRepository.findOne({
      where: { email },
    });

    // Se o usuário não for encontrado, lançar um erro
    if (!user) {
      throw new Error("Usuário ou senha inválidos!");
    } // <-- Faltava fechar essa chave!

    // Verificar se a senha está correta
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      throw new Error("Usuário ou senha inválidos!");
    }

    // Gerar um token de autenticação
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET as string, {
      expiresIn: "7d",
    });

    // Retornar os dados do usuário e o token
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      token,
    };
  } // <-- A chave que fecha a função login fica aqui no final!
}
