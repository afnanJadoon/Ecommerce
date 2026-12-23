import { BadRequestException, PipeTransform } from '@nestjs/common';

type ValidationType =
  | 'create-product'
  | 'update-product'
  | 'add-to-cart'
  | 'create-order'
  | 'create-review';

type Body = Record<string, unknown>;

export class ShopValidationPipe implements PipeTransform<unknown, Body> {
  constructor(private readonly validationType: ValidationType) {}

  transform(value: unknown): Body {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new BadRequestException('Request body must be a JSON object');
    }

    const body = value as Body;

    switch (this.validationType) {
      case 'create-product':
        return this.validateProduct(body, true);
      case 'update-product':
        return this.validateProduct(body, false);
      case 'add-to-cart':
        return this.validateCartItem(body);
      case 'create-order':
        return this.validateOrder(body);
      case 'create-review':
        return this.validateReview(body);
    }
  }

  private validateProduct(body: Body, requireAll: boolean): Body {
    const result: Body = {};

    if (requireAll || body.name !== undefined) {
      if (typeof body.name !== 'string' || body.name.trim().length === 0) {
        throw new BadRequestException('A valid product name is required');
      }
      result.name = body.name.trim();
    }

    if (requireAll || body.price !== undefined) {
      const price = Number(body.price);
      if (
        body.price === undefined ||
        body.price === null ||
        body.price === '' ||
        !Number.isFinite(price) ||
        price <= 0
      ) {
        throw new BadRequestException('A valid positive product price is required');
      }
      result.price = price;
    }

    if (Object.keys(result).length === 0) {
      throw new BadRequestException('At least one product field is required');
    }

    return result;
  }

  private validateCartItem(body: Body): Body {
    const productId = Number(body.productId);
    const quantity = body.quantity === undefined ? 1 : Number(body.quantity);

    if (!Number.isInteger(productId) || productId < 1) {
      throw new BadRequestException('A valid productId is required');
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new BadRequestException('Quantity must be a positive integer');
    }

    return { productId, quantity };
  }

  private validateOrder(body: Body): Body {
    if (body.customer === undefined) {
      return {};
    }

    if (typeof body.customer !== 'string' || body.customer.trim().length === 0) {
      throw new BadRequestException('Customer must be a non-empty string');
    }

    return { customer: body.customer.trim() };
  }

  private validateReview(body: Body): Body {
    const productId = Number(body.productId);
    const rating = body.rating === undefined ? 5 : Number(body.rating);
    const comment = typeof body.comment === 'string' ? body.comment.trim() : '';

    if (!Number.isInteger(productId) || productId < 1) {
      throw new BadRequestException('A valid productId is required');
    }

    if (!comment) {
      throw new BadRequestException('A review comment is required');
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new BadRequestException('Rating must be an integer from 1 to 5');
    }

    return { productId, comment, rating };
  }
}
