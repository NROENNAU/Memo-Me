// Einstiegspunkt der App: initialisiert die lokale Datenbank und entscheidet,
// ob der Willkommens-Bildschirm oder direkt das Quiz gezeigt wird.
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { PhotoSourceScreen } from './screens/PhotoSourceScreen';
import { GameSelectionScreen } from './screens/GameSelectionScreen';
import { MemoryGameScreen } from './screens/MemoryGameScreen';
import { VocabGameScreen } from './screens/VocabGameScreen';
import { VocabBookScreen } from './screens/VocabBookScreen';
import { PhotoSwipeScreen } from './screens/PhotoSwipeScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { LanguageParentScreen } from './screens/LanguageParentScreen';
import { KidLanguageHomeScreen } from './screens/kid/KidLanguageHomeScreen';
import { KidDiscoveryScreen } from './screens/kid/KidDiscoveryScreen';
import { KidQuizScreen } from './screens/kid/KidQuizScreen';
import { KidStoryScreen } from './screens/kid/KidStoryScreen';
import { KidAlbumScreen } from './screens/kid/KidAlbumScreen';
import { WordDiscoveryScreen } from './screens/WordDiscoveryScreen';
import { VocabQuizScreen } from './screens/VocabQuizScreen';
import { StoryScreen } from './screens/StoryScreen';
import { WordbookScreen } from './screens/WordbookScreen';
import { usePhotoLibraryPermission } from './hooks/usePhotoLibraryPermission';
import { initDatabase } from './db/database';
import { RootStackParamList } from './types/navigation';
import { colors } from './theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const { status, isLoading, requestPermission } = usePhotoLibraryPermission();

  // Beim App-Start einmalig die lokale Datenbank öffnen und Tabellen anlegen.
  useEffect(() => {
    initDatabase().catch((error) => {
      console.error('Datenbank konnte nicht initialisiert werden:', error);
    });
  }, []);

  const hasPermission = status === 'granted';

  // Solange der Berechtigungsstatus noch geprüft wird, kurz einen Ladehinweis
  // zeigen – sonst würde das Onboarding kurz aufblitzen, obwohl der Zugriff
  // vielleicht längst erlaubt ist.
  const isCheckingInitially = isLoading && status === 'undetermined';

  return (
    <SafeAreaProvider>
      {isCheckingInitially ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {hasPermission ? (
              // Zugriff erlaubt: direkt zur Fotoquellen-Auswahl, ohne erneutes Onboarding.
              <>
                <Stack.Screen name="PhotoSource" component={PhotoSourceScreen} />
                <Stack.Screen name="GameSelection" component={GameSelectionScreen} />
                <Stack.Screen name="MemoryGame" component={MemoryGameScreen} />
                <Stack.Screen name="VocabGame" component={VocabGameScreen} />
                <Stack.Screen name="VocabBook" component={VocabBookScreen} />
                <Stack.Screen name="PhotoSwipe" component={PhotoSwipeScreen} />
                <Stack.Screen name="Settings" component={SettingsScreen} options={{ presentation: 'modal' }} />
                <Stack.Screen name="LanguageHome" component={KidLanguageHomeScreen} />
                <Stack.Screen name="KidDiscovery" component={KidDiscoveryScreen} />
                <Stack.Screen name="KidQuiz" component={KidQuizScreen} />
                <Stack.Screen name="KidStory" component={KidStoryScreen} />
                <Stack.Screen name="KidAlbum" component={KidAlbumScreen} />
                <Stack.Screen name="LanguageParent" component={LanguageParentScreen} />
                <Stack.Screen name="WordDiscovery" component={WordDiscoveryScreen} />
                <Stack.Screen name="VocabQuiz" component={VocabQuizScreen} />
                <Stack.Screen name="Story" component={StoryScreen} />
                <Stack.Screen name="Wordbook" component={WordbookScreen} />
              </>
            ) : (
              <Stack.Screen name="Onboarding">
                {() => (
                  <OnboardingScreen
                    status={status}
                    isLoading={isLoading}
                    onRequestPermission={requestPermission}
                  />
                )}
              </Stack.Screen>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      )}
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
});
