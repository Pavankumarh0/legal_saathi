import {
  Controller,
  Post,
  Body,
  HttpException,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentService } from './document.service';

interface OcrRequest {
  image: string; // base64 encoded image
}

interface AnalyzeRequest {
  text: string;
  language?: string; // 'en', 'hi', 'kn' etc.
}

interface TranslateRequest {
  text: string;
  language: string; // 'hi' for Hindi, 'kn' for Kannada
}

interface AnalyzeWithTranslationRequest {
  text: string;
  targetLanguage: string; // 'en', 'hi', 'kn', etc. (auto-translates if not 'en')
}

@Controller('document')
export class DocumentController {
  constructor(private documentService: DocumentService) {}

  @Post('ocr')
  async extractText(@Body() body: OcrRequest) {
    try {
      if (!body.image) {
        throw new HttpException('Image is required', HttpStatus.BAD_REQUEST);
      }
      const text = await this.documentService.extractTextFromImage(body.image);
      return { success: true, text };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to extract text from image',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 20 * 1024 * 1024, // 20MB max
      },
    }),
  )
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    try {
      if (!file) {
        throw new HttpException('File is required', HttpStatus.BAD_REQUEST);
      }

      console.log('📁 Uploading file:', file.originalname, 'Type:', file.mimetype, 'Size:', file.size);

      const result = await this.documentService.extractTextFromFile(
        file.buffer,
        file.mimetype,
        file.originalname,
      );

      console.log('✅ File processed successfully, text length:', result.text?.length);

      return {
        success: true,
        text: result.text,
        isImage: result.isImage,
        filename: file.originalname,
        mimetype: file.mimetype,
      };
    } catch (error) {
      console.error('❌ File upload error:', error.message, error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        error.message || 'Failed to process file',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('analyze')
  async analyzeDocument(@Body() body: AnalyzeRequest) {
    try {
      if (!body.text) {
        throw new HttpException('Text is required', HttpStatus.BAD_REQUEST);
      }
      const analysis = await this.documentService.analyzeDocument(body.text, body.language || 'en');
      return { success: true, analysis };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to analyze document',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('translate')
  async translateAnalysis(@Body() body: TranslateRequest) {
    try {
      if (!body.text || !body.language) {
        throw new HttpException(
          'Text and language are required',
          HttpStatus.BAD_REQUEST,
        );
      }
      const translated = await this.documentService.translateAnalysis(
        body.text,
        body.language,
      );
      return { success: true, translated };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to translate analysis',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('analyze-with-translation')
  async analyzeWithTranslation(@Body() body: AnalyzeWithTranslationRequest) {
    try {
      if (!body.text || !body.targetLanguage) {
        throw new HttpException(
          'Text and targetLanguage are required',
          HttpStatus.BAD_REQUEST,
        );
      }
      const result = await this.documentService.analyzeWithTranslation(
        body.text,
        body.targetLanguage,
      );
      return {
        success: true,
        originalText: result.originalText,
        translatedText: result.translatedText,
        analysis: result.analysis,
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to analyze document with translation',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
