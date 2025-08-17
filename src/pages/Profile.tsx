import React, { useState, useRef } from 'react';
import { Camera, Upload, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

export function Profile() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    canTeach: [''],
    wantsToLearn: [''],
  });
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSkillChange = (type: 'canTeach' | 'wantsToLearn', index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].map((skill, i) => i === index ? value : skill)
    }));
  };

  const addSkill = (type: 'canTeach' | 'wantsToLearn') => {
    setFormData(prev => ({
      ...prev,
      [type]: [...prev[type], '']
    }));
  };

  const removeSkill = (type: 'canTeach' | 'wantsToLearn', index: number) => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index)
    }));
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatar(file);
      const reader = new FileReader();
      reader.onload = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      let avatarKey = '';
      
      if (avatar) {
        const uploadResponse = await api.uploadFile(avatar, 'avatars');
        if (uploadResponse.data) {
          avatarKey = uploadResponse.data.path;
        } else {
          throw new Error(uploadResponse.error || 'Upload failed');
        }
      }

      const profileData = {
        userId: user?.id || '',
        name: formData.name,
        email: formData.email,
        canTeach: formData.canTeach.filter(skill => skill.trim()),
        wantsToLearn: formData.wantsToLearn.filter(skill => skill.trim()),
        avatarKey,
        points: 0
      };

      const response = await api.createProfile(profileData);
      
      if (response.data) {
        setMessage('Profile updated successfully!');
      } else {
        setMessage(response.error || 'Error updating profile. Please try again.');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Error updating profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-8 py-6">
          <h1 className="text-3xl font-bold text-white">Your Profile</h1>
          <p className="text-indigo-100 mt-2">Manage your skills and preferences</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          {/* Avatar Section */}
          <div className="flex items-center space-x-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar preview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-2xl font-bold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-full shadow-lg border-2 border-slate-200 flex items-center justify-center text-slate-600 hover:text-indigo-600 transition-colors duration-200"
              >
                <Camera className="w-4 h-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Profile Picture</h3>
              <p className="text-sm text-slate-500">Upload a photo to help others recognize you</p>
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter your email"
              />
            </div>
          </div>

          {/* Skills Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Can Teach */}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Skills I Can Teach</h3>
              <div className="space-y-3">
                {formData.canTeach.map((skill, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={skill}
                      onChange={(e) => handleSkillChange('canTeach', index, e.target.value)}
                      className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      placeholder="Enter a skill you can teach"
                    />
                    {formData.canTeach.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSkill('canTeach', index)}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors duration-200"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addSkill('canTeach')}
                  className="flex items-center space-x-2 text-emerald-600 hover:text-emerald-700 font-medium transition-colors duration-200"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add another skill</span>
                </button>
              </div>
            </div>

            {/* Want to Learn */}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Skills I Want to Learn</h3>
              <div className="space-y-3">
                {formData.wantsToLearn.map((skill, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={skill}
                      onChange={(e) => handleSkillChange('wantsToLearn', index, e.target.value)}
                      className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Enter a skill you want to learn"
                    />
                    {formData.wantsToLearn.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSkill('wantsToLearn', index)}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors duration-200"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addSkill('wantsToLearn')}
                  className="flex items-center space-x-2 text-indigo-600 hover:text-indigo-700 font-medium transition-colors duration-200"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add another skill</span>
                </button>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-between">
            {message && (
              <div className={`text-sm px-4 py-2 rounded-lg ${
                message.includes('success') 
                  ? 'bg-emerald-50 text-emerald-700' 
                  : 'bg-red-50 text-red-700'
              }`}>
                {message}
              </div>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="ml-auto flex items-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Upload className="w-5 h-5" />
              )}
              <span>{isLoading ? 'Updating...' : 'Update Profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}