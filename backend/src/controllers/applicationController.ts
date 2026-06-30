import { Response } from 'express';
import Application from '../models/Application';
import Project from '../models/Project';
import Team from '../models/Team';
import { AuthenticatedRequest } from '../middleware/auth';

// @desc    Submit a new project application
// @route   POST /api/applications
// @access  Private (Developer only)
export const createApplication = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { projectId, proposal, relevantExperience, applicantType, teamId } = req.body;

    if (!req.user || req.user.role !== 'developer') {
      res.status(403).json({ message: 'Access denied: Only developers can apply to projects' });
      return;
    }

    if (!projectId || !proposal || !relevantExperience || !applicantType) {
      res.status(400).json({ message: 'Please provide all required fields' });
      return;
    }

    // Check if project exists and is open
    const project = await Project.findById(projectId);
    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    if (project.status !== 'open') {
      res.status(400).json({ message: 'Project is no longer open for applications' });
      return;
    }

    // Business Rules validation
    if (applicantType === 'individual') {
      // Check if developer has already applied
      const existingApp = await Application.findOne({
        project: projectId,
        applicantType: 'individual',
        applicantUser: req.user._id
      });

      if (existingApp) {
        res.status(400).json({ message: 'You have already applied to this project' });
        return;
      }
    } else if (applicantType === 'team') {
      if (!teamId) {
        res.status(400).json({ message: 'Please specify the team applying' });
        return;
      }

      // Check if team exists
      const team = await Team.findById(teamId);
      if (!team) {
        res.status(404).json({ message: 'Team not found' });
        return;
      }

      // Check if the user is a member of the team
      const isMember = team.members.some(
        (m) => m.user.toString() === req.user?._id.toString()
      );
      if (!isMember) {
        res.status(403).json({ message: 'Access denied: You are not a member of this team' });
        return;
      }

      // Check if the team has already applied
      const existingApp = await Application.findOne({
        project: projectId,
        applicantType: 'team',
        applicantTeam: teamId
      });

      if (existingApp) {
        res.status(400).json({ message: 'This team has already applied to this project' });
        return;
      }
    } else {
      res.status(400).json({ message: 'Invalid applicant type' });
      return;
    }

    const application = await Application.create({
      project: projectId,
      applicantType,
      applicantUser: applicantType === 'individual' ? req.user._id : undefined,
      applicantTeam: applicantType === 'team' ? teamId : undefined,
      proposal,
      relevantExperience,
      status: 'pending'
    });

    const populatedApp = await application.populate([
      { path: 'project', select: 'title budget deadline' },
      { path: 'applicantUser', select: 'name email developerProfile' },
      { path: 'applicantTeam', select: 'name' }
    ]);

    res.status(201).json(populatedApp);
  } catch (error) {
    res.status(500).json({ message: `Error submitting application: ${(error as Error).message}` });
  }
};

// @desc    Get applications (scoped by User role)
// @route   GET /api/applications
// @access  Private
export const getApplications = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    if (req.user.role === 'company') {
      // Find all projects posted by this client
      const myProjects = await Project.find({ client: req.user._id });
      const projectIds = myProjects.map((p) => p._id);

      // Find applications submitted for these projects
      const applications = await Application.find({ project: { $in: projectIds } })
        .populate({
          path: 'project',
          select: 'title budget deadline status client',
          populate: { path: 'client', select: 'name email' }
        })
        .populate('applicantUser', 'name email developerProfile')
        .populate('applicantTeam', 'name members')
        .sort({ createdAt: -1 });

      res.json(applications);
    } else if (req.user.role === 'developer') {
      // Find developer's team memberships
      const myTeams = await Team.find({ 'members.user': req.user._id });
      const teamIds = myTeams.map((t) => t._id);

      // Fetch applications belonging directly to the user or their teams
      const applications = await Application.find({
        $or: [
          { applicantUser: req.user._id },
          { applicantTeam: { $in: teamIds } }
        ]
      })
        .populate({
          path: 'project',
          select: 'title budget deadline status client',
          populate: { path: 'client', select: 'name email companyProfile' }
        })
        .populate('applicantUser', 'name email developerProfile')
        .populate('applicantTeam', 'name')
        .sort({ createdAt: -1 });

      res.json(applications);
    } else {
      res.status(403).json({ message: 'Access denied' });
    }
  } catch (error) {
    res.status(500).json({ message: `Error fetching applications: ${(error as Error).message}` });
  }
};

// @desc    Update application status (Accept / Reject)
// @route   PUT /api/applications/:id/status
// @access  Private (Company owner only)
export const updateApplicationStatus = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { status } = req.body;

    if (!status || !['pending', 'in-review', 'accepted', 'rejected'].includes(status)) {
      res.status(400).json({ message: 'Please provide a valid application status' });
      return;
    }

    const application = await Application.findById(req.params.id).populate('project');
    if (!application) {
      res.status(404).json({ message: 'Application not found' });
      return;
    }

    const project = application.project as any; // Cast populated field

    // Verify ownership of the project
    if (project.client.toString() !== req.user?._id.toString()) {
      res.status(403).json({
        message: 'Access denied: You do not own the project associated with this application'
      });
      return;
    }

    application.status = status;
    await application.save();

    const populatedApp = await application.populate([
      { path: 'project', select: 'title budget deadline status client' },
      { path: 'applicantUser', select: 'name email developerProfile' },
      { path: 'applicantTeam', select: 'name' }
    ]);

    res.json(populatedApp);
  } catch (error) {
    res.status(500).json({ message: `Error updating application status: ${(error as Error).message}` });
  }
};
