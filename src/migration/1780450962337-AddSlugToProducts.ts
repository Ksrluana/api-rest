import {
  type MigrationInterface,
  type QueryRunner,
  TableColumn,
} from "typeorm";

export class AddSlugToProducts1780450962337 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      "products",
      new TableColumn({
        name: "slug",
        type: "varchar",
        isUnique: true,
        isNullable: false,
      }),
    );

    await queryRunner.query(
      "ALTER TABLE products modify column slug varchar(255) AFTER name",
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn("products", "slug");
  }
}
