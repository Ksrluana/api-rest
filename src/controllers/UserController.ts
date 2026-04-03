import express from "express";
import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { User } from "../entity/Users.js";
import { PaginationService } from "../services/PaginationService.js";

const router = express.Router();

// --- 1. CADASTRAR ---
router.post("/usuario", async (req: Request, res: Response) => {
  try {
    const { name, email, situationId } = req.body;
    const userRepository = AppDataSource.getRepository(User);

    const newUser = userRepository.create({
      name,
      email,
      situation: { id: situationId } as any,
    });

    await userRepository.save(newUser);

    res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso!",
      user: newUser,
    });
  } catch (error) {
    console.error("Erro ao cadastrar:", error);
    res.status(500).json({ mensagem: "Erro ao cadastrar usuário!" });
  }
});

// --- 2. LISTAR TODOS ---
router.get("/usuario", async (req: Request, res: Response) => {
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
    const userRepository = AppDataSource.getRepository(User);

    if (!data || Object.keys(data).length === 0) {
      return res.status(400).json({ mensagem: "Corpo da requisição vazio!" });
    }

    const user = await userRepository.findOneBy({ id });

    if (!user) {
      return res.status(404).json({ mensagem: "Usuário não encontrado!" });
    }

    // Ajuste da situação se ela for enviada no JSON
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
