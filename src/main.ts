import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ApiExceptionFilter } from './api-exception.filter';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // グローバルエラーフィルター適用
  app.useGlobalFilters(new ApiExceptionFilter());

  app.useGlobalPipes(new ValidationPipe({ transform: true }));

  const port = process.env.PORT || 8090;

  await app.listen(port, '0.0.0.0');
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
