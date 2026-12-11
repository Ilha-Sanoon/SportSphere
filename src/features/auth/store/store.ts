import { configureStore } from '@reduxjs/toolkit';
import discoveryReducer from '../../discovery/store/discoverySlice';
import { sportsApi } from '../../discovery/services/sportsApi';
import favouritesReducer from '../../favourites/store/favouritesSlice';
import { createFavouritesListenerMiddleware } from '../../favourites/store/favouritesListener';
import {
  loadFavourites,
  saveFavourites,
} from '../../favourites/services/favouritesStorage';
import themeReducer from '../../theme/store/themeSlice';
import { createThemeListenerMiddleware } from '../../theme/store/themeListener';
import {
  loadThemeMode,
  saveThemeMode,
} from '../../theme/services/themeStorage';
import authReducer from './authSlice';

const favouritesListenerMiddleware = createFavouritesListenerMiddleware({
  load: loadFavourites,
  save: saveFavourites,
});
const themeListenerMiddleware = createThemeListenerMiddleware({
  load: loadThemeMode,
  save: saveThemeMode,
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    discovery: discoveryReducer,
    favourites: favouritesReducer,
    theme: themeReducer,
    [sportsApi.reducerPath]: sportsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      sportsApi.middleware,
      favouritesListenerMiddleware.middleware,
      themeListenerMiddleware.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
