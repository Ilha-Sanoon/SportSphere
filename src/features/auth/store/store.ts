import { configureStore } from '@reduxjs/toolkit';
import discoveryReducer from '../../discovery/store/discoverySlice';
import { sportsApi } from '../../discovery/services/sportsApi';
import favouritesReducer from '../../favourites/store/favouritesSlice';
import { createFavouritesListenerMiddleware } from '../../favourites/store/favouritesListener';
import {
  loadFavourites,
  saveFavourites,
} from '../../favourites/services/favouritesStorage';
import authReducer from './authSlice';

const favouritesListenerMiddleware = createFavouritesListenerMiddleware({
  load: loadFavourites,
  save: saveFavourites,
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    discovery: discoveryReducer,
    favourites: favouritesReducer,
    [sportsApi.reducerPath]: sportsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      sportsApi.middleware,
      favouritesListenerMiddleware.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
