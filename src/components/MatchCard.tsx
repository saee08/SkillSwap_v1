import React from 'react';
import { MessageSquare, Calendar, Star, ArrowRight, BookOpen, GraduationCap } from 'lucide-react';
import { Match } from '../types';

interface MatchCardProps {
  match: Match;
  onConnect: (matchId: string) => void;
  onSchedule: (matchId: string) => void;
}

export function MatchCard({ match, onConnect, onSchedule }: MatchCardProps) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all duration-200 group">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold text-lg">
              {match.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{match.name}</h3>
            <div className="flex items-center space-x-1 text-sm text-slate-500">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span>{match.points || 0} points</span>
            </div>
          </div>
        </div>
      </div>

      {/* Skill Exchange Section */}
      <div className="space-y-4 mb-6">
        {/* What They Can Teach You */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <h4 className="text-sm font-medium text-slate-700">Can Teach You:</h4>
          </div>
          <div className="flex flex-wrap gap-1">
            {match.canTeach.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* What You Can Teach Them */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <BookOpen className="w-4 h-4 text-indigo-600" />
            <h4 className="text-sm font-medium text-slate-700">Wants to Learn:</h4>
          </div>
          <div className="flex flex-wrap gap-1">
            {match.wantsToLearn.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 border border-indigo-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Exchange Indicator */}
      <div className="bg-gradient-to-r from-emerald-50 to-indigo-50 rounded-lg p-3 mb-4 border border-emerald-200">
        <div className="flex items-center justify-between text-sm">
          <span className="text-emerald-700 font-medium">Perfect Skill Exchange Match!</span>
          <ArrowRight className="w-4 h-4 text-emerald-600" />
        </div>
        <p className="text-xs text-slate-600 mt-1">
          You can teach each other {Math.min(match.canTeach.length, match.wantsToLearn.length)} skills
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <button
          onClick={() => onConnect(match.userId)}
          className="flex-1 flex items-center justify-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-200 group-hover:scale-[1.02]"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Start Chat</span>
        </button>
        <button
          onClick={() => onSchedule(match.userId)}
          className="flex items-center justify-center space-x-2 bg-slate-100 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-200 transition-colors duration-200"
          title="Schedule a learning session"
        >
          <Calendar className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}