import { type MigrationInterface, type QueryRunner } from "typeorm";
import { TableColumn } from "typeorm";

export class AddRecoverPasswordToUsers1780948464102 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      "users",
      new TableColumn({
        name: "recoverPassword",
        type: "varchar",
        isUnique: true,
        isNullable: true,
      }),
    );

    await queryRunner.query(
      `ALTER TABLE users modify column recoverPassword varchar(255) AFTER password`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn("users", "recoverPassword");
  }
}
