export type Env = Record<string, string | undefined>;
export type FetchFn = (input: string, init?: RequestInit) => Promise<Response>;

/** Every provider failure is mapped to one of these codes. No code means "pretend it worked". */
export type AIErrorCode = 'NOT_CONFIGURED' | 'PROVIDER_UNAVAILABLE' | 'PROVIDER_QUOTA' | 'BAD_RESPONSE' | 'BAD_INPUT';
export class AIError extends Error {
  constructor(public code: AIErrorCode, message: string, public status = 502) { super(message); }
}

export interface ChatMessage { role: 'user' | 'assistant' | 'system'; content: string }
export interface ChatProvider { id: string; model: string; chat(messages: ChatMessage[], o: { maxTokens: number; temperature?: number }): Promise<string> }
export interface SttProvider { id: string; model: string; transcribe(audio: Uint8Array, mime: string, language: string): Promise<{ text: string }> }
export interface TtsProvider { id: string; model: string; speak(text: string, lang: string): Promise<{ bytes: Uint8Array; mime: string }> }
