import {
  Controller,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { SarvamService } from '../sarvam/sarvam.service';

interface TTSRequest {
  text: string;
  language: string;
}

interface STTRequest {
  audio: string; // base64 encoded audio
  language: string;
}

@Controller('voice')
export class VoiceController {
  constructor(private sarvamService: SarvamService) {}

  @Post('tts')
  async textToSpeech(@Body() body: TTSRequest) {
    try {
      if (!body.text) {
        throw new HttpException('Text is required', HttpStatus.BAD_REQUEST);
      }

      const audio = await this.sarvamService.textToSpeech(
        body.text,
        body.language || 'en',
      );

      return {
        success: true,
        audio, // base64 encoded audio
        format: 'wav',
      };
    } catch (error) {
      console.error('TTS Error:', error);
      throw new HttpException(
        error.message || 'Failed to convert text to speech',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('stt')
  async speechToText(@Body() body: STTRequest) {
    try {
      if (!body.audio) {
        throw new HttpException('Audio is required', HttpStatus.BAD_REQUEST);
      }

      const text = await this.sarvamService.speechToText(
        body.audio,
        body.language || 'en',
      );

      return {
        success: true,
        text,
      };
    } catch (error) {
      console.error('STT Error:', error);
      throw new HttpException(
        error.message || 'Failed to convert speech to text',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
