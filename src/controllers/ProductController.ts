import express from "express";
import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { Product } from "../entity/Product.js";
import { PaginationService } from "../services/PaginationService.js";
import * as yup from "yup";
import { Not } from "typeorm";
import slugify from "slugify";

const router = express.Router();

// --- 1. LISTAR TODOS ---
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
      ["category", "productSituation"],
    );

    res.status(200).json(result);
  } catch (error) {
    console.error("Erro ao listar produtos:", error);
    res.status(500).json({ mensagem: "Erro ao buscar produtos!" });
  }
});

// --- 2. LISTAR POR ID ---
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

// --- 3. CADASTRAR ---
router.post("/produto", async (req: Request, res: Response) => {
  try {
    // ✅ data definido corretamente
    const data = req.body;

    const schema = yup.object().shape({
      name: yup
        .string()
        .trim()
        .required("O campo nome é obrigatório!")
        .min(3, "O campo nome deve conter no mínimo 3 caracteres!"),

      description: yup
        .string()
        .trim()
        .required("O campo descrição é obrigatório!"),

      price: yup
        .number()
        .typeError("O preço deve ser um número válido!")
        .positive("O preço deve ser maior que zero!")
        .required("O campo preço é obrigatório!"),

      categoryId: yup
        .number()
        .typeError("A categoria informada é inválida!")
        .integer("O ID da categoria deve ser um número inteiro!")
        .required("O campo categoryId é obrigatório!"),

      productSituationId: yup
        .number()
        .typeError("A situação informada é inválida!")
        .integer("O ID da situação deve ser um número inteiro!")
        .required("O campo productSituationId é obrigatório!"),
    });

    await schema.validate(data, { abortEarly: false });

    // ✅ Slug gerado automaticamente a partir do nome — usuário não precisa enviar
    const slug = slugify(data.name, { lower: true, strict: true });

    const productRepository = AppDataSource.getRepository(Product);

    // ✅ Validação de duplicidade pelo slug
    const existingProduct = await productRepository.findOne({
      where: { slug },
    });

    if (existingProduct) {
      return res
        .status(400)
        .json({ mensagem: "Já existe um produto cadastrado com este nome!" });
    }

    // ✅ slug incluído no create
    const newProduct = productRepository.create({
      name: data.name,
      slug,
      description: data.description,
      price: data.price,
      category: { id: data.categoryId } as any,
      productSituation: { id: data.productSituationId } as any,
    });

    await productRepository.save(newProduct);
    res
      .status(201)
      .json({ mensagem: "Produto criado com sucesso!", product: newProduct });
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return res.status(400).json({ mensagem: error.errors });
    }

    console.error("Erro ao criar produto:", error);
    res.status(500).json({ mensagem: "Erro ao criar produto!" });
  }
});

// --- 4. ATUALIZAR ---
router.put("/produto/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const data = req.body;

    const schema = yup.object().shape({
      name: yup
        .string()
        .trim()
        .required("O campo nome é obrigatório!")
        .min(3, "O campo nome deve conter no mínimo 3 caracteres!"),

      description: yup
        .string()
        .trim()
        .required("O campo descrição é obrigatório!"),

      price: yup
        .number()
        .typeError("O preço deve ser um número válido!")
        .positive("O preço deve ser maior que zero!")
        .required("O campo preço é obrigatório!"),

      categoryId: yup
        .number()
        .typeError("A categoria informada é inválida!")
        .integer("O ID da categoria deve ser um número inteiro!")
        .required("O campo categoryId é obrigatório!"),

      productSituationId: yup
        .number()
        .typeError("A situação informada é inválida!")
        .integer("O ID da situação deve ser um número inteiro!")
        .required("O campo productSituationId é obrigatório!"),
    });

    await schema.validate(data, { abortEarly: false });

    const productRepository = AppDataSource.getRepository(Product);

    const product = await productRepository.findOneBy({ id });
    if (!product) {
      return res.status(404).json({ mensagem: "Produto não encontrado!" });
    }

    // ✅ Slug regenerado a partir do novo nome
    const slug = slugify(data.name, { lower: true, strict: true });

    // ✅ Validação de duplicidade: garante que o slug não colide com outro produto
    const existingProduct = await productRepository.findOne({
      where: {
        slug,
        id: Not(id),
      },
    });

    if (existingProduct) {
      return res.status(400).json({
        mensagem: "Já existe outro produto cadastrado com este nome!",
      });
    }

    // ✅ slug atualizado junto com os outros dados
    if (data.categoryId) data.category = { id: data.categoryId };
    if (data.productSituationId)
      data.productSituation = { id: data.productSituationId };

    productRepository.merge(product, { ...data, slug });
    await productRepository.save(product);

    res
      .status(200)
      .json({ mensagem: "Produto atualizado com sucesso!", product });
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return res.status(400).json({ mensagem: error.errors });
    }

    console.error("Erro ao editar produto:", error);
    res.status(500).json({ mensagem: "Erro ao editar produto!" });
  }
});

// --- 5. DELETAR ---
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
