import { Response } from 'express';
import Team from '../models/Team';
import TeamInvitation from '../models/TeamInvitation';
import { AuthenticatedRequest } from '../middleware/auth';

// @desc    Create a new team
// @route   POST /api/teams
// @access  Private (Developer only)
export const createTeam = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, description, skills, portfolioProjects } = req.body;

    if (!req.user || req.user.role !== 'developer') {
      res.status(403).json({ message: 'Access denied: Only developers can create teams' });
      return;
    }

    if (!name || !name.trim()) {
      res.status(400).json({ message: 'Please provide a team name' });
      return;
    }

    // Check if team name already exists
    const nameExists = await Team.findOne({ name: { $regex: new RegExp(`^${name.trim()}$`, 'i') } });
    if (nameExists) {
      res.status(400).json({ message: 'A team with this name already exists' });
      return;
    }

    // Check if user is already a member/leader of any team
    const inTeam = await Team.findOne({ 'members.user': req.user._id });
    if (inTeam) {
      res.status(400).json({ message: 'You already belong to a team. Users cannot belong to multiple teams simultaneously.' });
      return;
    }

    const team = await Team.create({
      name: name.trim(),
      description: description || '',
      skills: skills || [],
      portfolioProjects: portfolioProjects || [],
      creator: req.user._id,
      members: [{ user: req.user._id, role: 'leader' }],
      status: 'active'
    });

    const populatedTeam = await team.populate([
      { path: 'creator', select: 'name email' },
      { path: 'members.user', select: 'name email developerProfile' }
    ]);

    res.status(201).json(populatedTeam);
  } catch (error) {
    res.status(500).json({ message: `Error creating team: ${(error as Error).message}` });
  }
};

// @desc    Get team by ID (View team profile)
// @route   GET /api/teams/:id
// @access  Private
export const getTeamById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const team = await Team.findById(req.params.id).populate([
      { path: 'creator', select: 'name email' },
      { path: 'members.user', select: 'name email developerProfile' }
    ]);

    if (!team) {
      res.status(404).json({ message: 'Team not found' });
      return;
    }

    res.json(team);
  } catch (error) {
    res.status(500).json({ message: `Error fetching team: ${(error as Error).message}` });
  }
};

// @desc    Get logged in user's team
// @route   GET /api/teams/my-team
// @access  Private (Developer only)
export const getMyTeam = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'developer') {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    const team = await Team.findOne({ 'members.user': req.user._id }).populate([
      { path: 'creator', select: 'name email' },
      { path: 'members.user', select: 'name email developerProfile' }
    ]);

    if (!team) {
      res.status(404).json({ message: 'You do not belong to any team' });
      return;
    }

    res.json(team);
  } catch (error) {
    res.status(500).json({ message: `Error fetching user team: ${(error as Error).message}` });
  }
};

// @desc    Update team details
// @route   PUT /api/teams/:id
// @access  Private (Team Leader/Creator only)
export const updateTeam = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, description, skills, portfolioProjects, status } = req.body;
    const team = await Team.findById(req.params.id);

    if (!team) {
      res.status(404).json({ message: 'Team not found' });
      return;
    }

    // Only the creator (Team Leader) can update the team
    if (team.creator.toString() !== req.user?._id.toString()) {
      res.status(403).json({ message: 'Access denied: Only the team leader can update team settings' });
      return;
    }

    // If changing name, check uniqueness
    if (name && name.trim().toLowerCase() !== team.name.toLowerCase()) {
      const nameExists = await Team.findOne({ name: { $regex: new RegExp(`^${name.trim()}$`, 'i') } });
      if (nameExists) {
        res.status(400).json({ message: 'A team with this name already exists' });
        return;
      }
      team.name = name.trim();
    }

    if (description !== undefined) team.description = description;
    if (skills !== undefined) team.skills = skills;
    if (portfolioProjects !== undefined) team.portfolioProjects = portfolioProjects;
    if (status !== undefined) team.status = status;

    await team.save();

    const populatedTeam = await team.populate([
      { path: 'creator', select: 'name email' },
      { path: 'members.user', select: 'name email developerProfile' }
    ]);

    res.json(populatedTeam);
  } catch (error) {
    res.status(500).json({ message: `Error updating team: ${(error as Error).message}` });
  }
};

// @desc    Delete/Disband team
// @route   DELETE /api/teams/:id
// @access  Private (Team Leader/Creator only)
export const deleteTeam = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      res.status(404).json({ message: 'Team not found' });
      return;
    }

    // Only the creator (Team Leader) can delete/disband
    if (team.creator.toString() !== req.user?._id.toString()) {
      res.status(403).json({ message: 'Access denied: Only the team leader can disband the team' });
      return;
    }

    // Cancel all pending invitations for this team
    await TeamInvitation.deleteMany({ team: team._id });

    // Delete team
    await Team.findByIdAndDelete(team._id);

    res.json({ message: 'Team disbanded successfully' });
  } catch (error) {
    res.status(500).json({ message: `Error disbanding team: ${(error as Error).message}` });
  }
};
