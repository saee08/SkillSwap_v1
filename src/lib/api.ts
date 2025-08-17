import { supabase, generateMatchId } from './supabase';
import { UserProfile, Match, ChatMessage, Session } from '../types';

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
}

// Demo data for testing without Supabase
const demoData = {
  profiles: new Map<string, UserProfile>(),
  matches: [] as Match[],
  messages: new Map<string, ChatMessage[]>(),
  sessions: [] as Session[]
};

class SupabaseApiClient {
  async createProfile(profileData: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<UserProfile>> {
    try {
      // Check if Supabase is properly configured
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'https://placeholder.supabase.co') {
        // Demo mode
        const profile: UserProfile = {
          id: `profile_${Date.now()}`,
          userId: profileData.userId,
          name: profileData.name,
          email: profileData.email,
          canTeach: profileData.canTeach,
          wantsToLearn: profileData.wantsToLearn,
          avatarKey: profileData.avatarKey,
          introVideoKey: profileData.introVideoKey,
          points: profileData.points,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        demoData.profiles.set(profileData.userId, profile);
        
        // Add some demo matches
        demoData.matches = [
          {
            userId: 'demo_user_1',
            name: 'Alice Johnson',
            canTeach: ['JavaScript', 'React', 'Cooking'],
            wantsToLearn: ['Python', 'Photography', 'Guitar'],
            points: 150
          },
          {
            userId: 'demo_user_2',
            name: 'Bob Smith',
            canTeach: ['Python', 'Data Science', 'Guitar'],
            wantsToLearn: ['JavaScript', 'Cooking', 'Spanish'],
            points: 200
          },
          {
            userId: 'demo_user_3',
            name: 'Carol Davis',
            canTeach: ['Photography', 'Spanish', 'Yoga'],
            wantsToLearn: ['React', 'Data Science', 'Guitar'],
            points: 120
          }
        ];
        
        return { data: profile };
      }

      const { data, error } = await supabase
        .from('profiles')
        .upsert({
          user_id: profileData.userId,
          name: profileData.name,
          email: profileData.email,
          can_teach: profileData.canTeach,
          wants_to_learn: profileData.wantsToLearn,
          avatar_key: profileData.avatarKey,
          intro_video_key: profileData.introVideoKey,
          points: profileData.points
        })
        .select()
        .single();

      if (error) throw error;

      return {
        data: {
          id: data.id,
          userId: data.user_id,
          name: data.name,
          email: data.email,
          canTeach: data.can_teach,
          wantsToLearn: data.wants_to_learn,
          avatarKey: data.avatar_key,
          introVideoKey: data.intro_video_key,
          points: data.points,
          createdAt: data.created_at,
          updatedAt: data.updated_at
        }
      };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async getMatches(userId: string): Promise<ApiResponse<Match[]>> {
    try {
      // Check if Supabase is properly configured
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'https://placeholder.supabase.co') {
        // Demo mode - return demo matches
        return { data: demoData.matches };
      }

      // Get current user's profile
      const { data: currentProfile, error: profileError } = await supabase
        .from('profiles')
        .select('can_teach, wants_to_learn')
        .eq('user_id', userId)
        .single();

      if (profileError) throw profileError;

      // Find potential matches using bidirectional matching
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .neq('user_id', userId);

      if (error) throw error;

      const matches: Match[] = profiles
        .filter((profile: any) => {
          // Check if there's a skill overlap for bidirectional matching
          const canTeachMatch = currentProfile.can_teach.some((skill: string) =>
            profile.wants_to_learn.includes(skill)
          );
          const wantsToLearnMatch = currentProfile.wants_to_learn.some((skill: string) =>
            profile.can_teach.includes(skill)
          );
          return canTeachMatch && wantsToLearnMatch;
        })
        .map((profile: any) => ({
          userId: profile.user_id,
          name: profile.name,
          canTeach: profile.can_teach,
          wantsToLearn: profile.wants_to_learn,
          avatarKey: profile.avatar_key,
          points: profile.points
        }));

      return { data: matches };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async sendMessage(messageData: Omit<ChatMessage, 'id' | 'createdAt' | 'senderName'>): Promise<ApiResponse<ChatMessage>> {
    try {
      // Check if Supabase is properly configured
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'https://placeholder.supabase.co') {
        // Demo mode
        const message: ChatMessage = {
          id: `msg_${Date.now()}`,
          matchId: messageData.matchId,
          senderId: messageData.senderId,
          message: messageData.message,
          mediaKey: messageData.mediaKey,
          createdAt: new Date().toISOString(),
          senderName: 'You'
        };
        
        if (!demoData.messages.has(messageData.matchId)) {
          demoData.messages.set(messageData.matchId, []);
        }
        demoData.messages.get(messageData.matchId)?.push(message);
        
        return { data: message };
      }

      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          match_id: messageData.matchId,
          sender_id: messageData.senderId,
          message: messageData.message,
          media_key: messageData.mediaKey
        })
        .select()
        .single();

      if (error) throw error;

      return {
        data: {
          id: data.id,
          matchId: data.match_id,
          senderId: data.sender_id,
          message: data.message,
          mediaKey: data.media_key,
          createdAt: data.created_at
        }
      };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async getMessages(matchId: string): Promise<ApiResponse<ChatMessage[]>> {
    try {
      // Check if Supabase is properly configured
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'https://placeholder.supabase.co') {
        // Demo mode
        const messages = demoData.messages.get(matchId) || [];
        return { data: messages };
      }

      const { data, error } = await supabase
        .from('chat_messages')
        .select(`
          *,
          profiles!chat_messages_sender_id_fkey(name)
        `)
        .eq('match_id', matchId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const messages: ChatMessage[] = data.map((msg: any) => ({
        id: msg.id,
        matchId: msg.match_id,
        senderId: msg.sender_id,
        message: msg.message,
        mediaKey: msg.media_key,
        createdAt: msg.created_at,
        senderName: (msg.profiles as any)?.name
      }));

      return { data: messages };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async createSession(sessionData: Omit<Session, 'id' | 'createdAt'>): Promise<ApiResponse<Session>> {
    try {
      // Check if Supabase is properly configured
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'https://placeholder.supabase.co') {
        // Demo mode
        const session: Session = {
          id: `session_${Date.now()}`,
          matchId: sessionData.matchId,
          scheduleTime: sessionData.scheduleTime,
          location: sessionData.location,
          notes: sessionData.notes,
          createdAt: new Date().toISOString()
        };
        
        demoData.sessions.push(session);
        return { data: session };
      }

      const { data, error } = await supabase
        .from('sessions')
        .insert({
          match_id: sessionData.matchId,
          schedule_time: sessionData.scheduleTime,
          location: sessionData.location,
          notes: sessionData.notes
        })
        .select()
        .single();

      if (error) throw error;

      return {
        data: {
          id: data.id,
          matchId: data.match_id,
          scheduleTime: data.schedule_time,
          location: data.location,
          notes: data.notes,
          createdAt: data.created_at
        }
      };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async uploadFile(file: File, bucket: string = 'avatars'): Promise<ApiResponse<{ path: string; publicUrl: string }>> {
    try {
      // Check if Supabase is properly configured
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'https://placeholder.supabase.co') {
        // Demo mode - return a mock file path
        const filePath = `${bucket}/${Date.now()}_${file.name}`;
        return {
          data: {
            path: filePath,
            publicUrl: `https://demo-storage.com/${filePath}`
          }
        };
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${bucket}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('media')
        .getPublicUrl(filePath);

      return {
        data: {
          path: filePath,
          publicUrl
        }
      };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
}

export const api = new SupabaseApiClient();