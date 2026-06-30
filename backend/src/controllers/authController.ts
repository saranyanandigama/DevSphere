import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { AuthenticatedRequest } from '../middleware/auth';

const generateToken = (id: string): string => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d'
  });
};

// @desc    Register a new Developer
// @route   POST /api/auth/register/developer
// @access  Public
export const registerDeveloper = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, skills, githubProfile, linkedinProfile, portfolioUrl } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ message: 'Please provide all required fields' });
      return;
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400).json({ message: 'User already exists with this email' });
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create developer user
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: 'developer',
      developerProfile: {
        skills: skills || [],
        githubProfile: githubProfile || '',
        linkedinProfile: linkedinProfile || '',
        portfolioUrl: portfolioUrl || '',
        availability: true,
        collaborationScore: 100
      }
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken((user._id as any).toString())
    });
  } catch (error) {
    res.status(500).json({ message: `Registration error: ${(error as Error).message}` });
  }
};

// @desc    Register a new Company/Client
// @route   POST /api/auth/register/company
// @access  Public
export const registerCompany = async (req: Request, res: Response): Promise<void> => {
  try {
    const { companyName, email, password, description, website } = req.body;

    if (!companyName || !email || !password) {
      res.status(400).json({ message: 'Please provide all required fields' });
      return;
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400).json({ message: 'User already exists with this email' });
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create company user
    const user = await User.create({
      name: companyName, // Using core name field for unified mapping
      email,
      passwordHash,
      role: 'company',
      companyProfile: {
        description: description || '',
        website: website || ''
      }
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken((user._id as any).toString())
    });
  } catch (error) {
    res.status(500).json({ message: `Registration error: ${(error as Error).message}` });
  }
};

// @desc    Authenticate User & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'Please provide email and password' });
      return;
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken((user._id as any).toString())
    });
  } catch (error) {
    res.status(500).json({ message: `Login error: ${(error as Error).message}` });
  }
};

// @desc    Get current logged in user details
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: 'User context not found' });
    return;
  }
  res.json(req.user);
};
