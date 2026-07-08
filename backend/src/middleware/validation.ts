import { Request, Response, NextFunction } from 'express';

export const validateCreateTeam = (req: Request, res: Response, next: NextFunction): void => {
  const { name, primarySkills } = req.body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    res.status(400).json({ message: 'A valid team name is required' });
    return;
  }

  if (primarySkills !== undefined && !Array.isArray(primarySkills)) {
    res.status(400).json({ message: 'primarySkills must be an array of strings' });
    return;
  }

  next();
};

export const validateUpdateTeam = (req: Request, res: Response, next: NextFunction): void => {
  const { name, primarySkills, visibility, status } = req.body;

  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    res.status(400).json({ message: 'A valid team name is required if provided' });
    return;
  }

  if (primarySkills !== undefined && !Array.isArray(primarySkills)) {
    res.status(400).json({ message: 'primarySkills must be an array of strings' });
    return;
  }

  if (visibility !== undefined && !['public', 'private'].includes(visibility)) {
    res.status(400).json({ message: 'visibility must be either public or private' });
    return;
  }

  if (status !== undefined && !['active', 'inactive'].includes(status)) {
    res.status(400).json({ message: 'status must be either active or inactive' });
    return;
  }

  next();
};

export const validateSendInvitation = (req: Request, res: Response, next: NextFunction): void => {
  const { inviteeEmail } = req.body;

  if (!inviteeEmail || typeof inviteeEmail !== 'string' || !inviteeEmail.trim()) {
    res.status(400).json({ message: 'inviteeEmail is required' });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(inviteeEmail.trim())) {
    res.status(400).json({ message: 'Please provide a valid email address' });
    return;
  }

  next();
};
