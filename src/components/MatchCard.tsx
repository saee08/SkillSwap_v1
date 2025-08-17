import React from 'react';
import { MessageSquare, Calendar, Star } from 'lucide-react';
import { Match } from '../types';

interface MatchCardProps {
  match: Match;
  onConnect: (matchId: string) => void;
  onSchedule: (matchId: string) => void;
}

export function MatchCard({ match, onConnect, onSchedule }: MatchCardProps) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all duration-200 group">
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

      <div className="space-y-3 mb-4">
        <div>
          <h4 className="text-sm font-medium text-slate-700 mb-1">Can Teach:</h4>
          <div className="flex flex-wrap gap-1">
            {match.canTeach.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-slate-700 mb-1">Wants to Learn:</h4>
          <div className="flex flex-wrap gap-1">
            {match.wantsToLearn.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex space-x-3">
        <button
          onClick={() => onConnect(match.userId)}
          className="flex-1 flex items-center justify-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-200 group-hover:scale-[1.02]"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Connect</span>
        </button>
        <button
          onClick={() => onSchedule(match.userId)}
          className="flex items-center justify-center space-x-2 bg-slate-100 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-200 transition-colors duration-200"
        >
          <Calendar className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}