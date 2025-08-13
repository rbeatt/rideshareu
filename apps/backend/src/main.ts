import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as bodyParser from 'body-parser';
import { WebSocketAdapter } from './adapter/websocket-adapter';
import { AppModule } from './app.module';

const cookieParser = require('cookie-parser');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.useWebSocketAdapter(new WebSocketAdapter(app));

  app.useGlobalPipes(
    new ValidationPipe({
      forbidNonWhitelisted: true,
      whitelist: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin: configService.get<string>('FRONTEND_URL'),
    credentials: true,
  });

  app.use(cookieParser());
  const apiPrefix = process.env.NODE_ENV === 'production' ? '/api' : '';

  app.use(
    bodyParser.json({
      verify: (req: any, _res: any, buf: any) => {
        req.rawBody = buf.toString('utf8');
      },
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('RideShareU Backend API')
    .setDescription(
      'This API services the RideShareU Frontend and makes requests to the Supabase DB',
    )
    .setVersion('1.0')
    .addTag('RideShareU')
    .addServer(apiPrefix)
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger-ui', app, documentFactory);

  await app.listen(configService.get<string>('SERVER_PORT') ?? 8000);
}

bootstrap();
