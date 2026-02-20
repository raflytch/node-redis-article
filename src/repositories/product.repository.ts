import { Pool } from "pg";
import { IProductRepository } from "./product.repository.interface";
import { Product, ProductQueryParams } from "../models/product.model";

const ALLOWED_SORT_COLUMNS: Record<string, string> = {
  name: "name",
  price: "price",
  created_at: "created_at",
  stock: "stock",
};

export class ProductRepository implements IProductRepository {
  constructor(private readonly pool: Pool) {}

  async findAll(params: ProductQueryParams): Promise<[Product[], number]> {
    const {
      page = 1,
      limit = 10,
      category,
      is_active,
      search,
      sort_by = "created_at",
      sort_order = "DESC",
    } = params;

    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (category !== undefined) {
      conditions.push(`category = $${paramIndex++}`);
      values.push(category);
    }

    if (is_active !== undefined) {
      conditions.push(`is_active = $${paramIndex++}`);
      values.push(is_active);
    }

    if (search) {
      conditions.push(
        `(name ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`,
      );
      values.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const sortColumn = ALLOWED_SORT_COLUMNS[sort_by] || "created_at";
    const sortDirection = sort_order === "ASC" ? "ASC" : "DESC";
    const offset = (page - 1) * limit;

    const countQuery = `SELECT COUNT(*) as total FROM products ${whereClause}`;
    const countResult = await this.pool.query(countQuery, values);
    const total = parseInt(countResult.rows[0].total, 10);

    const dataQuery = `
      SELECT id, name, description, price, stock, category, is_active, created_at, updated_at
      FROM products
      ${whereClause}
      ORDER BY ${sortColumn} ${sortDirection}
      LIMIT $${paramIndex++} OFFSET $${paramIndex}
    `;
    const dataValues = [...values, limit, offset];
    const dataResult = await this.pool.query(dataQuery, dataValues);

    return [this.mapRows(dataResult.rows), total];
  }

  async findById(id: string): Promise<Product | null> {
    const query = `
      SELECT id, name, description, price, stock, category, is_active, created_at, updated_at
      FROM products
      WHERE id = $1
    `;
    const result = await this.pool.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapRow(result.rows[0]);
  }

  private mapRow(row: Record<string, unknown>): Product {
    return {
      id: row.id as string,
      name: row.name as string,
      description: row.description as string | null,
      price: parseFloat(row.price as string),
      stock: row.stock as number,
      category: row.category as string | null,
      is_active: row.is_active as boolean,
      created_at: row.created_at as Date,
      updated_at: row.updated_at as Date,
    };
  }

  private mapRows(rows: Record<string, unknown>[]): Product[] {
    return rows.map((row) => this.mapRow(row));
  }
}
