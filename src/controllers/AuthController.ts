import express, { type Request, type Response } from "express";
import { AuthService } from "../services/AuthService.js";
import * as yup from "yup";
import { AppDataSource } from "../data-source.js";
import { User } from "../entity/Users.js";
import crypto from "crypto";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

// --- 1. ROTA DE LOGIN ---
router.post("/", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ mensagem: "E-mail e senha são obrigatórios!" });
    }

    const authService = new AuthService();
    const userData = await authService.login(email, password);

    return res.status(200).json(userData);
  } catch (error: any) {
    return res
      .status(401)
      .json({ mensagem: error.message || "Erro de autenticação!" });
  }
});

router.get(
  "/validate-token",
  verifyToken,
  async (req: Request, res: Response) => {
    res
      .status(200)
      .json({ mensagem: "Token válido", userId: (req as any).userId });
  },
);

router.post("/new-users", verifyToken, async (req: Request, res: Response) => {
  try {
    const schema = yup.object().shape({
      name: yup
        .string()
        .trim()
        .required("O campo nome é obrigatório!")
        .min(3, "O campo nome deve conter no mínimo 3 caracteres!"),

      email: yup
        .string()
        .trim()
        .email("Insira um e-mail válido!")
        .required("O campo e-mail é obrigatório!"),

      password: yup
        .string()
        .trim()
        .required("O campo senha é obrigatório!")
        .min(6, "O campo senha deve conter no mínimo 6 caracteres!"),

      situationId: yup
        .number()
        .typeError("A situação informada é inválida!")
        .integer()
        .required("O campo situationId é obrigatório!"),
    });

    // ✅ data recebe os valores validados pelo yup
    const data = await schema.validate(req.body, { abortEarly: false });

    const userRepository = AppDataSource.getRepository(User);

    // REGRA DE DUPLICIDADE
    const existingUser = await userRepository.findOne({
      where: { email: data.email },
    });

    if (existingUser) {
      return res
        .status(400)
        .json({ mensagem: "Já existe um usuário cadastrado com este e-mail!" });
    }

    // ✅ Hash da senha antes de salvar
    data.password = await bcrypt.hash(data.password, 10);

    // ✅ Usando data.* para garantir que password hasheado e situationId sejam salvos
    const newUser = userRepository.create({
      name: data.name,
      email: data.email,
      password: data.password,
      situation: { id: data.situationId } as any,
    });

    await userRepository.save(newUser);

    res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso!",
      user: newUser,
    });
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return res.status(400).json({ mensagem: error.errors });
    }

    console.error("Erro ao cadastrar:", error);
    res.status(500).json({ mensagem: "Erro ao cadastrar usuário!" });
  }
});

// --- 2. ROTA DE GERAR LINK E ENVIAR E-MAIL ---
router.post("/recover-password", async (req: Request, res: Response) => {
  try {
    const data = req.body;

    const schema = yup.object().shape({
      urlRecoverPassword: yup.string().trim().required("A URL é obrigatória!"),
      email: yup
        .string()
        .trim()
        .email("Insira um e-mail válido!")
        .required("O campo e-mail é obrigatório!"),
    });

    await schema.validate(data, { abortEarly: false });

    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({
      where: { email: data.email },
    });

    if (!user) {
      return res.status(404).json({
        mensagem: "Não existe um usuário cadastrado com este e-mail!",
      });
    }

    user.recoverPassword = crypto.randomBytes(32).toString("hex");
    await userRepository.save(user);

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const linkRecuperacao = `${data.urlRecoverPassword}?email=${data.email}&key=${user.recoverPassword}`;

    const message_content = {
      from: process.env.EMAIL_FROM,
      to: data.email,
      subject: "Recuperação de Senha",
      text: `Prezado(a) ${user.name} \n\n
      Informamos que a sua solicitação de alteração de senha foi recebida com sucesso.\n\n
      Clique ou copie o link para criar uma nova senha em nosso sistema:
      ${linkRecuperacao}\n\n
      Esta mensagem foi enviada a você pela empresa ${process.env.APP}.\n\n
      Você está recebendo porque está cadastrado no banco de dados da empresa ${process.env.APP}.
      Nenhum e-mail enviado pela empresa ${process.env.APP} tem arquivos anexados ou solicita
      o preenchimento de senhas e informações cadastrais.\n\n`,
      html: `Prezado(a) ${user.name} <br><br>
      Informamos que a sua solicitação de alteração de senha foi recebida com sucesso.<br><br>
      Clique no link para criar uma nova senha em nosso sistema:<br>
      <a href='${linkRecuperacao}'>${linkRecuperacao}</a><br><br>
      Esta mensagem foi enviada a você pela empresa ${process.env.APP}.<br><br>
      Você está recebendo porque está cadastrado no banco de dados da empresa ${process.env.APP}.<br>
      Nenhum e-mail enviado pela empresa ${process.env.APP} tem arquivos anexados ou solicita o preenchimento de senhas e informações cadastrais.`,
    };

    transporter.sendMail(message_content, function (err) {
      if (err) {
        console.log("Erro ao enviar o email: ", err);
        return res.status(500).json({
          mensagem:
            "Email não enviado, tente novamente ou contate " +
            process.env.EMAIL_ADM,
        });
      } else {
        return res.status(200).json({
          mensagem:
            "Email enviado com sucesso, verifique sua caixa de entrada!",
          urlRecoverPassword: linkRecuperacao,
        });
      }
    });
  } catch (error: any) {
    if (error instanceof yup.ValidationError) {
      return res.status(400).json({ mensagem: error.errors });
    }
    console.error("Erro na recuperação de senha:", error);
    return res.status(500).json({ mensagem: "Erro ao recuperar senha!" });
  }
});

