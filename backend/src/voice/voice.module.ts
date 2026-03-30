import { Module } from '@nestjs/common';
import { VoiceController } from './voice.controller';
import { SarvamModule } from '../sarvam/sarvam.module';

@Module({
  imports: [SarvamModule],
  controllers: [VoiceController],
})
export class VoiceModule {}
