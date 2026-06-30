import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';

export interface ITeamMember {
  user: {
    _id: string;
    name: string;
    email: string;
    developerProfile?: {
      skills: string[];
      collaborationScore: number;
    };
  };
  role: 'leader' | 'member';
}

export interface IPortfolioProject {
  title: string;
  description: string;
  link?: string;
}

export interface ITeam {
  _id: string;
  name: string;
  description?: string;
  creator: {
    _id: string;
    name: string;
    email: string;
  };
  members: ITeamMember[];
  skills: string[];
  portfolioProjects: IPortfolioProject[];
  rating: number;
  successRate: number;
  status: 'active' | 'inactive' | 'disbanded';
  createdAt: string;
}

interface TeamState {
  myTeam: ITeam | null;
  activeTeamProfile: ITeam | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: TeamState = {
  myTeam: null,
  activeTeamProfile: null,
  isLoading: false,
  error: null
};

// Async Thunks
export const fetchMyTeam = createAsyncThunk(
  'teams/fetchMyTeam',
  async (_, thunkAPI) => {
    try {
      const response = await api.get('/teams/my-team');
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'You do not belong to a team';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchTeamById = createAsyncThunk(
  'teams/fetchById',
  async (id: string, thunkAPI) => {
    try {
      const response = await api.get(`/teams/${id}`);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch team details';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const createNewTeam = createAsyncThunk(
  'teams/create',
  async (teamData: { name: string; description?: string; skills?: string[] }, thunkAPI) => {
    try {
      const response = await api.post('/teams', teamData);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to create team';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const updateTeamDetails = createAsyncThunk(
  'teams/update',
  async ({ id, teamData }: { id: string; teamData: any }, thunkAPI) => {
    try {
      const response = await api.put(`/teams/${id}`, teamData);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update team';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const disbandTeam = createAsyncThunk(
  'teams/disband',
  async (id: string, thunkAPI) => {
    try {
      await api.delete(`/teams/${id}`);
      return id;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to disband team';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const teamSlice = createSlice({
  name: 'teams',
  initialState,
  reducers: {
    clearTeamError: (state) => {
      state.error = null;
    },
    clearActiveTeamProfile: (state) => {
      state.activeTeamProfile = null;
    },
    leaveTeamLocal: (state) => {
      state.myTeam = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch My Team
      .addCase(fetchMyTeam.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMyTeam.fulfilled, (state, action: PayloadAction<ITeam>) => {
        state.isLoading = false;
        state.myTeam = action.payload;
      })
      .addCase(fetchMyTeam.rejected, (state, action) => {
        state.isLoading = false;
        state.myTeam = null;
        state.error = action.payload as string;
      })
      // Fetch By Id
      .addCase(fetchTeamById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTeamById.fulfilled, (state, action: PayloadAction<ITeam>) => {
        state.isLoading = false;
        state.activeTeamProfile = action.payload;
      })
      .addCase(fetchTeamById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create Team
      .addCase(createNewTeam.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createNewTeam.fulfilled, (state, action: PayloadAction<ITeam>) => {
        state.isLoading = false;
        state.myTeam = action.payload;
      })
      .addCase(createNewTeam.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update Team
      .addCase(updateTeamDetails.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateTeamDetails.fulfilled, (state, action: PayloadAction<ITeam>) => {
        state.isLoading = false;
        state.myTeam = action.payload;
        if (state.activeTeamProfile?._id === action.payload._id) {
          state.activeTeamProfile = action.payload;
        }
      })
      .addCase(updateTeamDetails.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Disband Team
      .addCase(disbandTeam.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(disbandTeam.fulfilled, (state) => {
        state.isLoading = false;
        state.myTeam = null;
      })
      .addCase(disbandTeam.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  }
});

export const { clearTeamError, clearActiveTeamProfile, leaveTeamLocal } = teamSlice.actions;
export default teamSlice.reducer;
