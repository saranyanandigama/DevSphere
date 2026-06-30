import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: 'developer' | 'company' | 'admin';
  avatar?: string;
  developerProfile?: {
    skills: string[];
    githubProfile?: string;
    linkedinProfile?: string;
    portfolioUrl?: string;
    availability: boolean;
    collaborationScore: number;
  };
  companyProfile?: {
    description?: string;
    website?: string;
  };
}

interface AuthState {
  user: IUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  isLoading: false,
  error: null
};

// Async Thunks
export const registerDev = createAsyncThunk(
  'auth/registerDev',
  async (devData: any, thunkAPI) => {
    try {
      const response = await api.post('/auth/register/developer', devData);
      localStorage.setItem('token', response.data.token);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Developer registration failed';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const registerComp = createAsyncThunk(
  'auth/registerComp',
  async (companyData: any, thunkAPI) => {
    try {
      const response = await api.post('/auth/register/company', companyData);
      localStorage.setItem('token', response.data.token);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Company registration failed';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: any, thunkAPI) => {
    try {
      const response = await api.post('/auth/login', credentials);
      localStorage.setItem('token', response.data.token);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Login failed';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const getMe = createAsyncThunk('auth/getMe', async (_, thunkAPI) => {
  try {
    const response = await api.get('/auth/me');
    return response.data;
  } catch (error: any) {
    localStorage.removeItem('token');
    const message = error.response?.data?.message || 'Session expired';
    return thunkAPI.rejectWithValue(message);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      localStorage.removeItem('token');
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Register Developer
      .addCase(registerDev.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerDev.fulfilled, (state, action: PayloadAction<any>) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload;
      })
      .addCase(registerDev.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Register Company
      .addCase(registerComp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerComp.fulfilled, (state, action: PayloadAction<any>) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload;
      })
      .addCase(registerComp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Login
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<any>) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Get Me
      .addCase(getMe.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getMe.fulfilled, (state, action: PayloadAction<IUser>) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(getMe.rejected, (state, action) => {
        state.isLoading = false;
        state.token = null;
        state.isAuthenticated = false;
        state.user = null;
        state.error = action.payload as string;
      });
  }
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
