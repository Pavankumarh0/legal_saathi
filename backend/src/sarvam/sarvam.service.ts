import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface TTSRequest {
  text: string;
  language: string; // 'hi-IN', 'kn-IN', 'en-IN', etc.
}

interface STTRequest {
  audio: string; // base64 encoded audio
  language: string;
}

@Injectable()
export class SarvamService {
  private apiKey: string;
  private baseUrl = 'https://api.sarvam.ai';

  // Language code mapping for Sarvam
  private languageMap: Record<string, string> = {
    en: 'en-IN',
    hi: 'hi-IN',
    kn: 'kn-IN',
    te: 'te-IN',
    ta: 'ta-IN',
    mr: 'mr-IN',
    bn: 'bn-IN',
    gu: 'gu-IN',
  };

  // Speaker mapping for different languages
  private speakerMap: Record<string, string> = {
    'en-IN': 'meera',
    'hi-IN': 'meera',
    'kn-IN': 'meera',
    'te-IN': 'meera',
    'ta-IN': 'meera',
    'mr-IN': 'meera',
    'bn-IN': 'meera',
    'gu-IN': 'meera',
  };

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('SARVAM_API_KEY') || '';
  }

  /**
   * Convert text to speech using Sarvam AI
   */
  async textToSpeech(text: string, language: string): Promise<string> {
    const langCode = this.languageMap[language] || 'en-IN';
    const speaker = this.speakerMap[langCode] || 'meera';

    try {
      const response = await fetch(`${this.baseUrl}/text-to-speech`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'API-Subscription-Key': this.apiKey,
        },
        body: JSON.stringify({
          inputs: [text],
          target_language_code: langCode,
          speaker: speaker,
          pitch: 0,
          pace: 1.0,
          loudness: 1.5,
          speech_sample_rate: 22050,
          enable_preprocessing: true,
          model: 'bulbul:v1',
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Sarvam TTS Error:', errorText);
        throw new Error(`Sarvam TTS failed: ${response.status}`);
      }

      const data = await response.json();

      // Return base64 encoded audio
      if (data.audios && data.audios.length > 0) {
        return data.audios[0];
      }

      throw new Error('No audio returned from Sarvam');
    } catch (error) {
      console.error('Sarvam TTS Error:', error);
      throw error;
    }
  }

  /**
   * Convert speech to text using Sarvam AI
   */
  async speechToText(audioBase64: string, language: string): Promise<string> {
    const langCode = this.languageMap[language] || 'en-IN';

    try {
      const response = await fetch(`${this.baseUrl}/speech-to-text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'API-Subscription-Key': this.apiKey,
        },
        body: JSON.stringify({
          inputs: [audioBase64],
          language_code: langCode,
          model: 'saarika:v1',
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Sarvam STT Error:', errorText);
        throw new Error(`Sarvam STT failed: ${response.status}`);
      }

      const data = await response.json();

      // Return transcribed text
      if (data.transcripts && data.transcripts.length > 0) {
        return data.transcripts[0];
      }

      throw new Error('No transcription returned from Sarvam');
    } catch (error) {
      console.error('Sarvam STT Error:', error);
      throw error;
    }
  }

  /**
   * Translate text using Sarvam AI
   */
  async translate(text: string, sourceLang: string, targetLang: string): Promise<string> {
    const sourceCode = this.languageMap[sourceLang] || 'en-IN';
    const targetCode = this.languageMap[targetLang] || 'hi-IN';

    try {
      const response = await fetch(`${this.baseUrl}/translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'API-Subscription-Key': this.apiKey,
        },
        body: JSON.stringify({
          input: text,
          source_language_code: sourceCode,
          target_language_code: targetCode,
          speaker_gender: 'Female',
          mode: 'formal',
          model: 'mayura:v1',
          enable_preprocessing: true,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Sarvam Translate Error:', errorText);
        throw new Error(`Sarvam translate failed: ${response.status}`);
      }

      const data = await response.json();
      return data.translated_text || text;
    } catch (error) {
      console.error('Sarvam Translate Error:', error);
      throw error;
    }
  }
}
