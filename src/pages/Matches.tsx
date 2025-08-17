import React, { useState, useEffect } from 'react';
import { Search, Filter, Users } from 'lucide-react';
import { MatchCard } from '../components/MatchCard';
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
        )
      );
    }

    setFilteredMatches(filtered);
  }, [matches, searchTerm, skillFilter]);

  const handleConnect = (matchId: string) => {
    navigate(`/chat/${matchId}`);
  };

  const handleSchedule = (matchId: string) => {
    // This would open a scheduling modal or navigate to a scheduling page
    console.log('Schedule with:', matchId);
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
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Discover Matches</h1>
        <p className="text-slate-600">Find people who can teach you new skills or learn from yours</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Filter by skill..."
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex items-center space-x-2 text-slate-600">
            <Users className="w-5 h-5" />
            <span className="font-medium">{filteredMatches.length} matches found</span>
          </div>
        </div>
      </div>

      {/* Matches Grid */}
      {filteredMatches.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2">No matches found</h3>
          <p className="text-slate-600 max-w-md mx-auto">
            {matches.length === 0 
              ? "Complete your profile to start finding matches who can teach you new skills or learn from yours."
              : "Try adjusting your search or filter criteria to find more matches."
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.map((match) => (
            <MatchCard
              key={match.userId}
              match={match}
              onConnect={handleConnect}
              onSchedule={handleSchedule}
            />
          ))}
        </div>
      )}
    </div>
  );
}