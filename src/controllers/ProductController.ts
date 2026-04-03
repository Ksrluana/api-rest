import express from "express";
import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { Product } from "../entity/Product.js";
import { PaginationService } from "../services/PaginationService.js";

const router = express.Router();

// --- 1. LISTAR TODOS (Visualizar Lista) ---
router.get("/produto", async (req: Request, res: Response) => {
  try {
    const productRepository = AppDataSource.getRepository(Product);
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const result = await PaginationService.paginate(
      productRepository,
      page,
      limit,
      { id: "DESC" },
      ["category", "productSituation"], // Traz os dados das tabelas relacionadas
    );

    res.status(200).json(result);
  } catch (error) {
    console.error("Erro ao listar produtos:", error);
    res.status(500).json({ mensagem: "Erro ao buscar produtos!" });
  }
});

// --- 2. LISTAR POR ID (Visualizar um único produto) ---
router.get("/produto/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const productRepository = AppDataSource.getRepository(Product);

    const product = await productRepository.findOne({
      where: { id },
      relations: ["category", "productSituation"],
    });

    if (!product) {
      return res.status(404).json({ mensagem: "Produto não encontrado!" });
    }

    res.status(200).json(product);
  } catch (error) {
    console.error("Erro ao buscar produto por ID:", error);
    res.status(500).json({ mensagem: "Erro ao buscar o produto!" });
  }
});

// --- 3. CADASTRAR (Criar Novo) ---
router.post("/produto", async (req: Request, res: Response) => {
  try {
    const { name, description, price, categoryId, productSituationId } =
      req.body;
    const productRepository = AppDataSource.getRepository(Product);

    const newProduct = productRepository.create({
      name,
      description,
      price,
      // O 'as any' evita que o TypeScript reclame enquanto as relações são processadas
      category: { id: categoryId } as any,
      productSituation: { id: productSituationId } as any,
    });

    await productRepository.save(newProduct);
    res
      .status(201)
      .json({ mensagem: "Produto criado com sucesso!", product: newProduct });
  } catch (error) {
    console.error("Erro ao criar produto:", error);
    res.status(500).json({ mensagem: "Erro ao criar produto!" });
  }
});

// --- 4. ATUALIZAR (Editar Existente) ---
router.put("/produto/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const data = req.body;
    const productRepository = AppDataSource.getRepository(Product);

    const product = await productRepository.findOneBy({ id });
    if (!product) {
      return res.status(404).json({ mensagem: "Produto não encontrado!" });
    }

    // Se o usuário estiver mudando a categoria ou situação, ajustamos o objeto
    if (data.categoryId) data.category = { id: data.categoryId };
    if (data.productSituationId)
      data.productSituation = { id: data.productSituationId };

    productRepository.merge(product, data);
    await productRepository.save(product);

    res
      .status(200)
      .json({ mensagem: "Produto atualizado com sucesso!", product });
  } catch (error) {
    console.error("Erro ao editar produto:", error);
    res.status(500).json({ mensagem: "Erro ao editar produto!" });
  }
});

// --- 5. DELETAR (Remover) ---
router.delete("/produto/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const productRepository = AppDataSource.getRepository(Product);
    const product = await productRepository.findOneBy({ id });

    if (!product) {
      return res.status(404).json({ mensagem: "Produto não encontrado!" });
    }

    await productRepository.remove(product);
    res.status(200).json({ mensagem: "Produto excluído com sucesso!" });
  } catch (error) {
    console.error("Erro ao excluir produto:", error);
    res.status(500).json({ mensagem: "Erro ao excluir produto!" });
  }
});

export default router;
