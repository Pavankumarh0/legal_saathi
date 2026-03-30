const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface UploadResponse {
  text: string;
  isImage: boolean;
  filename: string;
  mimetype: string;
}

export async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_URL}/api/document/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Failed to upload file');
  }

  const data = await response.json();
  return {
    text: data.text,
    isImage: data.isImage,
    filename: data.filename,
    mimetype: data.mimetype,
  };
}

// Alias for uploadFile for backwards compatibility
export const uploadDocument = uploadFile;

export async function extractTextFromImageBase64(base64Image: string): Promise<string> {
  const response = await fetch(`${API_URL}/api/document/ocr`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ image: base64Image }),
  });

  if (!response.ok) {
    throw new Error('Failed to extract text from image');
  }

  const data = await response.json();
  return data.text;
}

// Extract text from image file - uses the same upload endpoint which handles images
export async function extractTextFromImage(file: File): Promise<{ text: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_URL}/api/document/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to extract text from image');
  }

  const data = await response.json();
  return { text: data.text };
}

export async function analyzeDocument(text: string, language: string = 'en'): Promise<{ analysis: string }> {
  const response = await fetch(`${API_URL}/api/document/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text, language }),
  });

  if (!response.ok) {
    throw new Error('Failed to analyze document');
  }

  const data = await response.json();
  return { analysis: data.analysis };
}

export async function translateAnalysis(text: string, language: string): Promise<string> {
  const response = await fetch(`${API_URL}/api/document/translate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text, language }),
  });

  if (!response.ok) {
    throw new Error('Failed to translate analysis');
  }

  const data = await response.json();
  return data.translated;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function sendChatMessage(
  documentText: string,
  analysis: string,
  conversationHistory: ChatMessage[],
  question: string,
  language: string = 'en'
): Promise<string> {
  const response = await fetch(`${API_URL}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      documentText,
      analysis,
      conversationHistory,
      question,
      language,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to send chat message');
  }

  const data = await response.json();
  return data.response;
}

// Simplified chat function for GetStartedModal
export async function chatWithDocument(
  documentText: string,
  question: string,
  language: string = 'en'
): Promise<{ response: string }> {
  const response = await fetch(`${API_URL}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      documentText,
      analysis: '',
      conversationHistory: [],
      question,
      language,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to get response');
  }

  const data = await response.json();
  return { response: data.response };
}

// ============ SARVAM VOICE API ============

/**
 * Convert text to speech using Sarvam AI (Indian languages)
 * Returns base64 encoded audio
 */
export async function textToSpeech(text: string, language: string): Promise<{ audio: string }> {
  const response = await fetch(`${API_URL}/api/voice/tts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text, language }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to convert text to speech');
  }

  const data = await response.json();
  return { audio: data.audio };
}

/**
 * Convert speech to text using Sarvam AI (Indian languages)
 * Accepts base64 encoded audio
 */
export async function speechToText(audioBase64: string, language: string): Promise<{ text: string }> {
  const response = await fetch(`${API_URL}/api/voice/stt`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ audio: audioBase64, language }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to convert speech to text');
  }

  const data = await response.json();
  return { text: data.text };
}

/**
 * Play base64 encoded audio
 */
export function playAudioBase64(base64Audio: string): HTMLAudioElement {
  const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
  audio.play();
  return audio;
}
