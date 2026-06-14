import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import type { User } from "./Users.js";

@Entity("situations")
export class Situation {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  nameSituation!: string;

  // @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  // createAt!: Date;

  //  @Column({
  //    type: "timestamp",
  //    default: () => "CURRENT_TIMESTAMP",
  //    onUpdate: "CURRENT_TIMESTAMP",
  //  })
  //  updateAt!: Date;

  @OneToMany("User", (user: User) => user.situation)
  users!: User[];
}
