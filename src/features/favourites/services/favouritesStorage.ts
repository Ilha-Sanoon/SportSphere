import AsyncStorage from '@react-native-async-storage/async-storage';
import { createFavouritesStorage } from './favouritesStorageCore';

const storage = createFavouritesStorage(AsyncStorage);

export const loadFavourites = storage.load;
export const saveFavourites = storage.save;
