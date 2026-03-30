import { Injectable } from '@nestjs/common';
import { OpenAIService } from '../openai/openai.service';

@Injectable()
export class ChatService {
  constructor(private openaiService: OpenAIService) {}

  async chat(
    documentText: string,
    analysis: string,
    conversationHistory: Array<{ role: string; content: string }>,
    question: string,
    language: string = 'en',
  ): Promise<string> {
    // If language is not English, auto-translate question then respond
    if (language !== 'en') {
      const result = await this.chatWithTranslation(
        documentText,
        analysis,
        conversationHistory,
        question,
        language,
      );
      return result.response;
    }
    // For English, respond directly without translation
    return this.openaiService.chat(
      documentText,
      analysis,
      conversationHistory,
      question,
      language,
    );
  }

  async chatWithTranslation(
    documentText: string,
    analysis: string,
    conversationHistory: Array<{ role: string; content: string }>,
    question: string,
    targetLanguage: string,
  ): Promise<{ originalQuestion: string; translatedQuestion?: string; response: string }> {
    return this.openaiService.chatWithTranslation(
      documentText,
      analysis,
      conversationHistory,
      question,
      targetLanguage,
    );
  }
}
