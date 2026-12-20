import { requireNativeModule } from 'expo-modules-core';
import { ImageLabel, ImageObjectLabel } from './ImageClassifier.types';

interface ImageClassifierNativeModule {
  classifyImage(localUri: string): Promise<ImageLabel[]>;
  detectObjects(localUri: string): Promise<ImageObjectLabel[]>;
}

export default requireNativeModule<ImageClassifierNativeModule>('ImageClassifier');
