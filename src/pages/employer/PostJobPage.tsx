import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Plus,
  Trash2,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';

interface PostJobPageProps {
  navigate: (route: string) => void;
}

export const PostJobPage: React.FC<PostJobPageProps> = ({ navigate }) => {
  const { createJob, currentEmployer, currentUser, showToast } = useApp();

  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState(currentEmployer?.companyName || currentEmployer?.name || '');
  const [department, setDepartment] = useState('Engineering');
  const [industry, setIndustry] = useState(currentEmployer?.industry || 'Technology & Software');
  const [location, setLocation] = useState(currentEmployer?.location || 'Remote');
  const [workMode, setWorkMode] = useState<'Remote' | 'Hybrid' | 'On-site'>('Hybrid');
  const [employmentType, setEmploymentType] = useState<'Full-time' | 'Part-time' | 'Contract' | 'Internship'>('Full-time');
  const [experienceLevel, setExperienceLevel] = useState<'Fresher' | 'Junior' | 'Mid' | 'Senior' | 'Lead'>('Mid');
  const [minExpYears, setMinExpYears] = useState(2);
  const [salaryMin, setSalaryMin] = useState(600000);
  const [salaryMax, setSalaryMax] = useState(1200000);
  const [salaryCurrency, setSalaryCurrency] = useState<'INR' | 'USD'>('INR');
  const [overview, setOverview] = useState('');
  const [deadline, setDeadline] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Sync defaults once employer profile hydrates asynchronously
  useEffect(() => {
    if (currentEmployer) {
      setCompanyName((prev) => prev || currentEmployer.companyName || currentEmployer.name || '');
      setIndustry((prev) => (prev === 'Technology & Software' && currentEmployer.industry ? currentEmployer.industry : prev));
      setLocation((prev) => (prev === 'Remote' && currentEmployer.location ? currentEmployer.location : prev));
    }
  }, [currentEmployer]);

  // Dynamic responsibilities
  const [responsibilities, setResponsibilities] = useState<string[]>([
    'Design and implement scalable production features and core workflows.',
    'Collaborate closely with cross-functional teams to deliver measurable impact.',
  ]);
  const [newResp, setNewResp] = useState('');

  // Dynamic requirements
  const [requirements, setRequirements] = useState<string[]>([
    'Strong analytical problem-solving and communication skills.',
    'Proven ability to execute reliably in fast-moving environments.',
  ]);
  const [newReq, setNewReq] = useState('');

  // Skills
  const [skills, setSkills] = useState<string[]>(['React', 'TypeScript', 'Node.js']);
  const [newSkill, setNewSkill] = useState('');

  const handleAddResp = () => {
    if (!newResp.trim()) return;
    setResponsibilities([...responsibilities, newResp.trim()]);
    setNewResp('');
  };

  const handleAddReq = () => {
    if (!newReq.trim()) return;
    setRequirements([...requirements, newReq.trim()]);
    setNewReq('');
  };

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) return;
    setSkills([...skills, trimmed]);
    setNewSkill('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !overview.trim()) {
      showToast('error', 'Validation Error', 'Please complete the job title and overview.');
      return;
    }
    if (salaryMin < 0 || salaryMax < 0 || (salaryMax > 0 && salaryMin > salaryMax)) {
      showToast('error', 'Invalid Compensation', 'Minimum salary cannot exceed maximum salary.');
      return;
    }
    const finalCompanyName =
      companyName.trim() || currentEmployer?.companyName || currentEmployer?.name || 'ABHI JOBS Partner Company';
    if (!agreedToTerms) {
      showToast('error', 'Terms Required', 'Please accept the Terms & Conditions and Privacy Policy.');
      return;
    }

    const newJob = {
      title: title.trim(),
      employerId: currentEmployer?.id || currentUser?.id || 'emp-user',
      companyName: finalCompanyName,
      companyLogo: currentEmployer?.logo || '',
      department: department.trim() || 'General',
      industry: industry.trim() || 'Technology & Software',
      location: location.trim() || 'Remote',
      workMode,
      employmentType,
      experienceLevel,
      minExperienceYears: Math.max(0, Number(minExpYears) || 0),
      salary: {
        min: Math.max(0, Number(salaryMin) || 0),
        max: Math.max(0, Number(salaryMax) || 0),
        currency: salaryCurrency,
        period: 'yearly' as const,
      },
      overview: overview.trim(),
      responsibilities:
        responsibilities.length > 0 ? responsibilities : ['Fulfill core responsibilities as assigned.'],
      requirements: requirements.length > 0 ? requirements : ['Relevant qualifications and experience.'],
      preferredSkills: skills,
      benefits: ['Competitive Compensation', 'Skill Development', 'Career Growth'],
      deadline: deadline || '',
      featured: false,
      status: 'published' as const,
    };

    createJob(newJob);
    navigate('/employer/jobs');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <button
          type="button"
          onClick={() => navigate('/employer/dashboard')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Employer Hub</span>
        </button>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200/90 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-5">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Post a Job Opening</h1>
            <p className="text-xs text-slate-500 mt-1">
              Publish a verified opening to attract skill-accredited talent on the ABHI JOBS platform.
            </p>
          </div>

          {/* Basic info */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700">Job Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Lead Frontend Architect, DevOps Engineer..."
                  className="w-full text-xs p-3 min-h-[44px] rounded-xl border border-slate-200 mt-1 focus:border-[#102B4E] focus:outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Hiring Company Name</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Your Organization Name"
                  className="w-full text-xs p-3 min-h-[44px] rounded-xl border border-slate-200 mt-1 focus:border-[#102B4E] focus:outline-hidden"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700">Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full text-xs p-3 min-h-[44px] rounded-xl border border-slate-200 mt-1 focus:border-[#102B4E] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Industry</label>
                <input
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full text-xs p-3 min-h-[44px] rounded-xl border border-slate-200 mt-1 focus:border-[#102B4E] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full text-xs p-3 min-h-[44px] rounded-xl border border-slate-200 mt-1 focus:border-[#102B4E] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Work Mode</label>
                <select
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as any)}
                  className="w-full text-xs p-3 min-h-[44px] rounded-xl border border-slate-200 mt-1 focus:border-[#102B4E] focus:outline-hidden bg-white cursor-pointer"
                >
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Employment Type</label>
                <select
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value as any)}
                  className="w-full text-xs p-3 min-h-[44px] rounded-xl border border-slate-200 mt-1 focus:border-[#102B4E] focus:outline-hidden bg-white cursor-pointer"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Experience Level</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as any)}
                  className="w-full text-xs p-3 min-h-[44px] rounded-xl border border-slate-200 mt-1 focus:border-[#102B4E] focus:outline-hidden bg-white cursor-pointer"
                >
                  <option value="Fresher">Fresher</option>
                  <option value="Junior">Junior</option>
                  <option value="Mid">Mid-Level</option>
                  <option value="Senior">Senior</option>
                  <option value="Lead">Lead</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Minimum Experience (Years)</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={minExpYears}
                  onChange={(e) => setMinExpYears(Number(e.target.value))}
                  className="w-full text-xs p-3 min-h-[44px] rounded-xl border border-slate-200 mt-1 focus:border-[#102B4E] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Application Deadline (Optional)</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full text-xs p-3 min-h-[44px] rounded-xl border border-slate-200 mt-1 focus:border-[#102B4E] focus:outline-hidden"
                />
              </div>
            </div>

            {/* Compensation */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700">Min Salary (Annual)</label>
                <input
                  type="number"
                  min={0}
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(Number(e.target.value))}
                  className="w-full text-xs p-2.5 min-h-[44px] rounded-xl border border-slate-200 mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Max Salary (Annual)</label>
                <input
                  type="number"
                  min={0}
                  value={salaryMax}
                  onChange={(e) => setSalaryMax(Number(e.target.value))}
                  className="w-full text-xs p-2.5 min-h-[44px] rounded-xl border border-slate-200 mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Currency</label>
                <select
                  value={salaryCurrency}
                  onChange={(e) => setSalaryCurrency(e.target.value as any)}
                  className="w-full text-xs p-2.5 min-h-[44px] rounded-xl border border-slate-200 mt-1 bg-white cursor-pointer"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Role Overview / Summary</label>
              <textarea
                value={overview}
                onChange={(e) => setOverview(e.target.value)}
                rows={3}
                placeholder="Describe the mission, impact, and core charter of this position..."
                className="w-full text-xs p-3 rounded-xl border border-slate-200 mt-1 focus:border-[#102B4E] focus:outline-hidden"
                required
              />
            </div>
          </div>

          {/* Responsibilities */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <label className="text-xs font-semibold text-slate-700">Key Responsibilities</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newResp}
                onChange={(e) => setNewResp(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddResp();
                  }
                }}
                placeholder="Add a responsibility..."
                className="text-xs p-2.5 min-h-[44px] rounded-xl border border-slate-200 flex-1"
              />
              <button
                type="button"
                onClick={handleAddResp}
                className="px-4 py-2.5 min-h-[44px] bg-slate-900 text-white rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
            <ul className="space-y-1.5">
              {responsibilities.map((item, idx) => (
                <li
                  key={`${item}-${idx}`}
                  className="flex items-center justify-between gap-2 text-xs text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/70"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => setResponsibilities(responsibilities.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-red-600 p-1 cursor-pointer shrink-0"
                    aria-label="Remove responsibility"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Requirements */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <label className="text-xs font-semibold text-slate-700">Candidate Requirements</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newReq}
                onChange={(e) => setNewReq(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddReq();
                  }
                }}
                placeholder="Add a requirement..."
                className="text-xs p-2.5 min-h-[44px] rounded-xl border border-slate-200 flex-1"
              />
              <button
                type="button"
                onClick={handleAddReq}
                className="px-4 py-2.5 min-h-[44px] bg-slate-900 text-white rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
            <ul className="space-y-1.5">
              {requirements.map((item, idx) => (
                <li
                  key={`${item}-${idx}`}
                  className="flex items-center justify-between gap-2 text-xs text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/70"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => setRequirements(requirements.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-red-600 p-1 cursor-pointer shrink-0"
                    aria-label="Remove requirement"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Skills */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <label className="text-xs font-semibold text-slate-700">Required Skills &amp; Competencies</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add skill (e.g. Next.js, Redux, Docker)..."
                className="text-xs p-2.5 min-h-[44px] rounded-xl border border-slate-200 flex-1"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-4 py-2.5 min-h-[44px] bg-slate-900 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {skills.map((s) => (
                <span
                  key={s}
                  className="px-2.5 py-1 rounded-lg bg-[#F1F5FA] text-[#102B4E] border border-[#D4DCE6] text-xs font-semibold flex items-center gap-1.5"
                >
                  <span>{s}</span>
                  <button
                    type="button"
                    onClick={() => setSkills(skills.filter((sk) => sk !== s))}
                    className="hover:text-red-600 text-slate-400 text-xs cursor-pointer"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Consent Checkbox */}
          <div className="pt-4 border-t border-slate-100">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 select-none">
              <input
                type="checkbox"
                id="post-job-consent-checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                required
                className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#102B4E] focus:ring-[#102B4E] cursor-pointer accent-[#102B4E] shrink-0"
              />
              <span className="leading-snug">
                I agree to ABHI JOBS&apos;s{' '}
                <button
                  type="button"
                  onClick={() => navigate('/terms-and-conditions')}
                  className="text-[#102B4E] font-semibold underline hover:text-[#102B4E] cursor-pointer inline"
                >
                  Terms &amp; Conditions
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => navigate('/privacy')}
                  className="text-[#102B4E] font-semibold underline hover:text-[#102B4E] cursor-pointer inline"
                >
                  Privacy Policy
                </button>
                .
              </span>
            </label>
          </div>

          {/* Submit */}
          <div className="pt-4 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/employer/dashboard')}
              className="px-5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 min-h-[44px] rounded-xl bg-[#F47A24] hover:bg-[#DE6816] text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Publish Verified Opening</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
