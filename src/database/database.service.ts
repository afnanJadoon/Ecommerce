import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { Pool, PoolClient, QueryResult, QueryResultRow, types } from 'pg';

// pg returns NUMERIC and BIGINT as strings by default; convert them to numbers.
types.setTypeParser(1700, (value) => parseFloat(value)); // NUMERIC
types.setTypeParser(20, (value) => parseInt(value, 10)); // BIGINT

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private pool: Pool;

  constructor(private readonly config: ConfigService) {
    const connectionString = this.config.get<string>('DATABASE_URL');

    this.pool = new Pool(
      connectionString
        ? {
            connectionString,
            ssl: this.config.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : undefined,
          }
        : {
            host: this.config.get('DB_HOST', 'localhost'),
            port: parseInt(this.config.get('DB_PORT', '5432'), 10),
            user: this.config.get('DB_USER', 'postgres'),
            password: this.config.get('DB_PASSWORD', 'postgres'),
            database: this.config.get('DB_NAME', 'ecommerce'),
            ssl: this.config.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : undefined,
          },
    );
  }

  async onModuleInit(): Promise<void> {
    // Create tables if they don't exist yet, then seed sample products on an empty DB.
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await this.pool.query(schema);

    const { rows } = await this.pool.query('SELECT COUNT(*)::int AS count FROM products');
    if (rows[0].count === 0) {
      await this.pool.query(
        `INSERT INTO products (name, price) VALUES
           ('Wireless Headphones', 59.99),
           ('Smart Watch', 89.99)`,
      );
      this.logger.log('Seeded sample products');
    }
    this.logger.log('PostgreSQL connected');
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }

  query<T extends QueryResultRow = any>(text: string, params?: any[]): Promise<QueryResult<T>> {
    return this.pool.query<T>(text, params);
  }

  /** Runs `work` inside a transaction; rolls back if it throws. */
  async transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
