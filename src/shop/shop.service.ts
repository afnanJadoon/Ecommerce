import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CartItem, Order, Product, Review } from './shop.types';

const ORDER_SELECT = `
  SELECT o.id, o.customer, o.total, o.created_at AS "createdAt",
         COALESCE(
           json_agg(
             json_build_object(
               'id', oi.id,
               'productId', oi.product_id,
               'name', oi.name,
               'price', oi.price,
               'quantity', oi.quantity
             ) ORDER BY oi.id
           ) FILTER (WHERE oi.id IS NOT NULL),
           '[]'
         ) AS items
  FROM orders o
  LEFT JOIN order_items oi ON oi.order_id = o.id`;

@Injectable()
export class ShopService {
  constructor(private readonly db: DatabaseService) {}

  // ---------- PRODUCTS ----------
  async getProducts(): Promise<Product[]> {
    const { rows } = await this.db.query<Product>(
      'SELECT id, name, price FROM products ORDER BY id',
    );
    return rows;
  }

  async getProduct(id: number): Promise<Product> {
    const { rows } = await this.db.query<Product>(
      'SELECT id, name, price FROM products WHERE id = $1',
      [id],
    );
    if (!rows[0]) throw new NotFoundException('Product not found');
    return rows[0];
  }

  async addProduct(body: { name: string; price: number }): Promise<Product> {
    const { rows } = await this.db.query<Product>(
      'INSERT INTO products (name, price) VALUES ($1, $2) RETURNING id, name, price',
      [body.name, body.price],
    );
    return rows[0];
  }

  async updateProduct(
    id: number,
    body: { name?: string; price?: number },
  ): Promise<Product> {
    const { rows } = await this.db.query<Product>(
      `UPDATE products
          SET name  = COALESCE($2, name),
              price = COALESCE($3, price)
        WHERE id = $1
        RETURNING id, name, price`,
      [id, body.name ?? null, body.price ?? null],
    );
    if (!rows[0]) throw new NotFoundException('Product not found');
    return rows[0];
  }

  async deleteProduct(id: number) {
    const result = await this.db.query('DELETE FROM products WHERE id = $1', [id]);
    if (result.rowCount === 0) throw new NotFoundException('Product not found');
    return { message: 'Product deleted' };
  }

  // ---------- CART ----------
  async getCart(): Promise<CartItem[]> {
    const { rows } = await this.db.query<CartItem>(
      `SELECT id, product_id AS "productId", name, price, quantity
         FROM cart_items ORDER BY id`,
    );
    return rows;
  }

  async addToCart(body: { productId: number; quantity: number }): Promise<CartItem> {
    const product = await this.getProduct(body.productId);
    const { rows } = await this.db.query<CartItem>(
      `INSERT INTO cart_items (product_id, name, price, quantity)
       VALUES ($1, $2, $3, $4)
       RETURNING id, product_id AS "productId", name, price, quantity`,
      [product.id, product.name, product.price, body.quantity],
    );
    return rows[0];
  }

  async removeFromCart(id: number) {
    const result = await this.db.query('DELETE FROM cart_items WHERE id = $1', [id]);
    if (result.rowCount === 0) throw new NotFoundException('Cart item not found');
    return { message: 'Item removed from cart' };
  }

  // ---------- ORDERS ----------
  async getOrders(): Promise<Order[]> {
    const { rows } = await this.db.query<Order>(
      `${ORDER_SELECT} GROUP BY o.id ORDER BY o.id`,
    );
    return rows;
  }

  async placeOrder(customer?: string): Promise<Order> {
    const orderId = await this.db.transaction(async (client) => {
      const cart = await client.query<CartItem>(
        `SELECT product_id AS "productId", name, price, quantity
           FROM cart_items ORDER BY id FOR UPDATE`,
      );

      if (cart.rows.length === 0) {
        throw new BadRequestException('Cart is empty');
      }

      const total = Number(
        cart.rows
          .reduce((sum, item) => sum + item.price * item.quantity, 0)
          .toFixed(2),
      );

      const order = await client.query<{ id: number }>(
        'INSERT INTO orders (customer, total) VALUES ($1, $2) RETURNING id',
        [customer || 'Guest', total],
      );
      const id = order.rows[0].id;

      await client.query(
        `INSERT INTO order_items (order_id, product_id, name, price, quantity)
         SELECT $1, product_id, name, price, quantity FROM cart_items`,
        [id],
      );
      await client.query('DELETE FROM cart_items');

      return id;
    });

    const { rows } = await this.db.query<Order>(
      `${ORDER_SELECT} WHERE o.id = $1 GROUP BY o.id`,
      [orderId],
    );
    return rows[0];
  }

  // ---------- REVIEWS ----------
  async getReviews(): Promise<Review[]> {
    const { rows } = await this.db.query<Review>(
      `SELECT id, product_id AS "productId", comment, rating, created_at AS "createdAt"
         FROM reviews ORDER BY id`,
    );
    return rows;
  }

  async addReview(body: {
    productId: number;
    comment: string;
    rating: number;
  }): Promise<Review> {
    await this.getProduct(body.productId);
    const { rows } = await this.db.query<Review>(
      `INSERT INTO reviews (product_id, comment, rating)
       VALUES ($1, $2, $3)
       RETURNING id, product_id AS "productId", comment, rating, created_at AS "createdAt"`,
      [body.productId, body.comment, body.rating],
    );
    return rows[0];
  }
}
