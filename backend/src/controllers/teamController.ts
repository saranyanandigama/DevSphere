import { Response } from 'express';
import Team from '../models/Team';
import TeamInvitation from '../models/TeamInvitation';
import { AuthenticatedRequest } from '../middleware/auth';

// @desc    Create a new team
// @route   POST /api/teams
// @access  Private (Developer only)
export const createTeam = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, description, primarySkills, visibility } = req.body;

    if (!req.user || req.user.role !== 'developer') {
      res.status(403).json({ message: 'Access denied: Only developers can create teams' });
      return;
    }

    // Check if user is already a member/leader of any active team
    const inTeam = await Team.findOne({ members: req.user._id, status: 'active' });
    if (inTeam) {
      res.status(400).json({ message: 'You already belong to a team. Users cannot belong to multiple teams simultaneously.' });
      return;
    }

    // Check if team name already exists
    const nameExists = await Team.findOne({ name: { $regex: new RegExp(`^${name.trim()}$`, 'i') } });
    if (nameExists) {
      res.status(400).json({ message: 'A team with this name already exists' });
      return;
    }

    const team = await Team.create({
      name: name.trim(),
      description: description || '',
      leader: req.user._id,
      members: [req.user._id],
      primarySkills: primarySkills || [],
      visibility: visibility || 'public',
      status: 'active'
    });

    const populatedTeam = await team.populate([
      { path: 'leader', select: 'name email' },
      { path: 'members', select: 'name email developerProfile' }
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
      { path: 'leader', select: 'name email' },
      { path: 'members', select: 'name email developerProfile' }
    ]);

    if (!team) {
      res.status(404).json({ message: 'Team not found' });
      return;
    }

    // If team is private and request user is not in the team members, restrict access
    if (
      team.visibility === 'private' &&
      (!req.user || !team.members.some((member: any) => member._id.toString() === req.user?._id.toString()))
    ) {
      res.status(403).json({ message: 'Access denied: This team profile is private' });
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

    const team = await Team.findOne({ members: req.user._id, status: 'active' }).populate([
      { path: 'leader', select: 'name email' },
      { path: 'members', select: 'name email developerProfile' }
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
    const { name, description, primarySkills, visibility, status } = req.body;
    const team = await Team.findById(req.params.id);

    if (!team) {
      res.status(404).json({ message: 'Team not found' });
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
    if (primarySkills !== undefined) team.primarySkills = primarySkills;
    if (visibility !== undefined) team.visibility = visibility;
    if (status !== undefined) team.status = status;

    await team.save();

    const populatedTeam = await team.populate([
      { path: 'leader', select: 'name email' },
      { path: 'members', select: 'name email developerProfile' }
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

    // Cancel all pending invitations for this team
    await TeamInvitation.deleteMany({ team: team._id });

    // Delete team
    await Team.findByIdAndDelete(team._id);

    res.json({ message: 'Team disbanded successfully' });
  } catch (error) {
    res.status(500).json({ message: `Error disbanding team: ${(error as Error).message}` });
  }
};

// @desc    Leave active team
// @route   POST /api/teams/my-team/leave
// @access  Private (Developer only)
export const leaveTeam = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'developer') {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    const team = await Team.findOne({ members: req.user._id, status: 'active' });
    if (!team) {
      res.status(400).json({ message: 'You do not belong to an active team' });
      return;
    }

    // If user is leader, block leaving unless transferring leadership or disbanding
    if (team.leader.toString() === req.user._id.toString()) {
      if (team.members.length > 1) {
        res.status(400).json({
          message: 'Team leader cannot leave without transferring leadership. Disband the team or transfer leadership first.'
        });
        return;
      } else {
        // If leader is the only member, disband the team
        await TeamInvitation.deleteMany({ team: team._id });
        await Team.findByIdAndDelete(team._id);
        res.json({ message: 'Left and disbanded team successfully' });
        return;
      }
    }

    // Remove user from members list
    team.members = team.members.filter((memberId) => memberId.toString() !== req.user?._id.toString());
    await team.save();

    res.json({ message: 'Left team successfully' });
  } catch (error) {
    res.status(500).json({ message: `Error leaving team: ${(error as Error).message}` });
  }
};

// @desc    Remove a member from the team
// @route   POST /api/teams/:id/members/remove
// @access  Private (Team Leader only)
export const removeMember = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { userId } = req.body;
    if (!userId) {
      res.status(400).json({ message: 'User ID of the member to remove is required' });
      return;
    }

    const team = await Team.findById(req.params.id);
    if (!team) {
      res.status(404).json({ message: 'Team not found' });
      return;
    }

    // Check if user is in team members
    const isMember = team.members.some((memberId) => memberId.toString() === userId.toString());
    if (!isMember) {
      res.status(400).json({ message: 'User is not a member of this team' });
      return;
    }

    // Leader cannot remove themselves
    if (team.leader.toString() === userId.toString()) {
      res.status(400).json({ message: 'You cannot remove yourself from the team. Disband or transfer leadership first.' });
      return;
    }

    // Remove user
    team.members = team.members.filter((memberId) => memberId.toString() !== userId.toString());
    await team.save();

    const populatedTeam = await team.populate([
      { path: 'leader', select: 'name email' },
      { path: 'members', select: 'name email developerProfile' }
    ]);

    res.json({ message: 'Member removed successfully', team: populatedTeam });
  } catch (error) {
    res.status(500).json({ message: `Error removing member: ${(error as Error).message}` });
  }
};

// @desc    Transfer leadership to another team member
// @route   POST /api/teams/:id/transfer-leadership
// @access  Private (Team Leader only)
export const transferLeadership = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { newLeaderId } = req.body;
    if (!newLeaderId) {
      res.status(400).json({ message: 'New leader user ID is required' });
      return;
    }

    const team = await Team.findById(req.params.id);
    if (!team) {
      res.status(404).json({ message: 'Team not found' });
      return;
    }

    // Check if new leader is a member of the team
    const isMember = team.members.some((memberId) => memberId.toString() === newLeaderId.toString());
    if (!isMember) {
      res.status(400).json({ message: 'New leader must be a current member of the team' });
      return;
    }

    // Cannot transfer to self
    if (team.leader.toString() === newLeaderId.toString()) {
      res.status(400).json({ message: 'You are already the team leader' });
      return;
    }

    // Transfer leadership
    team.leader = newLeaderId;
    await team.save();

    const populatedTeam = await team.populate([
      { path: 'leader', select: 'name email' },
      { path: 'members', select: 'name email developerProfile' }
    ]);

    res.json({ message: 'Leadership transferred successfully', team: populatedTeam });
  } catch (error) {
    res.status(500).json({ message: `Error transferring leadership: ${(error as Error).message}` });
  }
};