// --- 3. ROTA DE VERIFICAR A CHAVE (A QUE ESTAVA QUEBRADA) ---
router.post(
  "/validate-recover-password",
  async (req: Request, res: Response) => {
    try {
      const data = req.body;

      // Ajustei o schema para pedir a chave em vez da URL!
      const schema = yup.object().shape({
        email: yup
          .string()
          .trim()
          .email("Insira um e-mail válido!")
          .required("O campo e-mail é obrigatório!"),
        recoverPassword: yup
          .string()
          .trim()
          .required("A chave de recuperação é obrigatória!"),
      });

      await schema.validate(data, { abortEarly: false });

      const userRepository = AppDataSource.getRepository(User);

      // Ajustei o data.recoverpassword para data.recoverPassword (P maiúsculo)
      const user = await userRepository.findOne({
        where: { email: data.email, recoverPassword: data.recoverPassword },
      });

      if (!user) {
        return res.status(404).json({
          mensagem: "A chave de recuperar senha é inválida!",
        });
      }

      // Retorno de sucesso fora do if!
      return res.status(200).json({
        mensagem: "A chave de recuperar senha é válida!",
      });
    } catch (error: any) {
      if (error instanceof yup.ValidationError) {
        return res.status(400).json({ mensagem: error.errors });
      }

      console.error("Erro ao verificar chave:", error);
      return res.status(500).json({ mensagem: "Erro interno do servidor!" });
    }
  },
);

// --- 4. ROTA DE ATUALIZAR A SENHA ---
router.put("/update-password", async (req: Request, res: Response) => {
  try {
    const data = req.body;

    const schema = yup.object().shape({
      email: yup
        .string()
        .trim()
        .email("Insira um e-mail válido!")
        .required("O campo e-mail é obrigatório!"),
      recoverPassword: yup
        .string()
        .trim()
        .required("A chave de recuperação é obrigatória!"),
      password: yup
        .string()
        .trim()
        .required("O campo senha é obrigatório!")
        .min(6, "O campo senha deve conter no mínimo 6 caracteres!"),
    });

    await schema.validate(data, { abortEarly: false });

    const userRepository = AppDataSource.getRepository(User);

    const user = await userRepository.findOne({
      where: { email: data.email, recoverPassword: data.recoverPassword },
    });

    if (!user) {
      return res.status(404).json({
        mensagem: "A chave de recuperar senha é inválida!",
      });
    }

    data.recoverPassword = null;

    userRepository.merge(user, data);

    await userRepository.save(user);

    return res.status(200).json({
      mensagem: "Senha atualizada com sucesso!",
    });
  } catch (error: any) {
    if (error instanceof yup.ValidationError) {
      return res.status(400).json({ mensagem: error.errors });
    }

    console.error("Erro ao atualizar senha:", error);
    return res.status(500).json({ mensagem: "Erro interno do servidor!" });
  }
});

export default router;
