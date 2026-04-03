import express from "express";
import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { ProductCategory } from "../entity/ProductCategory.js";
import { PaginationService } from "../services/PaginationService.js";

const router = express.Router();

// --- 1. CADASTRAR ---
router.post("/categoriaproduto", async (req: Request, res: Response) => {
  try {
    const data = req.body;
    const productCategoryRepository =
      AppDataSource.getRepository(ProductCategory);
    const newProductCategory = productCategoryRepository.create(data);

    await productCategoryRepository.save(newProductCategory);

    res.status(201).json({
      mensagem: "Categoria do produto cadastrada com sucesso!",
      productCategory: newProductCategory,
    });
  } catch (error) {
    console.error("Erro ao cadastrar categoria:", error);
    res
      .status(500)
      .json({ mensagem: "Erro ao cadastrar categoria do produto!" });
  }
});

// --- 2. LISTAR (COM PAGINAÇÃO) ---
router.get("/categoriaproduto", async (req: Request, res: Response) => {
  try {
    const productCategoryRepository =
      AppDataSource.getRepository(ProductCategory);
    const page = Number(req.query.page) || 1;
    const limite = Number(req.query.limite) || 10;

    // O PaginationService já faz a busca, não precisa do .find() antes
    const result = await PaginationService.paginate(
      productCategoryRepository,
      page,
      limite,
      { id: "DESC" },
    );

    res.status(200).json(result);
  } catch (error) {
    res
      .status(500)
      .json({ mensagem: "Erro ao listar categorias de produtos!" });
  }
});

// --- 3. LISTAR POR ID ---
router.get("/categoriaproduto/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const productCategoryRepository =
      AppDataSource.getRepository(ProductCategory);
    const productCategory = await productCategoryRepository.findOneBy({ id });

    if (!productCategory) {
      return res
        .status(404)
        .json({ mensagem: "Categoria do produto não encontrada!" });
    }

    res.status(200).json(productCategory);
  } catch (error) {
    res.status(500).json({ mensagem: "Problema no servidor!" });
  }
});

// --- 4. ATUALIZAR ---
router.put("/categoriaproduto/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const data = req.body;
    const productCategoryRepository =
      AppDataSource.getRepository(ProductCategory);
    const productCategory = await productCategoryRepository.findOneBy({ id });

    if (!productCategory) {
      return res
        .status(404)
        .json({ mensagem: "Categoria do produto não encontrada!" });
    }

    productCategoryRepository.merge(productCategory, data);
    const update = await productCategoryRepository.save(productCategory);

    res.status(200).json({
      mensagem: "Categoria do produto atualizada com sucesso!",
      productCategory: update,
    });
  } catch (error) {
    res.status(500).json({ mensagem: "Erro ao atualizar categoria!" });
  }
});

// --- 5. DELETAR (CORRIGIDO) ---
router.delete("/categoriaproduto/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const productCategoryRepository =
      AppDataSource.getRepository(ProductCategory);
    const productCategory = await productCategoryRepository.findOneBy({ id });

    if (!productCategory) {
      return res
        .status(404)
        .json({ mensagem: "Categoria do produto não encontrada!" });
    }

    // AQUI ESTAVA O ERRO: Mudamos de merge() para remove()
    await productCategoryRepository.remove(productCategory);

    res.status(200).json({
      mensagem: "Categoria do produto removida com sucesso!",
    });
  } catch (error) {
    console.error("Erro ao deletar:", error);
    res.status(500).json({
      mensagem:
        "Erro ao remover categoria (verifique se existem produtos nela)!",
    });
  }
});

export default router;
