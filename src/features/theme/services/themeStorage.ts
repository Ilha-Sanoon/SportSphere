import AsyncStorage from '@react-native-async-storage/async-storage';
import { createThemeStorage } from './themeStorageCore';

const storage = createThemeStorage(AsyncStorage);

export const loadThemeMode = storage.load;
export const saveThemeMode = storage.save;
