export class PaginationService {
  /**
   * Serviço de Paginação Genérico
   * @param repository Repositório do TypeORM
   * @param page Página atual
   * @param limit Limite por página
   * @param order Ordenação (ex: { id: "DESC" })
   * @param relations Tabelas relacionadas (ex: ["situation"])
   */
  static async paginate(
    repository: any,
    page: number,
    limit: number,
    order: any,
    relations: string[] = [],
  ) {
    const skip = (page - 1) * limit;

    const [items, total] = await repository.findAndCount({
      take: limit,
      skip: skip,
      order: order,
      relations: relations, // Agora ele aceita as relações!
    });

    return {
      data: items,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }
}
