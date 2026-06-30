import { Response } from 'express';
import Project from '../models/Project';
import { AuthenticatedRequest } from '../middleware/auth';

// @desc    Get all projects (with filtering, search, and scoping)
// @route   GET /api/projects
// @access  Private
export const getProjects = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { skills, minBudget, maxBudget, category, status, search, myProjects } = req.query;
    const query: any = {};

    // Scope to client's own projects if requested
    if (myProjects === 'true' && req.user && req.user.role === 'company') {
      query.client = req.user._id;
    }

    // Filter by project status (default to 'open' for general listing if not specified)
    if (status) {
      query.status = status;
    } else if (myProjects !== 'true') {
      query.status = 'open';
    }

    if (category) {
      query.category = category;
    }

    // Filter by budget range
    if (minBudget || maxBudget) {
      query.budget = {};
      if (minBudget) query.budget.$gte = Number(minBudget);
      if (maxBudget) query.budget.$lte = Number(maxBudget);
    }

    // Filter by skills matching (case-insensitive checks)
    if (skills) {
      const skillsList = (skills as string)
        .split(',')
        .map((s) => new RegExp(`^${s.trim()}$`, 'i'));
      query.requiredSkills = { $in: skillsList };
    }

    // Text search filter
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const projects = await Project.find(query)
      .populate('client', 'name email companyProfile')
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: `Error fetching projects: ${(error as Error).message}` });
  }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Private
export const getProjectById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const project = await Project.findById(req.params.id).populate(
      'client',
      'name email companyProfile'
    );

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: `Error fetching project: ${(error as Error).message}` });
  }
};

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private (Company only)
export const createProject = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      title,
      description,
      budget,
      duration,
      requiredSkills,
      category,
      deadline,
      teamSizeRequired
    } = req.body;

    if (!req.user || req.user.role !== 'company') {
      res.status(403).json({ message: 'Access denied: Only clients can create projects' });
      return;
    }

    if (!title || !description || !budget || !duration || !requiredSkills || !category || !deadline) {
      res.status(400).json({ message: 'Please provide all required fields' });
      return;
    }

    const project = await Project.create({
      title,
      description,
      budget,
      duration,
      requiredSkills,
      category,
      deadline,
      teamSizeRequired: teamSizeRequired || 1,
      client: req.user._id,
      status: 'open'
    });

    const populatedProject = await project.populate('client', 'name email companyProfile');
    res.status(201).json(populatedProject);
  } catch (error) {
    res.status(500).json({ message: `Error creating project: ${(error as Error).message}` });
  }
};

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private (Company owner only)
export const updateProject = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    // Verify ownership
    if (project.client.toString() !== req.user?._id.toString()) {
      res.status(403).json({ message: 'Access denied: You do not own this project' });
      return;
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('client', 'name email companyProfile');

    res.json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: `Error updating project: ${(error as Error).message}` });
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private (Company owner only)
export const deleteProject = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    // Verify ownership
    if (project.client.toString() !== req.user?._id.toString()) {
      res.status(403).json({ message: 'Access denied: You do not own this project' });
      return;
    }

    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: `Error deleting project: ${(error as Error).message}` });
  }
};
