import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from './ThemeContext'; // Import your custom hook

export default function MainScreen() {
  // Destructure what you need directly from the hook!
  const { theme, toggleTheme } = useTheme();

  const isDark = theme === 'dark';

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      <Text style={[styles.text, isDark ? styles.textDark : styles.textLight]}>
        Current Theme: {theme.toUpperCase()}
      </Text>
      
      <Pressable 
        onPress={toggleTheme} 
        style={[styles.button, isDark ? styles.btnDark : styles.btnLight]}
      >
        <Text style={isDark ? styles.textLight : styles.textDark}>
          Toggle Theme
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  bgLight: { backgroundColor: '#ffffff' },
  bgDark:  { backgroundColor: '#121212' },
  text: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  textLight: { color: '#000000' },
  textDark:  { color: '#ffffff' },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
  },
  btnLight: { backgroundColor: '#e0e0e0', borderColor: '#cccccc' },
  btnDark:  { backgroundColor: '#333333', borderColor: '#555555' },
});