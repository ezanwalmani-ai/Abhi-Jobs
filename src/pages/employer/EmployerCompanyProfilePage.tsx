import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Building2, ShieldCheck, MapPin, Globe, Users, Edit3, Save } from 'lucide-react';

interface EmployerCompanyProfilePageProps {
  navigate: (route: string) => void;
}

function toSafeWebsiteUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) return `https://${trimmed}`;
  return null;
}

export const EmployerCompanyProfilePage: React.FC<EmployerCompanyProfilePageProps> = ({ navigate }) => {
  const { currentEmployer, updateEmployerProfile, showToast } = useApp();

  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    companyName: currentEmployer?.companyName || '',
    industry: currentEmployer?.industry || '',
    location: currentEmployer?.location || '',
    website: currentEmployer?.website || '',
    companySize: currentEmployer?.companySize || '',
    about: currentEmployer?.about || '',
  });

  useEffect(() => {
    if (!editing && currentEmployer) {
      setFormData({
        companyName: currentEmployer.companyName || '',
        industry: currentEmployer.industry || '',
        location: currentEmployer.location || '',
        website: currentEmployer.website || '',
        companySize: currentEmployer.companySize || '',
        about: currentEmployer.about || '',
      });
    }
  }, [currentEmployer, editing]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyName.trim()) {
      showToast('error', 'Company Name Required', 'Please enter your organization name.');
      return;
    }
    updateEmployerProfile({
      companyName: formData.companyName.trim(),
      industry: formData.industry.trim(),
      location: formData.location.trim(),
      website: formData.website.trim(),
      companySize: formData.companySize.trim(),
      about: formData.about.trim(),
    });
    setEditing(false);
  };

  const safeWebsiteUrl = toSafeWebsiteUrl(formData.website);
  const isVerified = currentEmployer?.verificationStatus === 'verified' || currentEmployer?.verified;

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 text-xs font-semibold mb-2">
              <Building2 className="w-3.5 h-3.5 text-slate-700" />
              <span>Employer Journey</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Company Profile
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Public company information, recruiter branding, and verified employer status.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setEditing(!editing)}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-700 text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Edit3 className="w-4 h-4" />
            <span>{editing ? 'Cancel Editing' : 'Edit Company Info'}</span>
          </button>
        </div>

        {/* Company Card / Form */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-16 h-16 rounded-2xl bg-[#0B43E6] text-white flex items-center justify-center font-bold text-2xl shadow-sm shrink-0">
                {(formData.companyName.trim().charAt(0) || 'C').toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900 truncate">
                    {formData.companyName || 'Your Company Name'}
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      isVerified
                        ? 'bg-[#EEF3FF] text-[#0B43E6] border-[#C2D4FF]'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {isVerified ? 'Verified Employer' : 'Verification Pending'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{formData.industry || 'Industry not specified'}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/companies')}
              className="text-xs text-[#0B43E6] font-semibold hover:underline cursor-pointer shrink-0"
            >
              View in Directory &rarr;
            </button>
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Company Name</label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    required
                    className="w-full mt-1 px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm bg-slate-50 rounded-xl border border-slate-200 focus:outline-hidden focus:border-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Industry</label>
                  <input
                    type="text"
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    placeholder="e.g. Information Technology, FinTech"
                    className="w-full mt-1 px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm bg-slate-50 rounded-xl border border-slate-200 focus:outline-hidden focus:border-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Location</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Bengaluru, India"
                    className="w-full mt-1 px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm bg-slate-50 rounded-xl border border-slate-200 focus:outline-hidden focus:border-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Company Size</label>
                  <select
                    value={formData.companySize}
                    onChange={(e) => setFormData({ ...formData, companySize: e.target.value })}
                    className="w-full mt-1 px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm bg-slate-50 rounded-xl border border-slate-200 focus:outline-hidden focus:border-slate-800 cursor-pointer"
                  >
                    <option value="">Select company size</option>
                    <option value="1-10 employees">1-10 employees</option>
                    <option value="11-50 employees">11-50 employees</option>
                    <option value="51-200 employees">51-200 employees</option>
                    <option value="201-500 employees">201-500 employees</option>
                    <option value="501-1000 employees">501-1000 employees</option>
                    <option value="1000+ employees">1000+ employees</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Website</label>
                  <input
                    type="text"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="https://yourcompany.com"
                    className="w-full mt-1 px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm bg-slate-50 rounded-xl border border-slate-200 focus:outline-hidden focus:border-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">About Company</label>
                <textarea
                  rows={4}
                  value={formData.about}
                  onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                  placeholder="Share your company mission, team culture, and what makes it great to work with you..."
                  className="w-full mt-1 p-3 text-xs sm:text-sm bg-slate-50 rounded-xl border border-slate-200 focus:outline-hidden focus:border-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2.5 min-h-[42px] rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 min-h-[42px] rounded-xl bg-[#0B43E6] hover:bg-[#0A2A73] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">Location</span>
                  <p className="text-xs sm:text-sm font-bold text-slate-800 mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="truncate">{formData.location || 'Not set'}</span>
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">Company Size</span>
                  <p className="text-xs sm:text-sm font-bold text-slate-800 mt-1 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="truncate">{formData.companySize || 'Not set'}</span>
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">Website</span>
                  {safeWebsiteUrl ? (
                    <a
                      href={safeWebsiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs sm:text-sm font-bold text-[#0B43E6] mt-1 flex items-center gap-1.5 hover:underline"
                    >
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                      <span>Visit Website</span>
                    </a>
                  ) : (
                    <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                      <span>Not provided</span>
                    </p>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Company Overview</h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  {formData.about || 'Add an overview of your organization so candidates can learn about your culture and mission.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
