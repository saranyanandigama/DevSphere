import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';

export interface IApplication {
  _id: string;
  project: {
    _id: string;
    title: string;
    budget: number;
    deadline: string;
    status: 'open' | 'in-progress' | 'completed' | 'cancelled';
    client: {
      _id: string;
      name: string;
      email: string;
      companyProfile?: {
        website?: string;
        description?: string;
      };
    };
  };
  applicantType: 'individual' | 'team';
  applicantUser?: {
    _id: string;
    name: string;
    email: string;
    developerProfile?: {
      skills: string[];
      collaborationScore: number;
    };
  };
  applicantTeam?: {
    _id: string;
    name: string;
    members?: Array<{ user: string; role: string }>;
  };
  proposal: string;
  relevantExperience: string;
  status: 'pending' | 'in-review' | 'accepted' | 'rejected';
  createdAt: string;
}

interface ApplicationState {
  applications: IApplication[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ApplicationState = {
  applications: [],
  isLoading: false,
  error: null
};

// Async Thunks
export const fetchApplications = createAsyncThunk(
  'applications/fetchAll',
  async (_, thunkAPI) => {
    try {
      const response = await api.get('/applications');
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch applications';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const submitApplication = createAsyncThunk(
  'applications/submit',
  async (applicationData: any, thunkAPI) => {
    try {
      const response = await api.post('/applications', applicationData);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to submit application';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const updateAppStatus = createAsyncThunk(
  'applications/updateStatus',
  async ({ id, status }: { id: string; status: string }, thunkAPI) => {
    try {
      const response = await api.put(`/applications/${id}/status`, { status });
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update application status';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const applicationSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    clearApplicationError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch All
      .addCase(fetchApplications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchApplications.fulfilled, (state, action: PayloadAction<IApplication[]>) => {
        state.isLoading = false;
        state.applications = action.payload;
      })
      .addCase(fetchApplications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Submit Application
      .addCase(submitApplication.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(submitApplication.fulfilled, (state, action: PayloadAction<IApplication>) => {
        state.isLoading = false;
        state.applications.unshift(action.payload);
      })
      .addCase(submitApplication.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update Status
      .addCase(updateAppStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateAppStatus.fulfilled, (state, action: PayloadAction<IApplication>) => {
        state.isLoading = false;
        const index = state.applications.findIndex((a) => a._id === action.payload._id);
        if (index !== -1) {
          state.applications[index] = action.payload;
        }
      })
      .addCase(updateAppStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  }
});

export const { clearApplicationError } = applicationSlice.actions;
export default applicationSlice.reducer;
