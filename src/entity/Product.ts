import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { ProductCategory } from "./ProductCategory.js";
import { ProductSituation } from "./ProductSituation.js";

@Entity("products")
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ unique: true })
  slug!: string;

  @Column({ type: "text", nullable: true })
  description!: string;

  // Decimal é ótimo para precisão financeira
  @Column({ type: "decimal", precision: 10, scale: 2 })
  price!: number;

  @CreateDateColumn()
  createAt!: Date;

  @UpdateDateColumn()
  updateAt!: Date;

  // Relação com Categoria
  // O segundo argumento diz que uma categoria pode ter muitos produtos
  @ManyToOne(() => ProductCategory, (category) => category.products)
  category!: ProductCategory;

  // Relação com Situação do Produto
  // O segundo argumento faz o link com o OneToMany da ProductSituation
  @ManyToOne(() => ProductSituation, (situation) => situation.products)
  productSituation!: ProductSituation;
}
