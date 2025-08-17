import React, { useState, useRef } from 'react';
import { Camera, Upload, Plus, X, BookOpen, GraduationCap } from 'lucide-react';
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
        setMessage('Profile updated successfully! You can now find skill exchange partners.');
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
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Complete Your Skill Profile</h1>
        <p className="text-slate-600">Tell us what you can teach and what you want to learn to find perfect skill exchange partners</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter your full name"
                required
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter your email"
                required
              />
            </div>
          </div>
        </div>

        {/* Avatar Upload */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Profile Picture</h2>
          <div className="flex items-center space-x-6">
            <div className="relative">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar preview"
                  className="w-24 h-24 rounded-full object-cover border-4 border-slate-200"
                />
              ) : (
                <div className="w-24 h-24 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              )}
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors duration-200"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Photo</span>
              </button>
            </div>
          </div>
        </div>

        {/* Skills I Can Teach */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center space-x-2 mb-4">
            <GraduationCap className="w-6 h-6 text-emerald-600" />
            <h2 className="text-xl font-semibold text-slate-900">Skills I Can Teach</h2>
          </div>
          <p className="text-slate-600 mb-4">What skills or knowledge can you share with others?</p>
          
          <div className="space-y-3">
            {formData.canTeach.map((skill, index) => (
              <div key={index} className="flex items-center space-x-3">
                <input
                  type="text"
                  value={skill}
                  onChange={(e) => handleSkillChange('canTeach', index, e.target.value)}
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  placeholder="e.g., JavaScript, Cooking, Guitar, Spanish"
                />
                {formData.canTeach.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSkill('canTeach', index)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => addSkill('canTeach')}
              className="flex items-center space-x-2 text-emerald-600 hover:text-emerald-700 font-medium"
            >
              <Plus className="w-4 h-4" />
              <span>Add another skill</span>
            </button>
          </div>
        </div>

        {/* Skills I Want to Learn */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center space-x-2 mb-4">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl font-semibold text-slate-900">Skills I Want to Learn</h2>
          </div>
          <p className="text-slate-600 mb-4">What skills would you like to learn from others?</p>
          
          <div className="space-y-3">
            {formData.wantsToLearn.map((skill, index) => (
              <div key={index} className="flex items-center space-x-3">
                <input
                  type="text"
                  value={skill}
                  onChange={(e) => handleSkillChange('wantsToLearn', index, e.target.value)}
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g., Python, Photography, Yoga, French"
                />
                {formData.wantsToLearn.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSkill('wantsToLearn', index)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => addSkill('wantsToLearn')}
              className="flex items-center space-x-2 text-indigo-600 hover:text-indigo-700 font-medium"
            >
              <Plus className="w-4 h-4" />
              <span>Add another skill</span>
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-center">
          <button
            type="submit"
            disabled={isLoading}
            className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            {isLoading ? 'Saving Profile...' : 'Save Profile & Find Matches'}
          </button>
        </div>

        {message && (
          <div className={`text-center p-4 rounded-lg ${
            message.includes('successfully') 
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {message}
          </div>
        )}
      </form>
    </div>
  );
}
