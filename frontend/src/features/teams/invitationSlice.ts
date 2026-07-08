import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';

export interface IInvitation {
  _id: string;
  team: {
    _id: string;
    name: string;
    description?: string;
    primarySkills?: string[];
  };
  inviter: {
    _id: string;
    name: string;
    email: string;
  };
  invitee: {
    _id: string;
    name: string;
    email: string;
    developerProfile?: {
      skills: string[];
      collaborationScore: number;
    };
  };
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  createdAt: string;
}

interface InvitationState {
  receivedInvitations: IInvitation[];
  sentInvitations: IInvitation[];
  isLoading: boolean;
  error: string | null;
}

const initialState: InvitationState = {
  receivedInvitations: [],
  sentInvitations: [],
  isLoading: false,
  error: null
};

// Async Thunks
export const fetchReceivedInvitations = createAsyncThunk(
  'invitations/fetchReceived',
  async (_, thunkAPI) => {
    try {
      const response = await api.get('/teams/invitations/received');
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch received invitations';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchSentInvitations = createAsyncThunk(
  'invitations/fetchSent',
  async (_, thunkAPI) => {
    try {
      const response = await api.get('/teams/invitations/sent');
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch sent invitations';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const sendTeamInvite = createAsyncThunk(
  'invitations/send',
  async (inviteData: { inviteeEmail: string }, thunkAPI) => {
    try {
      const response = await api.post('/teams/invitations', inviteData);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to send invitation';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const acceptTeamInvite = createAsyncThunk(
  'invitations/accept',
  async (id: string, thunkAPI) => {
    try {
      const response = await api.put(`/teams/invitations/${id}/accept`);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to accept invitation';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const rejectTeamInvite = createAsyncThunk(
  'invitations/reject',
  async (id: string, thunkAPI) => {
    try {
      await api.put(`/teams/invitations/${id}/reject`);
      return id;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to reject invitation';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const cancelTeamInvite = createAsyncThunk(
  'invitations/cancel',
  async (id: string, thunkAPI) => {
    try {
      await api.put(`/teams/invitations/${id}/cancel`);
      return id;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to cancel invitation';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const invitationSlice = createSlice({
  name: 'invitations',
  initialState,
  reducers: {
    clearInvitationError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Received
      .addCase(fetchReceivedInvitations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchReceivedInvitations.fulfilled, (state, action: PayloadAction<IInvitation[]>) => {
        state.isLoading = false;
        state.receivedInvitations = action.payload;
      })
      .addCase(fetchReceivedInvitations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch Sent
      .addCase(fetchSentInvitations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSentInvitations.fulfilled, (state, action: PayloadAction<IInvitation[]>) => {
        state.isLoading = false;
        state.sentInvitations = action.payload;
      })
      .addCase(fetchSentInvitations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Send Invite
      .addCase(sendTeamInvite.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendTeamInvite.fulfilled, (state, action: PayloadAction<IInvitation>) => {
        state.isLoading = false;
        state.sentInvitations.unshift(action.payload);
      })
      .addCase(sendTeamInvite.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Accept Invite
      .addCase(acceptTeamInvite.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(acceptTeamInvite.fulfilled, (state) => {
        state.isLoading = false;
        // User joined a team, clear received list
        state.receivedInvitations = [];
      })
      .addCase(acceptTeamInvite.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Reject Invite
      .addCase(rejectTeamInvite.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(rejectTeamInvite.fulfilled, (state, action: PayloadAction<string>) => {
        state.isLoading = false;
        state.receivedInvitations = state.receivedInvitations.filter(inv => inv._id !== action.payload);
      })
      .addCase(rejectTeamInvite.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Cancel Invite
      .addCase(cancelTeamInvite.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(cancelTeamInvite.fulfilled, (state, action: PayloadAction<string>) => {
        state.isLoading = false;
        state.sentInvitations = state.sentInvitations.map(inv => {
          if (inv._id === action.payload) {
            return { ...inv, status: 'cancelled' as const };
          }
          return inv;
        });
      })
      .addCase(cancelTeamInvite.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  }
});

export const { clearInvitationError } = invitationSlice.actions;
export default invitationSlice.reducer;
