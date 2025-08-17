export interface UserProfile {
  id: string;
  userId: string;
  name: string;
  email?: string;
  canTeach: string[];
  wantsToLearn: string[];
  avatarKey?: string;
  introVideoKey?: string;
  points: number;
  createdAt: string;
  updatedAt: string;
}

export interface Match {
  userId: string;
  name: string;
  canTeach: string[];
  wantsToLearn: string[];
  avatarKey?: string;
  points?: number;
}

export interface ChatMessage {
  id: string;
  matchId: string;
  senderId: string;
  message: string;
  mediaKey?: string;
  createdAt: string;
  senderName?: string;
}

export interface Session {
  id: string;
  matchId: string;
  scheduleTime: string;
  location: string;
  notes?: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email?: string;
}

export interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  isLoading: boolean;
}