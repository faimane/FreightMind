// Expo install compatibility script
const { execSync } = require('child_process');

const compatiblePackages = {
  'react': '18.2.0',
  'react-native': '0.74.5',
  'react-native-screens': '3.31.1',
  'react-native-safe-area-context': '4.10.5',
  'expo-location': '~17.0.1',
  'expo-camera': '~15.0.16',
  'expo-media-library': '~16.0.5',
  'expo-file-system': '~17.0.1',
  'expo-image-picker': '~15.1.0',
  'expo-font': '~12.0.10',
  'expo-constants': '~16.0.2',
  'expo-linking': '~6.3.1',
  'expo-web-browser': '~13.0.3',
  'expo-haptics': '~13.0.1',
  'expo-sensors': '~13.0.9',
  'expo-secure-store': '~13.0.2',
  'expo-sharing': '~12.0.1',
  'react-native-web': '~0.19.10'
};

console.log('Expo SDK 51 compatible package versions configured');
module.exports = compatiblePackages;