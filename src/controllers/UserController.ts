import express from "express";
import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { User } from "../entity/Users.js";
import { PaginationService } from "../services/PaginationService.js";
import * as yup from "yup";
import { Not } from "typeorm";
import bcrypt from "bcryptjs";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

// --- 1. CADASTRAR ---
router.post("/usuario", verifyToken, async (req: Request, res: Response) => {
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

// --- 2. LISTAR TODOS ---
router.get("/usuario", verifyToken, async (req: Request, res: Response) => {
  try {
    const userRepository = AppDataSource.getRepository(User);
    const page = Number(req.query.page) || 1;
    const limite = Number(req.query.limite) || 10;

    const result = await PaginationService.paginate(
      userRepository,
      page,
      limite,
      { id: "DESC" },
      ["situation"],
    );

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ mensagem: "Erro ao listar usuários!" });
  }
});

// --- 3. LISTAR POR ID ---
router.get("/usuario/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({
      where: { id },
      relations: ["situation"],
    });

    if (!user) {
      return res.status(404).json({ mensagem: "Usuário não encontrado!" });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ mensagem: "Erro ao buscar usuário!" });
  }
});

// --- 4. ATUALIZAR ---
router.put("/usuario/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const data = req.body;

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

      situationId: yup
        .number()
        .typeError("A situação informada é inválida!")
        .integer()
        .required("O campo situationId é obrigatório!"),
    });

    await schema.validate(req.body, { abortEarly: false });

    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOneBy({ id });

    if (!user) {
      return res.status(404).json({ mensagem: "Usuário não encontrado!" });
    }

    const existingUser = await userRepository.findOne({
      where: {
        email: data.email,
        id: Not(id),
      },
    });

    if (existingUser) {
      return res.status(400).json({
        mensagem: "Já existe outro usuário cadastrado com este e-mail!",
      });
    }

    if (data.situationId) {
      data.situation = { id: data.situationId };
      delete data.situationId;
    }

    userRepository.merge(user, data);
    const update = await userRepository.save(user);

    res.status(200).json({
      mensagem: "Usuário atualizado com sucesso!",
      user: update,
    });
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return res.status(400).json({ mensagem: error.errors });
    }

    console.error("Erro na atualização:", error);
    res.status(500).json({ mensagem: "Erro ao atualizar usuário!" });
  }
});

// --- 5. DELETAR ---
router.delete("/usuario/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOneBy({ id });

    if (!user) {
      return res.status(404).json({ mensagem: "Usuário não encontrado!" });
    }

    await userRepository.remove(user);
    res.status(200).json({ mensagem: "Usuário removido com sucesso!" });
  } catch (error) {
    res.status(500).json({ mensagem: "Erro ao remover usuário!" });
  }
});

export default router;
