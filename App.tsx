import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import { lightThemeColors, darkThemeColors } from './src/theme/colors';
import { NotesProvider } from './src/providers/NotesProvider';
import { useState } from 'react';

function App(): JSX.Element {
  const systemDark = useColorScheme() === 'dark';
  const [themePref, setThemePref] = useState<'system' | 'light' | 'dark'>('system');
  const isDarkMode = themePref === 'system' ? systemDark : themePref === 'dark';

  const navTheme = isDarkMode
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: darkThemeColors.page,
          card: darkThemeColors.surface,
          text: darkThemeColors.textPrimary,
          border: darkThemeColors.line,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: lightThemeColors.page,
          card: lightThemeColors.surface,
          text: lightThemeColors.textPrimary,
          border: lightThemeColors.line,
        },
      };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <NotesProvider>
        <NavigationContainer theme={navTheme}>
          <RootNavigator />
        </NavigationContainer>
      </NotesProvider>
    </SafeAreaProvider>
  );
}

export default App;
