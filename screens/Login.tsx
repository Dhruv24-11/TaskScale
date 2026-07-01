import { Alert, StatusBar, StyleSheet, Text, TextInput, View, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const navigation = useNavigation<any>();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Missing Information", "Please fill all fields to proceed.");
      return;
    }
    try {
      const existingUser = await AsyncStorage.getItem('user_profile');
      if (!existingUser) {
        const fallbackData = {
          name: email.split('@')[0],
          email: email,
          gender: 'Not specified',
          imageUri: null,
          dob: 'Not specified'
        };
        await AsyncStorage.setItem('user_profile', JSON.stringify(fallbackData));
      }
      // Routes directly to main workspace stack layout
      navigation.replace('Tabs');
    } catch (error) {
      navigation.replace('Tabs');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titleLabel}>Welcome Back</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Email Address"
        placeholderTextColor="#999"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.passwordInput}
          placeholder="Password"
          placeholderTextColor="#999"
          secureTextEntry={!isPasswordVisible}
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
        />
        <TouchableOpacity 
          style={styles.eyeIconContainer} 
          onPress={() => setIsPasswordVisible(!isPasswordVisible)}
        >
          <Icon name={isPasswordVisible ? "eye" : "eye-off"} size={20} color="#666" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.loginButton} onPress={handleLogin} activeOpacity={0.8}>
        <Text style={styles.buttonText}>Sign In</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'flex-start',
    backgroundColor: '#ffffff',
    paddingTop: 20
  },
  titleLabel: {
    fontSize: 22,
    fontWeight: '700',
    color: '#210B2C',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bcbcbc',
    fontSize: 15,
    color: '#000',
    marginBottom: 16
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bcbcbc',
    height: 50,
    marginBottom: 24
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#000',
    height: '100%'
  },
  eyeIconContainer: {
    paddingHorizontal: 14,
    justifyContent: 'center',
    height: '100%'
  },
  loginButton: {
    backgroundColor: '#210B2C',
    borderRadius: 8,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600'
  }
});