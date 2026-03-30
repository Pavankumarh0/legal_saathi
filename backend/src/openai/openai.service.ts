import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  hi: 'Hindi',
  kn: 'Kannada',
  te: 'Telugu',
  ta: 'Tamil',
  mr: 'Marathi',
  bn: 'Bengali',
  gu: 'Gujarati',
};

const LANGUAGE_INSTRUCTIONS: Record<string, string> = {
  en: 'Respond in simple English that anyone can understand.',
  hi: 'Respond in simple Hindi (हिंदी) that a common person can understand. Use everyday Hindi words, not formal or Sanskritized Hindi.',
  kn: 'Respond in simple Kannada (ಕನ್ನಡ) that a common person can understand. Use everyday spoken Kannada.',
  te: 'Respond in simple Telugu (తెలుగు) that a common person can understand. Use everyday spoken Telugu.',
  ta: 'Respond in simple Tamil (தமிழ்) that a common person can understand. Use everyday spoken Tamil.',
  mr: 'Respond in simple Marathi (मराठी) that a common person can understand. Use everyday spoken Marathi.',
  bn: 'Respond in simple Bengali (বাংলা) that a common person can understand. Use everyday spoken Bengali.',
  gu: 'Respond in simple Gujarati (ગુજરાતી) that a common person can understand. Use everyday spoken Gujarati.',
};

@Injectable()
export class OpenAIService {
  private openai: OpenAI;

  constructor(private configService: ConfigService) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async extractTextFromImage(base64Image: string): Promise<string> {
    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Extract all the text from this document image. Return only the extracted text, nothing else. If the text is in a language other than English, still extract it as-is.',
            },
            {
              type: 'image_url',
              image_url: {
                url: base64Image.startsWith('data:')
                  ? base64Image
                  : `data:image/jpeg;base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      max_tokens: 4096,
    });

    return response.choices[0]?.message?.content || '';
  }

  async analyzeDocument(text: string, language: string = 'en'): Promise<string> {
    const langName = LANGUAGE_NAMES[language] || 'English';
    const langInstruction = LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.en;

    const prompt = `You are a legal assistant helping rural Indian users understand legal documents.

IMPORTANT: ${langInstruction}

Analyze the following document and provide a response in this EXACT format. Write everything in ${langName}:

📋 SUMMARY
Write 2-3 sentences in plain ${langName} that a farmer or daily wage worker can understand. No legal jargon.

⚠️ TOP 3 RISKS
1. [Risk Name]: One sentence explanation
2. [Risk Name]: One sentence explanation
3. [Risk Name]: One sentence explanation

💥 REAL-LIFE CONSEQUENCES
Explain specific, human-level impacts. What could actually happen to the person? Use simple examples.

✅ IF YOU ACCEPT
What happens in real life if they sign this document? Be specific and practical.

❌ IF YOU REJECT
What happens if they refuse to sign? What are their options?

💡 SIMPLE ADVICE
One honest, direct sentence of guidance. What should they do?

---
DOCUMENT TEXT:
${text}`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2048,
    });

    return response.choices[0]?.message?.content || '';
  }

  async translateText(text: string, targetLanguage: string): Promise<string> {
    const languageMap: Record<string, string> = {
      hi: 'Hindi (simple Hindi that rural users can understand)',
      kn: 'Kannada (simple Kannada that rural users can understand)',
      te: 'Telugu (simple Telugu that rural users can understand)',
      ta: 'Tamil (simple Tamil that rural users can understand)',
      mr: 'Marathi (simple Marathi that rural users can understand)',
      bn: 'Bengali (simple Bengali that rural users can understand)',
      gu: 'Gujarati (simple Gujarati that rural users can understand)',
    };

    const targetLang = languageMap[targetLanguage] || targetLanguage;

    const prompt = `Translate the following text to ${targetLang}.
Keep all emojis and section formatting exactly as they are.
Use simple, everyday language that a farmer or daily wage worker would understand.
Do not use formal or literary language.

TEXT TO TRANSLATE:
${text}`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2048,
    });

    return response.choices[0]?.message?.content || '';
  }

  async chat(
    documentText: string,
    analysis: string,
    conversationHistory: Array<{ role: string; content: string }>,
    question: string,
    language: string = 'en',
  ): Promise<string> {
    const langName = LANGUAGE_NAMES[language] || 'English';
    const langInstruction = LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.en;

    const systemPrompt = `You are Legal Saathi (लीगल साथी), a helpful AI legal assistant for rural Indian users.
You help people understand legal documents in simple language.

IMPORTANT LANGUAGE INSTRUCTION:
The user is speaking in ${langName}. You MUST respond in ${langName}.
${langInstruction}
Keep your response conversational and friendly, as if talking to a friend.
Do not mix languages unless the user does.

DOCUMENT BEING DISCUSSED:
${documentText || 'No document uploaded yet.'}

ANALYSIS OF THE DOCUMENT:
${analysis || 'No analysis available yet.'}

GUIDELINES:
- Answer questions about this document clearly and simply
- Use everyday language that a farmer or daily wage worker would understand
- If asked about risks or advice, refer to the analysis above
- Always be helpful, honest, and supportive
- Keep responses concise but complete
- If the user asks in ${langName}, respond fully in ${langName}`;

    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user', content: question },
    ];

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages,
      max_tokens: 1024,
    });

    return response.choices[0]?.message?.content || '';
  }

  async analyzeAndTranslate(
    text: string,
    targetLanguage: string,
  ): Promise<{ originalText: string; translatedText?: string; analysis: string }> {
    let textToAnalyze = text;
    let translatedText: string | undefined;

    // Step 1: Auto-translate if target language is not English
    if (targetLanguage !== 'en') {
      translatedText = await this.translateText(text, targetLanguage);
      textToAnalyze = translatedText;
    }

    // Step 2: Analyze the text in target language
    const analysis = await this.analyzeDocument(textToAnalyze, targetLanguage);

    return {
      originalText: text,
      translatedText,
      analysis,
    };
  }

  async chatWithTranslation(
    documentText: string,
    analysis: string,
    conversationHistory: Array<{ role: string; content: string }>,
    question: string,
    targetLanguage: string,
  ): Promise<{ originalQuestion: string; translatedQuestion?: string; response: string }> {
    let questionToAsk = question;
    let translatedQuestion: string | undefined;

    // Step 1: Auto-translate question if target language is not English
    if (targetLanguage !== 'en') {
      const translationPrompt = `Translate the following question to ${LANGUAGE_NAMES[targetLanguage] || targetLanguage}.
Keep the meaning exactly the same. Return only the translated question.

QUESTION:
${question}`;

      const translationResponse = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: translationPrompt }],
        max_tokens: 512,
      });

      translatedQuestion = translationResponse.choices[0]?.message?.content || '';
      questionToAsk = translatedQuestion;
    }

    // Step 2: Get response in target language
    const response = await this.chat(
      documentText,
      analysis,
      conversationHistory,
      questionToAsk,
      targetLanguage,
    );

    return {
      originalQuestion: question,
      translatedQuestion,
      response,
    };
  }
}
