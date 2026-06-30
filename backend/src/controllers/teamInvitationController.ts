import { Response } from 'express';
import TeamInvitation from '../models/TeamInvitation';
import Team from '../models/Team';
import User from '../models/User';
import { AuthenticatedRequest } from '../middleware/auth';

// @desc    Send a team invitation
// @route   POST /api/teams/invitations
// @access  Private (Team Leader/Creator only)
export const sendInvitation = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { inviteeEmail } = req.body;

    if (!req.user || req.user.role !== 'developer') {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    if (!inviteeEmail || !inviteeEmail.trim()) {
      res.status(400).json({ message: 'Please provide the developer\'s email' });
      return;
    }

    // Verify logged in user is a team leader
    const team = await Team.findOne({ creator: req.user._id });
    if (!team) {
      res.status(403).json({ message: 'Access denied: Only team leaders can invite members' });
      return;
    }

    // Find invitee user
    const invitee = await User.findOne({ email: inviteeEmail.trim().toLowerCase(), role: 'developer' });
    if (!invitee) {
      res.status(404).json({ message: 'Developer not found with this email' });
      return;
    }

    // Prevent inviting self
    if (invitee._id.toString() === req.user._id.toString()) {
      res.status(400).json({ message: 'You cannot invite yourself to the team' });
      return;
    }

    // Check if invitee already belongs to any team
    const inviteeInTeam = await Team.findOne({ 'members.user': invitee._id });
    if (inviteeInTeam) {
      res.status(400).json({ message: 'This developer already belongs to a team' });
      return;
    }

    // Check if invitee is already in the team's member list (redundancy check)
    const alreadyMember = team.members.some(m => m.user.toString() === invitee._id.toString());
    if (alreadyMember) {
      res.status(400).json({ message: 'This developer is already a member of your team' });
      return;
    }

    // Check if there is already a pending invitation from this team to this user
    const pendingInv = await TeamInvitation.findOne({
      team: team._id,
      invitee: invitee._id,
      status: 'pending'
    });
    if (pendingInv) {
      res.status(400).json({ message: 'An invitation has already been sent to this developer' });
      return;
    }

    const invitation = await TeamInvitation.create({
      team: team._id,
      inviter: req.user._id,
      invitee: invitee._id,
      status: 'pending'
    });

    const populatedInv = await invitation.populate([
      { path: 'team', select: 'name' },
      { path: 'invitee', select: 'name email developerProfile' }
    ]);

    res.status(201).json(populatedInv);
  } catch (error) {
    res.status(500).json({ message: `Error sending invitation: ${(error as Error).message}` });
  }
};

// @desc    Get pending invitations received by the logged in user
// @route   GET /api/teams/invitations/received
// @access  Private (Developer only)
export const getReceivedInvitations = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'developer') {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    const invitations = await TeamInvitation.find({
      invitee: req.user._id,
      status: 'pending'
    }).populate([
      { path: 'team', select: 'name description skills' },
      { path: 'inviter', select: 'name email' }
    ]).sort({ createdAt: -1 });

    res.json(invitations);
  } catch (error) {
    res.status(500).json({ message: `Error fetching received invitations: ${(error as Error).message}` });
  }
};

// @desc    Get invitations sent by team leader
// @route   GET /api/teams/invitations/sent
// @access  Private (Team Leader/Creator only)
export const getSentInvitations = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'developer') {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    const invitations = await TeamInvitation.find({
      inviter: req.user._id
    }).populate([
      { path: 'invitee', select: 'name email developerProfile' }
    ]).sort({ createdAt: -1 });

    res.json(invitations);
  } catch (error) {
    res.status(500).json({ message: `Error fetching sent invitations: ${(error as Error).message}` });
  }
};

// @desc    Accept a team invitation
// @route   PUT /api/teams/invitations/:id/accept
// @access  Private (Developer invitee only)
export const acceptInvitation = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'developer') {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    const invitation = await TeamInvitation.findById(req.params.id);
    if (!invitation) {
      res.status(404).json({ message: 'Invitation not found' });
      return;
    }

    if (invitation.status !== 'pending') {
      res.status(400).json({ message: `Invitation is no longer pending. Status: ${invitation.status}` });
      return;
    }

    if (invitation.invitee.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'Access denied: You are not the recipient of this invitation' });
      return;
    }

    // Verify invitee is not already in any team
    const inTeam = await Team.findOne({ 'members.user': req.user._id });
    if (inTeam) {
      res.status(400).json({ message: 'You already belong to a team. Leave your current team first.' });
      return;
    }

    const team = await Team.findById(invitation.team);
    if (!team) {
      res.status(404).json({ message: 'Team no longer exists' });
      invitation.status = 'cancelled';
      await invitation.save();
      return;
    }

    // Add user to the team members list
    team.members.push({ user: req.user._id, role: 'member' });
    await team.save();

    // Accept invitation
    invitation.status = 'accepted';
    await invitation.save();

    // Reject all other pending invitations for this user
    await TeamInvitation.updateMany(
      { invitee: req.user._id, status: 'pending', _id: { $ne: invitation._id } },
      { status: 'rejected' }
    );

    res.json({ message: 'Joined team successfully', team });
  } catch (error) {
    res.status(500).json({ message: `Error accepting invitation: ${(error as Error).message}` });
  }
};

// @desc    Reject a team invitation
// @route   PUT /api/teams/invitations/:id/reject
// @access  Private (Developer invitee only)
export const rejectInvitation = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'developer') {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    const invitation = await TeamInvitation.findById(req.params.id);
    if (!invitation) {
      res.status(404).json({ message: 'Invitation not found' });
      return;
    }

    if (invitation.status !== 'pending') {
      res.status(400).json({ message: 'Invitation is no longer pending' });
      return;
    }

    if (invitation.invitee.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'Access denied: You are not the recipient of this invitation' });
      return;
    }

    invitation.status = 'rejected';
    await invitation.save();

    res.json({ message: 'Invitation rejected successfully' });
  } catch (error) {
    res.status(500).json({ message: `Error rejecting invitation: ${(error as Error).message}` });
  }
};

// @desc    Cancel a team invitation (sent by leader)
// @route   PUT /api/teams/invitations/:id/cancel
// @access  Private (Team Leader/Creator only)
export const cancelInvitation = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'developer') {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    const invitation = await TeamInvitation.findById(req.params.id);
    if (!invitation) {
      res.status(404).json({ message: 'Invitation not found' });
      return;
    }

    if (invitation.status !== 'pending') {
      res.status(400).json({ message: 'Invitation is no longer pending' });
      return;
    }

    if (invitation.inviter.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'Access denied: Only the team leader who sent the invitation can cancel it' });
      return;
    }

    invitation.status = 'cancelled';
    await invitation.save();

    res.json({ message: 'Invitation cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: `Error cancelling invitation: ${(error as Error).message}` });
  }
};
