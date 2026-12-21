// Brücke zum nativen Sprachmodul (nur iOS): Übersetzung, Umschrift,
// Wortkarten und Lerngeschichten - alles auf dem Gerät, ohne Server.
import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo-modules-core';

export type ModelAvailability =
  | 'available'
  | 'deviceNotEligible'
  | 'appleIntelligenceNotEnabled'
  | 'modelNotReady'
  | 'unavailable'
  | 'unsupported';

export type TranslationStatus = 'installed' | 'supported' | 'unsupported' | 'unavailable';

export interface WordCardResult {
  isConcreteThing: boolean;
  englishWord: string;
  exampleSentence: string;
}

export interface StoryPartResult {
  photoIndex: number;
  text: string;
}

export interface StoryResult {
  title: string;
  parts: StoryPartResult[];
}

interface LanguageAINativeModule {
  getModelAvailability(): Promise<ModelAvailability>;
  getTranslationStatus(from: string, to: string): Promise<TranslationStatus>;
  downloadLanguages(from: string, to: string): Promise<boolean>;
  translate(texts: string[], from: string, to: string): Promise<string[]>;
  transliterate(text: string): string;
  generateWordCard(label: string): Promise<WordCardResult>;
  generateStory(photoContextJson: string, level: string): Promise<StoryResult>;
}

// Optional geladen: Läuft neuer JavaScript-Code (z. B. per Update) auf einer
// älteren App-Version ohne dieses Swift-Modul, wird der Sprachmodus nur
// ausgeblendet, statt dass die App abstürzt.
const nativeModule =
  Platform.OS === 'ios' ? requireOptionalNativeModule<LanguageAINativeModule>('LanguageAI') : null;

export const supportsLanguageAI = nativeModule !== null;

export async function getModelAvailability(): Promise<ModelAvailability> {
  return nativeModule ? nativeModule.getModelAvailability() : 'unsupported';
}

export async function getTranslationStatus(from: string, to: string): Promise<TranslationStatus> {
  return nativeModule ? nativeModule.getTranslationStatus(from, to) : 'unavailable';
}

export async function downloadLanguages(from: string, to: string): Promise<boolean> {
  return nativeModule ? nativeModule.downloadLanguages(from, to) : false;
}

export async function translate(texts: string[], from: string, to: string): Promise<string[]> {
  if (from === to || texts.length === 0) return texts;
  if (!nativeModule) throw new Error('Übersetzung ist auf diesem Gerät nicht verfügbar.');
  return nativeModule.translate(texts, from, to);
}

export function transliterate(text: string): string {
  return nativeModule ? nativeModule.transliterate(text) : text;
}

export async function generateWordCard(label: string): Promise<WordCardResult> {
  if (!nativeModule) throw new Error('Apple Intelligence ist auf diesem Gerät nicht verfügbar.');
  return nativeModule.generateWordCard(label);
}

export async function generateStory(photoContextJson: string, level: string): Promise<StoryResult> {
  if (!nativeModule) throw new Error('Apple Intelligence ist auf diesem Gerät nicht verfügbar.');
  return nativeModule.generateStory(photoContextJson, level);
}
