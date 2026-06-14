import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  JoinColumn,
  ManyToOne,
} from "typeorm";
import { Situation } from "./Situations.js";
import bcrypt from "bcryptjs";
import { BeforeInsert, BeforeUpdate } from "typeorm";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ unique: true })
  email!: string;

  @Column({ unique: true })
  recoverPassword!: string;

  @Column()
  password!: string;

  @ManyToOne("Situation", (situation: Situation) => situation.users)
  @JoinColumn({ name: "situationId" })
  situation!: Situation;

  // Adicionamos o name: "createdAt" aqui
  @Column({
    name: "createdAt",
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP",
  })
  createAt!: Date;

  // E o name: "updatedAt" aqui
  @Column({
    name: "updatedAt",
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP",
    onUpdate: "CURRENT_TIMESTAMP",
  })
  updateAt!: Date;

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword(): Promise<void> {
    if (this.password) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  }
  // comparacao de dados
  async comparePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password);
  }
}
