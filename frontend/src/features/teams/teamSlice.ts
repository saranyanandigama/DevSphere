import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  developerProfile?: {
    skills: string[];
    collaborationScore: number;
  };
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
  leader: {
    _id: string;
    name: string;
    email: string;
  };
  members: IUser[];
  primarySkills: string[];
  portfolioProjects: IPortfolioProject[];
  rating: number;
  successRate: number;
  visibility: 'public' | 'private';
  status: 'active' | 'inactive';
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
  async (teamData: { name: string; description?: string; primarySkills?: string[]; visibility?: 'public' | 'private' }, thunkAPI) => {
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

export const leaveTeam = createAsyncThunk(
  'teams/leave',
  async (_, thunkAPI) => {
    try {
      const response = await api.post('/teams/my-team/leave');
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to leave team';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const removeMember = createAsyncThunk(
  'teams/removeMember',
  async ({ teamId, userId }: { teamId: string; userId: string }, thunkAPI) => {
    try {
      const response = await api.post(`/teams/${teamId}/members/remove`, { userId });
      return response.data.team; // returns updated team from response
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to remove member';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const transferLeadership = createAsyncThunk(
  'teams/transferLeadership',
  async ({ teamId, newLeaderId }: { teamId: string; newLeaderId: string }, thunkAPI) => {
    try {
      const response = await api.post(`/teams/${teamId}/transfer-leadership`, { newLeaderId });
      return response.data.team; // returns updated team from response
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to transfer leadership';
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
      })
      // Leave Team
      .addCase(leaveTeam.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(leaveTeam.fulfilled, (state) => {
        state.isLoading = false;
        state.myTeam = null;
      })
      .addCase(leaveTeam.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Remove Member
      .addCase(removeMember.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(removeMember.fulfilled, (state, action: PayloadAction<ITeam>) => {
        state.isLoading = false;
        state.myTeam = action.payload;
        if (state.activeTeamProfile?._id === action.payload._id) {
          state.activeTeamProfile = action.payload;
        }
      })
      .addCase(removeMember.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Transfer Leadership
      .addCase(transferLeadership.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(transferLeadership.fulfilled, (state, action: PayloadAction<ITeam>) => {
        state.isLoading = false;
        state.myTeam = action.payload;
        if (state.activeTeamProfile?._id === action.payload._id) {
          state.activeTeamProfile = action.payload;
        }
      })
      .addCase(transferLeadership.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  }
});

export const { clearTeamError, clearActiveTeamProfile, leaveTeamLocal } = teamSlice.actions;
export default teamSlice.reducer;
