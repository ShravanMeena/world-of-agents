import { configureStore } from '@reduxjs/toolkit';
import authReducer, { clearCredentials } from './authSlice';
import { bindStore } from '../api/client';

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
  middleware: getDefault => getDefault({ serializableCheck: false }),
});

bindStore(
  () => store.getState(),
  () => {
    // onUnauthorized handler
    store.dispatch(clearCredentials());
  }
);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

