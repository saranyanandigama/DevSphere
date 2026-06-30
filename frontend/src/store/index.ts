import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import projectReducer from '../features/projects/projectSlice';
import applicationReducer from '../features/applications/applicationSlice';
import teamReducer from '../features/teams/teamSlice';
import invitationReducer from '../features/teams/invitationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    projects: projectReducer,
    applications: applicationReducer,
    teams: teamReducer,
    invitations: invitationReducer
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type GetState = typeof store.getState;
export type StoreType = typeof store;
