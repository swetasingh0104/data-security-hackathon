import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableCors({});
  app.useStaticAssets('uploads', { prefix: '/uploads' });
  app.useStaticAssets('masked_output', { prefix: '/masked_output' });
  const config = new DocumentBuilder()
    .setTitle('masking')
    .setDescription('API Documentation')
    .setVersion('5.1.1')
    .addBearerAuth()
    .addApiKey(
      {
        type: 'apiKey', // this should be apiKey
        name: 'X-API-KEY', // this is the name of the key you expect in header
        in: 'header',
      },
      'x-api-key', // this is the name to show and used in swagger
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      tagsSorter: 'alpha',
    },
  });
  await app.listen(process.env.PORT ?? 4002, () => {
    console.log(`Application is running on: ${process.env.PORT}`);
  });
}
bootstrap();
