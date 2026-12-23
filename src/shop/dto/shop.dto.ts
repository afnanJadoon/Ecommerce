export class CreateProductDto {
  name!: string;
  price!: number;
}

export class UpdateProductDto {
  name?: string;
  price?: number;
}

export class AddToCartDto {
  productId!: number;
  quantity!: number;
}

export class CreateOrderDto {
  customer?: string;
}

export class CreateReviewDto {
  productId!: number;
  comment!: string;
  rating!: number;
}
