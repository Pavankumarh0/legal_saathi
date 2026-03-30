import { Injectable } from '@nestjs/common';
import { OpenAIService } from '../openai/openai.service';
import { FileParserService } from '../parser/file-parser.service';

@Injectable()
export class DocumentService {
  constructor(
    private openaiService: OpenAIService,
    private fileParserService: FileParserService,
  ) {}

  async extractTextFromImage(base64Image: string): Promise<string> {
    return this.openaiService.extractTextFromImage(base64Image);
  }

  async extractTextFromFile(
    buffer: Buffer,
    mimetype: string,
    filename: string,
  ): Promise<{ text: string; isImage: boolean }> {
    const result = await this.fileParserService.parseFile(buffer, mimetype, filename);

    if (result === 'IMAGE_FILE') {
      // Convert buffer to base64 for image processing
      const base64 = `data:${mimetype};base64,${buffer.toString('base64')}`;
      const text = await this.openaiService.extractTextFromImage(base64);
      return { text, isImage: true };
    }

    return { text: result, isImage: false };
  }

  async analyzeDocument(text: string, language: string = 'en'): Promise<string> {
    // If language is not English, translate first then analyze
    if (language !== 'en') {
      const translatedText = await this.openaiService.translateText(text, language);
      return this.openaiService.analyzeDocument(translatedText, language);
    }
    // For English, analyze directly without translation
    return this.openaiService.analyzeDocument(text, language);
  }

  async translateAnalysis(text: string, language: string): Promise<string> {
    return this.openaiService.translateText(text, language);
  }

  async analyzeWithTranslation(
    text: string,
    targetLanguage: string,
  ): Promise<{ originalText: string; translatedText?: string; analysis: string }> {
    return this.openaiService.analyzeAndTranslate(text, targetLanguage);
  }
}
