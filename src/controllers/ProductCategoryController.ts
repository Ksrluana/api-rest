import express from "express";
import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { ProductCategory } from "../entity/ProductCategory.js";
import { PaginationService } from "../services/PaginationService.js";
import * as yup from "yup";
import { Not } from "typeorm"; // <-- Importante para a validação do PUT!

const router = express.Router();

// --- 1. CADASTRAR ---
router.post("/categoriaproduto", async (req: Request, res: Response) => {
  try {
    const data = req.body;

    const schema = yup.object().shape({
      name: yup
        .string()
        .trim()
        .required("O campo nome é obrigatório!")
        .min(3, "O campo nome deve conter no mínimo 3 caracteres!"),
    });

    await schema.validate(req.body, { abortEarly: false });

    const productCategoryRepository =
      AppDataSource.getRepository(ProductCategory);

    // REGRA DE DUPLICIDADE: Procura se já existe uma categoria com este mesmo nome
    const existingCategory = await productCategoryRepository.findOne({
      where: { name: data.name },
    });

    if (existingCategory) {
      return res.status(400).json({
        mensagem: "Já existe uma categoria cadastrada com este nome!",
      });
    }

    const newProductCategory = productCategoryRepository.create(data);
    await productCategoryRepository.save(newProductCategory);

    res.status(201).json({
      mensagem: "Categoria do produto cadastrada com sucesso!",
      productCategory: newProductCategory,
    });
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return res.status(400).json({ mensagem: error.errors });
    }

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

    const schema = yup.object().shape({
      name: yup
        .string()
        .trim()
        .required("O campo nome é obrigatório!")
        .min(3, "O campo nome deve conter no mínimo 3 caracteres!"),
    });

    await schema.validate(req.body, { abortEarly: false });

    const productCategoryRepository =
      AppDataSource.getRepository(ProductCategory);
    const productCategory = await productCategoryRepository.findOneBy({ id });

    if (!productCategory) {
      return res
        .status(404)
        .json({ mensagem: "Categoria do produto não encontrada!" });
    }

    // REGRA DE DUPLICIDADE: Procura se OUTRA categoria já usa esse nome (ignorando o ID atual)
    const existingCategory = await productCategoryRepository.findOne({
      where: {
        name: data.name,
        id: Not(id),
      },
    });

    if (existingCategory) {
      return res.status(400).json({
        mensagem: "Já existe outra categoria cadastrada com este nome!",
      });
    }

    productCategoryRepository.merge(productCategory, data);
    const update = await productCategoryRepository.save(productCategory);

    res.status(200).json({
      mensagem: "Categoria do produto atualizada com sucesso!",
      productCategory: update,
    });
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return res.status(400).json({ mensagem: error.errors });
    }

    res.status(500).json({ mensagem: "Erro ao atualizar categoria!" });
  }
});

// --- 5. DELETAR ---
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
