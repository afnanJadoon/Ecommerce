import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { Roles } from './common/decorators/roles.decorator';
import { AuthGuard } from './common/guards/auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { ParsePositiveIntPipe } from './common/pipes/parse-positive-int.pipe';
import {
  AddToCartDto,
  CreateOrderDto,
  CreateProductDto,
  CreateReviewDto,
  UpdateProductDto,
} from './shop/dto/shop.dto';
import { ShopValidationPipe } from './shop/dto/shop-validation.pipe';
import { ShopService } from './shop/shop.service';

@Controller('api')
@UseGuards(AuthGuard, RolesGuard)
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  // ---------- PRODUCTS ----------
  @Get('products')
  @Roles('customer')
  getProducts() {
    return this.shopService.getProducts();
  }

  @Get('products/:id')
  @Roles('customer')
  getProduct(@Param('id', ParsePositiveIntPipe) id: number) {
    return this.shopService.getProduct(id);
  }

  @Post('products')
  @Roles('admin')
  addProduct(
    @Body(new ShopValidationPipe('create-product')) body: CreateProductDto,
  ) {
    return this.shopService.addProduct(body);
  }

  @Put('products/:id')
  @Roles('admin')
  updateProduct(
    @Param('id', ParsePositiveIntPipe) id: number,
    @Body(new ShopValidationPipe('update-product')) body: UpdateProductDto,
  ) {
    return this.shopService.updateProduct(id, body);
  }

  @Delete('products/:id')
  @Roles('admin')
  deleteProduct(@Param('id', ParsePositiveIntPipe) id: number) {
    return this.shopService.deleteProduct(id);
  }

  // ---------- CART ----------
  @Get('cart')
  @Roles('customer')
  getCart() {
    return this.shopService.getCart();
  }

  @Post('cart')
  @Roles('customer')
  addToCart(@Body(new ShopValidationPipe('add-to-cart')) body: AddToCartDto) {
    return this.shopService.addToCart(body);
  }

  @Delete('cart/:id')
  @Roles('customer')
  removeFromCart(@Param('id', ParsePositiveIntPipe) id: number) {
    return this.shopService.removeFromCart(id);
  }

  // ---------- ORDERS ----------
  @Get('orders')
  @Roles('customer')
  getOrders() {
    return this.shopService.getOrders();
  }

  @Post('orders')
  @Roles('customer')
  placeOrder(@Body(new ShopValidationPipe('create-order')) body: CreateOrderDto) {
    return this.shopService.placeOrder(body.customer);
  }

  // ---------- REVIEWS ----------
  @Get('reviews')
  @Roles('customer')
  getReviews() {
    return this.shopService.getReviews();
  }

  @Post('reviews')
  @Roles('customer')
  addReview(
    @Body(new ShopValidationPipe('create-review')) body: CreateReviewDto,
  ) {
    return this.shopService.addReview(body);
  }
}
