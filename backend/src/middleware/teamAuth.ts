import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth';
import Team from '../models/Team';

export const isTeamLeader = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const teamId = req.params.id || req.body.teamId;
    if (!teamId) {
      res.status(400).json({ message: 'Team ID is required' });
      return;
    }

    const team = await Team.findById(teamId);
    if (!team) {
      res.status(404).json({ message: 'Team not found' });
      return;
    }

    if (!req.user || team.leader.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'Access denied: Only the team leader can perform this action' });
      return;
    }

    next();
  } catch (error) {
    res.status(500).json({ message: `Authorization check failed: ${(error as Error).message}` });
  }
};
