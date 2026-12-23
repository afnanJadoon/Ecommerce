import {
  MiddlewareConsumer,
  Module,
  NestModule,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware';
import { AuthGuard } from './common/guards/auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { ParsePositiveIntPipe } from './common/pipes/parse-positive-int.pipe';
import { ShopController } from './shop.controller';
import { StudentController } from './student.controller';
import { ShopService } from './shop/shop.service';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), DatabaseModule],
  controllers: [ShopController, StudentController],
  providers: [ShopService, AuthGuard, RolesGuard, ParsePositiveIntPipe],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestLoggerMiddleware).forRoutes(ShopController);
  }
}
