import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { OpenAIModule } from './openai/openai.module';
import { DocumentModule } from './document/document.module';
import { ChatModule } from './chat/chat.module';
import { VoiceModule } from './voice/voice.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    OpenAIModule,
    DocumentModule,
    ChatModule,
    VoiceModule,
  ],
})
export class AppModule {}
