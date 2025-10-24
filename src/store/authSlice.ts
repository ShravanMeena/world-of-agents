import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { request } from '../api/client';

export type UserDetails = any; // shape from backend; keep flexible for now

type AuthState = {
  token: string | null;
  user: UserDetails | null;
  status: 'idle' | 'loading' | 'failed';
  error?: string | null;
};

const initialState: AuthState = {
  token: null,
  user: null,
  status: 'idle',
  error: null,
};

export const createUser = createAsyncThunk(
  'auth/createUser',
  async (
    params: { isdCode: string; phone: string; fullname: string; email: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await request('/noauth-api/v1/login/user/create', {
        method: 'POST',
        body: {
          isdCode: params.isdCode,
          phone: params.phone,
          fullname: params.fullname,
          email: params.email,
        },
      });
      if (!res?.success) throw new Error(res?.error || res?.msg || 'Create user failed');
      const token: string | undefined = res?.results?.token;
      const user = res?.results?.userDetails;
      if (!token) throw new Error('Token missing');
      await AsyncStorage.setItem('auth.token', token);
      await AsyncStorage.setItem('auth.user', JSON.stringify(user ?? {}));
      return { token, user };
    } catch (e: any) {
      return rejectWithValue(e?.message || 'Network error');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ token: string; user: UserDetails | null }>) {
      state.token = action.payload.token;
      state.user = action.payload.user ?? null;
      state.error = null;
    },
    clearCredentials(state) {
      state.token = null;
      state.user = null;
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(createUser.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.status = 'idle';
        state.token = action.payload.token;
        state.user = action.payload.user ?? null;
      })
      .addCase(createUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Error';
      });
  },
});

export const { setCredentials, clearCredentials } = authSlice.actions;
export default authSlice.reducer;

