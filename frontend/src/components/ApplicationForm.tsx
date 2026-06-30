import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { submitApplication, clearApplicationError } from '../features/applications/applicationSlice';
import { FileText, Award, AlertCircle, CheckCircle } from 'lucide-react';

interface ApplicationFormProps {
  projectId: string;
  projectTitle: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const ApplicationForm: React.FC<ApplicationFormProps> = ({
  projectId,
  projectTitle,
  onSuccess,
  onCancel
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading } = useSelector((state: RootState) => state.applications);

  const [proposal, setProposal] = useState('');
  const [relevantExperience, setRelevantExperience] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMsg(null);
    dispatch(clearApplicationError());

    if (!proposal.trim()) {
      setFormError('Please write a proposal detailing your approach.');
      return;
    }
    if (!relevantExperience.trim()) {
      setFormError('Please detail your relevant experience.');
      return;
    }

    const applicationData = {
      projectId,
      proposal,
      relevantExperience,
      applicantType: 'individual' as const
    };

    const resultAction = await dispatch(submitApplication(applicationData));
    if (submitApplication.fulfilled.match(resultAction)) {
      setSuccessMsg('Your application was submitted successfully!');
      setTimeout(() => {
        if (onSuccess) onSuccess();
      }, 1500);
    } else {
      setFormError(resultAction.payload as string || 'Failed to submit application.');
    }
  };

  return (
    <div className="glass-card p-6 md:p-8 space-y-6 w-full max-w-2xl mx-auto">
      <div>
        <h3 className="text-xl font-bold text-slate-100">Apply for Project</h3>
        <p className="text-sm text-slate-400 mt-1">
          Submitting proposal for: <span className="text-primary-400 font-semibold">{projectTitle}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Proposal / Approach */}
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Proposal (Approach & Milestones)
          </label>
          <div className="relative">
            <FileText className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
            <textarea
              value={proposal}
              onChange={(e) => setProposal(e.target.value)}
              rows={4}
              placeholder="Outline how you will execute this project, deliverable stages, and why you are a good fit..."
              className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Relevant Experience */}
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Relevant Experience
          </label>
          <div className="relative">
            <Award className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
            <textarea
              value={relevantExperience}
              onChange={(e) => setRelevantExperience(e.target.value)}
              rows={3}
              placeholder="Briefly describe previous systems, websites, or applications you have built that are similar to this scope..."
              className="block w-full rounded-xl border border-dark-700 bg-dark-900 py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-primary-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Feedback Messages */}
        {formError && (
          <div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-xs font-medium text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-center gap-2 rounded-xl bg-accent-500/10 border border-accent-500/20 p-4 text-xs font-medium text-accent-400">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4 pt-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 rounded-xl border border-dark-700 bg-dark-900 py-3 text-sm font-semibold hover:bg-dark-800 text-slate-300 transition"
              disabled={isLoading}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="flex-1 rounded-xl bg-primary-600 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? 'Submitting...' : 'Submit Application'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ApplicationForm;
