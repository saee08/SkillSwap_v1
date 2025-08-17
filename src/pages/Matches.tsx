import React, { useState, useEffect } from 'react';
import { Search, Filter, Users, ArrowRight, BookOpen, GraduationCap, Sparkles } from 'lucide-react';
import { MatchCard } from '../components/MatchCard';
import { SessionModal } from '../components/SessionModal';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { Match } from '../types';
import { useNavigate } from 'react-router-dom';

export function Matches() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [matches, setMatches] = useState<Match[]>([]);
  const [filteredMatches, setFilteredMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [sessionModal, setSessionModal] = useState<{
    isOpen: boolean;
    matchId: string;
    matchName: string;
  }>({ isOpen: false, matchId: '', matchName: '' });

  useEffect(() => {
    const fetchMatches = async () => {
      if (!user?.id) return;

      setIsLoading(true);
      try {
        const response = await api.getMatches(user.id);
        if (response.data) {
          setMatches(response.data);
          setFilteredMatches(response.data);
        } else {
          console.error('Error fetching matches:', response.error);
        }
      } catch (error) {
        console.error('Error fetching matches:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMatches();
  }, [user?.id]);

  useEffect(() => {
    let filtered = matches;

    if (searchTerm) {
      filtered = filtered.filter(match =>
        match.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (skillFilter) {
      filtered = filtered.filter(match =>
        match.canTeach.some(skill => 
          skill.toLowerCase().includes(skillFilter.toLowerCase())
        ) ||
        match.wantsToLearn.some(skill => 
          skill.toLowerCase().includes(skillFilter.toLowerCase())
        )
      );
    }

    setFilteredMatches(filtered);
  }, [matches, searchTerm, skillFilter]);

  const handleConnect = (matchId: string) => {
    navigate(`/chat/${matchId}`);
  };

  const handleSchedule = (matchId: string, matchName: string) => {
    setSessionModal({ isOpen: true, matchId, matchName });
  };

  const closeSessionModal = () => {
    setSessionModal({ isOpen: false, matchId: '', matchName: '' });
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-2 mb-2">
          <Sparkles className="w-6 h-6 text-indigo-600" />
          <h1 className="text-3xl font-bold text-slate-900">Skill Exchange Matches</h1>
        </div>
        <p className="text-slate-600">Find people who can teach you new skills while you share your expertise with them</p>
      </div>

      {/* Stats */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold">{filteredMatches.length}</div>
            <div className="text-indigo-100">Perfect Matches</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">
              {filteredMatches.reduce((total, match) => total + match.canTeach.length, 0)}
            </div>
            <div className="text-indigo-100">Skills Available</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">
              {filteredMatches.reduce((total, match) => total + match.wantsToLearn.length, 0)}
            </div>
            <div className="text-indigo-100">Learning Opportunities</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name or skills..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Filter by specific skill..."
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Matches Grid */}
      {filteredMatches.length === 0 ? (
        <div className="text-center py-20">
          <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 mb-2">No matches found</h3>
          <p className="text-slate-600 mb-6">
            {matches.length === 0 
              ? "Complete your profile to find skill exchange partners!"
              : "Try adjusting your search or filter criteria."
            }
          </p>
          {matches.length === 0 && (
            <button
              onClick={() => navigate('/profile')}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-200"
            >
              Complete Your Profile
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.map((match) => (
            <MatchCard
              key={match.userId}
              match={match}
              onConnect={handleConnect}
              onSchedule={() => handleSchedule(match.userId, match.name)}
            />
          ))}
        </div>
      )}

      {/* How It Works */}
      <div className="mt-16 bg-slate-50 rounded-xl p-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">How Skill Exchange Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">1. Share Your Skills</h3>
            <p className="text-slate-600">Tell us what you can teach others - from technical skills to creative hobbies</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-6 h-6 text-indigo-600" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">2. Find Matches</h3>
            <p className="text-slate-600">We connect you with people who want to learn your skills and can teach you theirs</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ArrowRight className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">3. Start Learning</h3>
            <p className="text-slate-600">Connect, chat, and schedule sessions to exchange knowledge and grow together</p>
          </div>
        </div>
      </div>

      {/* Session Modal */}
      <SessionModal
        isOpen={sessionModal.isOpen}
        onClose={closeSessionModal}
        matchId={sessionModal.matchId}
        matchName={sessionModal.matchName}
      />
    </div>
  );
}