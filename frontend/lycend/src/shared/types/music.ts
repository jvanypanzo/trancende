export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  imageUrl: string;
  audioUrl?: string;
  createdAt?: string;
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  songs: Song[];
  owner: string;
  color: string;
  isExternal?: boolean;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  imageUrl: string;
}

export interface Artist {
  id: string;
  name: string;
  imageUrl: string;
  followers: number;
}

export interface UserProfile {
  id: string;
  name: string;
  avatarUrl: string;
  followers: number;
  following: number;
  publicPlaylists: number;
}

export interface Follower {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface ChatUser {
  id: string;
  name: string;
  avatarUrl: string;
  isOnline: boolean;
  lastSeen?: string;
  currentlyPlaying?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
}