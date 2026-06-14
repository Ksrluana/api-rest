import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

// Criar interface para adicionar o user dentro do Request
export interface AuthRequest extends Request {
  user?: { id: number };
}

export function verifyToken(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void {
  // 1. Obter o token do header Authorization
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({ mensagem: "Token inválido ou expirado!" });
    return;
  }

  // 2. Extrair apenas o token (o padrão do authHeader é "Bearer kjh123token...")
  const token = authHeader.split(" ")[1];

  if (!token) {
    res.status(401).json({ mensagem: "Formato de token inválido!" });
    return;
  }

  try {
    // 3. Verificar e decodificar o token usando a sua chave secreta
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
      id: number;
    };

    // 4. Salvar o id do usuário no Request para as próximas rotas usarem
    req.user = { id: decoded.id };

    // 5. Autenticação deu sucesso! Passa a bola pra frente
    next();
  } catch (error) {
    // 6. Se o token expirou, foi forjado ou é inválido, o jwt.verify joga pro catch
    res.status(401).json({ mensagem: "Token inválido ou expirado!" });
    return;
  }
}
