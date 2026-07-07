import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/Toast';

const Profile = () => {
  const { user, updateProfile } = useAuth();

  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set local username once user state loads
  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
    }
  }, [user]);

  if (!user) return null;

  const validate = () => {
    if (!username || username.trim().length < 2) {
      setError('Username must be at least 2 characters long');
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    const result = await updateProfile(username.trim());
    setIsSubmitting(false);

    if (result.success) {
      showToast('Username updated successfully!', 'success');
    } else {
      if (result.errors && result.errors.username) {
        setError(result.errors.username);
      } else {
        showToast(result.message, 'error');
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
      <div className="animate-slide-up space-y-6">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            User Profile
          </h2>
          <p className="text-slate-400 mt-1.5 text-sm">
            Manage your account settings and personal productivity profile.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card: Account Summary Card */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-brand-500/20 mb-4">
              {user.username.charAt(0).toUpperCase()}
            </div>
            
            <h3 className="text-xl font-bold text-slate-200">{user.username}</h3>
            <p className="text-slate-500 text-sm mt-1">{user.email}</p>
            
            <div className="mt-6 pt-6 border-t border-slate-800/60 w-full flex flex-col space-y-3 text-left">
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">Account ID</span>
                <span className="text-xs text-slate-400 font-mono break-all">{user.id || user._id}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">Member Since</span>
                <span className="text-sm text-slate-400">{formatDate(user.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Card: Edit Username Form */}
          <div className="md:col-span-2 glass-card rounded-2xl p-6 sm:p-8 border border-slate-800">
            <h3 className="text-lg font-bold text-slate-200 mb-6">Profile Settings</h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email (Read-Only) */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Email Address (Not Editable)
                </label>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full glass-input bg-slate-900/20 text-slate-500 border-slate-900 cursor-not-allowed"
                />
              </div>

              {/* Username Edit */}
              <div>
                <label htmlFor="username" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error) setError('');
                  }}
                  className={`w-full glass-input ${error ? 'border-rose-500/50 focus:ring-rose-500/30 focus:border-rose-500' : ''}`}
                />
                {error && (
                  <p className="mt-1.5 text-xs text-rose-400 font-medium">{error}</p>
                )}
              </div>

              {/* Submit Action */}
              <div className="flex justify-end pt-4 border-t border-slate-800/60">
                <button
                  type="submit"
                  disabled={isSubmitting || username === user.username}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 rounded-lg shadow-md shadow-brand-600/15 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-3.5 h-3.5 border-2 border-slate-300 border-t-white rounded-full animate-spin"></div>
                      <span>Updating...</span>
                    </div>
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
