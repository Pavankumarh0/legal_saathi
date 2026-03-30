import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { ChatService } from './chat.service';

interface ChatMessage {
  role: string;
  content: string;
}

interface ChatRequest {
  documentText: string;
  analysis: string;
  conversationHistory: ChatMessage[];
  question: string;
  language?: string; // 'en', 'hi', 'kn', 'te', 'ta', 'mr', 'bn', 'gu'
}

interface ChatWithTranslationRequest {
  documentText: string;
  analysis: string;
  conversationHistory: ChatMessage[];
  question: string;
  targetLanguage: string; // 'en', 'hi', 'kn', 'te', 'ta', 'mr', 'bn', 'gu' (auto-translates if not 'en')
}

@Controller('chat')
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Post()
  async chat(@Body() body: ChatRequest) {
    try {
      if (!body.question) {
        throw new HttpException('Question is required', HttpStatus.BAD_REQUEST);
      }

      const response = await this.chatService.chat(
        body.documentText || '',
        body.analysis || '',
        body.conversationHistory || [],
        body.question,
        body.language || 'en',
      );

      return { success: true, response };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to process chat message',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('with-translation')
  async chatWithTranslation(@Body() body: ChatWithTranslationRequest) {
    try {
      if (!body.question || !body.targetLanguage) {
        throw new HttpException(
          'Question and targetLanguage are required',
          HttpStatus.BAD_REQUEST,
        );
      }

      const result = await this.chatService.chatWithTranslation(
        body.documentText || '',
        body.analysis || '',
        body.conversationHistory || [],
        body.question,
        body.targetLanguage,
      );

      return {
        success: true,
        originalQuestion: result.originalQuestion,
        translatedQuestion: result.translatedQuestion,
        response: result.response,
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to process chat message with translation',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
