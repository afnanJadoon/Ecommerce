import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { RequestTimingInterceptor } from './common/interceptors/request-timing.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new RequestTimingInterceptor());
  const port = parseInt(process.env.PORT || '3000', 10); // Render gives us PORT
  await app.listen(port);
  console.log('API is running');
  console.log(`http://localhost:${port}`);
}

bootstrap();
