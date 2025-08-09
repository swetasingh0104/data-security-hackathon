import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MaskModule } from './mask/mask.module';
import { ConfigModule } from '@nestjs/config';
import config from './configuration';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [config],

      isGlobal: true,
    }),

    MaskModule,
    MaskModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
