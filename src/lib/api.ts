import { supabase, generateMatchId } from './supabase';
import { UserProfile, Match, ChatMessage, Session } from '../types';

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
}

class SupabaseApiClient {
  async createProfile(profileData: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<UserProfile>> {
    try {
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
        .filter(profile => {
          // Check if there's a skill overlap for bidirectional matching
          const canTeachMatch = currentProfile.can_teach.some((skill: string) =>
            profile.wants_to_learn.includes(skill)
          );
          const wantsToLearnMatch = currentProfile.wants_to_learn.some((skill: string) =>
            profile.can_teach.includes(skill)
          );
          return canTeachMatch && wantsToLearnMatch;
        })
        .map(profile => ({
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
      const { data, error } = await supabase
        .from('chat_messages')
        .select(`
          *,
          profiles!chat_messages_sender_id_fkey(name)
        `)
        .eq('match_id', matchId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const messages: ChatMessage[] = data.map(msg => ({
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