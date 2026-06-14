import express from "express";
import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { ProductSituation } from "../entity/ProductSituation.js";
import { PaginationService } from "../services/PaginationService.js";
import * as yup from "yup";
import { Not } from "typeorm"; // <-- Importado para a validação de duplicidade no PUT

const router = express.Router();

// --- 1. CADASTRAR ---
router.post("/situacaoproduto", async (req: Request, res: Response) => {
  try {
    const data = req.body;

    // SCHEMA DO YUP: Valida o campo e limpa espaços invisíveis
    const schema = yup.object().shape({
      name: yup
        .string()
        .trim()
        .required("O campo nome é obrigatório!")
        .min(3, "O campo nome deve conter no mínimo 3 caracteres!"),
    });

    await schema.validate(req.body, { abortEarly: false });

    const productSituationRepository =
      AppDataSource.getRepository(ProductSituation);

    // REGRA DE DUPLICIDADE: Evita situações repetidas (Ex: cadastrar "Ativo" duas vezes)
    const existingSituation = await productSituationRepository.findOne({
      where: { name: data.name },
    });

    if (existingSituation) {
      return res
        .status(400)
        .json({ mensagem: "Já existe uma situação cadastrada com este nome!" });
    }

    const newProductSituation = productSituationRepository.create(data);
    await productSituationRepository.save(newProductSituation);

    res.status(201).json({
      mensagem: "Situação do produto cadastrada com sucesso!",
      productSituation: newProductSituation,
    });
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return res.status(400).json({ mensagem: error.errors });
    }

    console.error("Erro ao cadastrar situação:", error);
    res
      .status(500)
      .json({ mensagem: "Erro ao cadastrar situação do produto!" });
  }
});

// --- 2. LISTAR (COM PAGINAÇÃO) ---
router.get("/situacaoproduto", async (req: Request, res: Response) => {
  try {
    const productSituationRepository =
      AppDataSource.getRepository(ProductSituation);

    const page = Number(req.query.page) || 1;
    const limite = Number(req.query.limite) || 10;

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

// --- 3. LISTAR POR ID ---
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

// --- 4. ATUALIZAR ---
router.put("/situacaoproduto/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const data = req.body;

    const schema = yup.object().shape({
      name: yup
        .string()
        .trim()
        .required("O campo nome é obrigatório!")
        .min(3, "O campo nome deve conter no mínimo 3 caracteres!"),
    });

    await schema.validate(req.body, { abortEarly: false });

    const productSituationRepository =
      AppDataSource.getRepository(ProductSituation);
    const productSituation = await productSituationRepository.findOneBy({ id });

    if (!productSituation) {
      return res
        .status(404)
        .json({ mensagem: "Situação do produto não encontrada!" });
    }

    // REGRA DE DUPLICIDADE NO PUT: Garante que o novo nome não colida com outra situação do banco
    const existingSituation = await productSituationRepository.findOne({
      where: {
        name: data.name,
        id: Not(id),
      },
    });

    if (existingSituation) {
      return res
        .status(400)
        .json({
          mensagem: "Já existe outra situação cadastrada com este nome!",
        });
    }

    productSituationRepository.merge(productSituation, data);
    const update = await productSituationRepository.save(productSituation);

    res.status(200).json({
      mensagem: "Situação do produto atualizada com sucesso!",
      productSituation: update,
    });
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return res.status(400).json({ mensagem: error.errors });
    }

    res.status(500).json({ mensagem: "Erro ao atualizar no servidor!" });
  }
});

// --- 5. DELETAR ---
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
    res.status(500).json({
      mensagem: "Erro ao remover (pode estar sendo usada em um produto)!",
    });
  }
});

export default router;
