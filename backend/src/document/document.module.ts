import { Module } from '@nestjs/common';
import { DocumentController } from './document.controller';
import { DocumentService } from './document.service';
import { FileParserModule } from '../parser/file-parser.module';

@Module({
  imports: [FileParserModule],
  controllers: [DocumentController],
  providers: [DocumentService],
})
export class DocumentModule {}
