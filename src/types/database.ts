export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          email: string | null;
          can_teach: string[];
          wants_to_learn: string[];
          avatar_key: string | null;
          intro_video_key: string | null;
          points: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          email?: string | null;
          can_teach?: string[];
          wants_to_learn?: string[];
          avatar_key?: string | null;
          intro_video_key?: string | null;
          points?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          email?: string | null;
          can_teach?: string[];
          wants_to_learn?: string[];
          avatar_key?: string | null;
          intro_video_key?: string | null;
          points?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      matches: {
        Row: {
          id: string;
          user_id: string;
          matched_user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          matched_user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          matched_user_id?: string;
          created_at?: string;
        };
      };
      chat_messages: {
        Row: {
          id: string;
          match_id: string;
          sender_id: string;
          message: string;
          media_key: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          match_id: string;
          sender_id: string;
          message: string;
          media_key?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          match_id?: string;
          sender_id?: string;
          message?: string;
          media_key?: string | null;
          created_at?: string;
        };
      };
      sessions: {
        Row: {
          id: string;
          match_id: string;
          schedule_time: string;
          location: string;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          match_id: string;
          schedule_time: string;
          location: string;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          match_id?: string;
          schedule_time?: string;
          location?: string;
          notes?: string | null;
          created_at?: string;
        };
      };
    };
  };
}