import express from "express";
import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { Situation } from "../entity/Situations.js";

const router = express.Router();

// --- CADASTRAR SITUAÇÃO ---
router.post("/situacao", async (req: Request, res: Response) => {
  try {
    const { nameSituation } = req.body;
    const situationRepository = AppDataSource.getRepository(Situation);
    const newSituation = situationRepository.create({ nameSituation });
    await situationRepository.save(newSituation);
    res.status(201).json({
      mensagem: "Situação cadastrada com sucesso!",
      situacao: newSituation,
    });
  } catch (error) {
    res.status(500).json({ mensagem: "Erro ao cadastrar situação!" });
  }
});

// --- LISTAR SITUAÇÕES ---
router.get("/situacoes", async (req: Request, res: Response) => {
  try {
    const situationRepository = AppDataSource.getRepository(Situation);
    const situations = await situationRepository.find();
    res.status(200).json(situations);
  } catch (error) {
    res.status(500).json({ mensagem: "Erro ao listar situações!" });
  }
});

// --- ATUALIZAR SITUAÇÃO ---
router.put("/situacao/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const data = req.body;
    const situationRepository = AppDataSource.getRepository(Situation);
    const situation = await situationRepository.findOneBy({ id });
    if (!situation)
      return res.status(404).json({ mensagem: "Situação não encontrada!" });
    situationRepository.merge(situation, data);
    const update = await situationRepository.save(situation);
    res
      .status(200)
      .json({ mensagem: "Situação atualizada com sucesso!", situacao: update });
  } catch (error) {
    res.status(500).json({ mensagem: "Erro ao atualizar situação!" });
  }
});

// --- DELETAR SITUAÇÃO ---
router.delete("/situacao/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const situationRepository = AppDataSource.getRepository(Situation);
    const situation = await situationRepository.findOneBy({ id });

    if (!situation) {
      return res.status(404).json({ mensagem: "Situação não encontrada!" });
    }

    await situationRepository.remove(situation);
    res.status(200).json({ mensagem: "Situação removida com sucesso!" });
  } catch (error) {
    res.status(500).json({ mensagem: "Erro ao remover situação!" });
  }
});

export default router;
