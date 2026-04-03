import express from "express";
import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { ProductSituation } from "../entity/ProductSituation.js";
import { PaginationService } from "../services/PaginationService.js";

const router = express.Router();

// --- CADASTRAR ---
router.post("/situacaoproduto", async (req: Request, res: Response) => {
  try {
    const data = req.body;
    const productSituationRepository =
      AppDataSource.getRepository(ProductSituation);
    const newProductSituation = productSituationRepository.create(data);

    await productSituationRepository.save(newProductSituation);

    res.status(201).json({
      mensagem: "Situação do produto cadastrada com sucesso!",
      productSituation: newProductSituation,
    });
  } catch (error) {
    res
      .status(500)
      .json({ mensagem: "Erro ao cadastrar situação do produto!" });
  }
});

// --- LISTAR (COM PAGINAÇÃO) ---
router.get("/situacaoproduto", async (req: Request, res: Response) => {
  try {
    const productSituationRepository =
      AppDataSource.getRepository(ProductSituation);

    const page = Number(req.query.page) || 1;
    const limite = Number(req.query.limite) || 10;

    // O serviço de paginação já faz a busca completa
    const result = await PaginationService.paginate(
      productSituationRepository,
      page,
      limite,
      { id: "DESC" },
    );

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ mensagem: "Erro ao listar situações de produtos!" });
  }
});

// --- LISTAR POR ID ---
router.get("/situacaoproduto/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const productSituationRepository =
      AppDataSource.getRepository(ProductSituation);
    const productSituation = await productSituationRepository.findOneBy({ id });

    if (!productSituation) {
      return res
        .status(404)
        .json({ mensagem: "Situação do produto não encontrada!" });
    }

    res.status(200).json(productSituation);
  } catch (error) {
    res.status(500).json({ mensagem: "Problema no servidor!" });
  }
});

// --- ATUALIZAR ---
router.put("/situacaoproduto/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const data = req.body;
    const productSituationRepository =
      AppDataSource.getRepository(ProductSituation);
    const productSituation = await productSituationRepository.findOneBy({ id });

    if (!productSituation) {
      return res
        .status(404)
        .json({ mensagem: "Situação do produto não encontrada!" });
    }

    productSituationRepository.merge(productSituation, data);
    const update = await productSituationRepository.save(productSituation);

    res.status(200).json({
      mensagem: "Situação do produto atualizada com sucesso!",
      productSituation: update,
    });
  } catch (error) {
    res.status(500).json({ mensagem: "Erro ao atualizar no servidor!" });
  }
});

// --- DELETAR ---
router.delete("/situacaoproduto/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const productSituationRepository =
      AppDataSource.getRepository(ProductSituation);
    const productSituation = await productSituationRepository.findOneBy({ id });

    if (!productSituation) {
      return res
        .status(404)
        .json({ mensagem: "Situação do produto não encontrada!" });
    }

    await productSituationRepository.remove(productSituation);

    res
      .status(200)
      .json({ mensagem: "Situação do produto removida com sucesso!" });
  } catch (error) {
    res
      .status(500)
      .json({
        mensagem: "Erro ao remover (pode estar sendo usada em um produto)!",
      });
  }
});

export default router;
