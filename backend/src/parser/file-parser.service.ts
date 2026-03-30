import { Injectable, BadRequestException } from '@nestjs/common';
import * as mammoth from 'mammoth';

// Use require for pdf-parse to avoid ESM issues
const pdfParse = require('pdf-parse');

@Injectable()
export class FileParserService {
  async parseFile(buffer: Buffer, mimetype: string, filename: string): Promise<string> {
    const extension = filename.split('.').pop()?.toLowerCase();

    // Handle based on mimetype or extension
    if (mimetype === 'application/pdf' || extension === 'pdf') {
      return this.parsePdf(buffer);
    }

    if (
      mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      extension === 'docx'
    ) {
      return this.parseDocx(buffer);
    }

    if (mimetype === 'application/msword' || extension === 'doc') {
      throw new BadRequestException(
        'Old .doc format is not supported. Please convert to .docx or PDF.',
      );
    }

    if (
      mimetype === 'text/plain' ||
      extension === 'txt' ||
      extension === 'text'
    ) {
      return this.parseTxt(buffer);
    }

    if (mimetype === 'text/csv' || extension === 'csv') {
      return this.parseTxt(buffer);
    }

    if (mimetype === 'text/html' || extension === 'html' || extension === 'htm') {
      return this.parseHtml(buffer);
    }

    if (mimetype === 'text/markdown' || extension === 'md') {
      return this.parseTxt(buffer);
    }

    // Check if it's an image
    if (mimetype.startsWith('image/')) {
      return 'IMAGE_FILE';
    }

    throw new BadRequestException(
      `Unsupported file type: ${mimetype}. Supported formats: PDF, DOCX, TXT, CSV, HTML, MD, and images.`,
    );
  }

  private async parsePdf(buffer: Buffer): Promise<string> {
    try {
      const data = await pdfParse(buffer);
      return data.text.trim();
    } catch (error) {
      throw new BadRequestException('Failed to parse PDF file. The file may be corrupted or password-protected.');
    }
  }

  private async parseDocx(buffer: Buffer): Promise<string> {
    try {
      console.log('📄 Parsing DOCX file, buffer size:', buffer.length);
      const result = await mammoth.extractRawText({ buffer });
      console.log('✅ DOCX parsed successfully, text length:', result.value?.length);
      return result.value.trim();
    } catch (error) {
      console.error('❌ DOCX parse error:', error.message, error.stack);
      throw new BadRequestException('Failed to parse DOCX file. The file may be corrupted.');
    }
  }

  private parseTxt(buffer: Buffer): string {
    return buffer.toString('utf-8').trim();
  }

  private parseHtml(buffer: Buffer): string {
    const html = buffer.toString('utf-8');
    // Simple HTML tag removal
    const text = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return text;
  }
}
