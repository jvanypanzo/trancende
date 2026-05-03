export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  imageUrl: string;
  audioUrl?: string;
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  songs: Song[];
  owner: string;
  color: string;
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

// ---------------- HELPERS ----------------

const generateImage = (seed: string) =>
  `https://picsum.photos/seed/${seed}/300/300`;

const generateCategoryImg = (seed: string) =>
  `https://picsum.photos/seed/${seed}/274/274`;

// ---------------- SONGS ----------------

export const MOCK_SONGS: Song[] = [
  {
    id: "s1",
    title: "Blinding Lights",
    artist: "The Weeknd",
    album: "After Hours",
    duration: 200,
    imageUrl: generateImage("weeknd"),
  },
  {
    id: "s2",
    title: "Starboy",
    artist: "The Weeknd",
    album: "Starboy",
    duration: 230,
    imageUrl: generateImage("starboy"),
  },
  {
    id: "s3",
    title: "Get Lucky",
    artist: "Daft Punk",
    album: "Random Access Memories",
    duration: 249,
    imageUrl: generateImage("daft"),
  },
];

// ---------------- PLAYLISTS ----------------

export const MOCK_PLAYLISTS: Playlist[] = [
  {
    id: "p1",
    title: "Today's Top Hits",
    description: "The hottest tracks right now",
    imageUrl: generateImage("tth"),
    owner: "Lycend",
    color: "from-pink-600",
    songs: MOCK_SONGS,
  },
  {
    id: "p2",
    title: "Chill Vibes",
    description: "Relax and enjoy",
    imageUrl: generateImage("chill"),
    owner: "Lycend",
    color: "from-blue-600",
    songs: MOCK_SONGS,
  },
];

// ---------------- CATEGORIES (COMPLETAS) ----------------

export const MOCK_CATEGORIES: Category[] = [
  { id: "c1", name: "Pop", color: "bg-pink-600", imageUrl: generateCategoryImg("pop") },
  { id: "c2", name: "Rap", color: "bg-gray-700", imageUrl: generateCategoryImg("rap") },

  { id: "c3", name: "Chill", color: "bg-blue-600", imageUrl: generateCategoryImg("chill") },
  { id: "c4", name: "Hip-Hop", color: "bg-purple-600", imageUrl: generateCategoryImg("hiphop") },
  { id: "c5", name: "Rock", color: "bg-red-700", imageUrl: generateCategoryImg("rock") },
  { id: "c6", name: "Metal", color: "bg-zinc-800", imageUrl: generateCategoryImg("metal") },
  { id: "c7", name: "R&B", color: "bg-indigo-600", imageUrl: generateCategoryImg("rnb") },
  { id: "c8", name: "Jazz", color: "bg-amber-600", imageUrl: generateCategoryImg("jazz") },
  { id: "c9", name: "Electronic", color: "bg-cyan-600", imageUrl: generateCategoryImg("edm") },
  { id: "c10", name: "House", color: "bg-sky-600", imageUrl: generateCategoryImg("house") },
  { id: "c11", name: "Afrobeats", color: "bg-lime-600", imageUrl: generateCategoryImg("afrobeats") },
  { id: "c12", name: "Latin", color: "bg-rose-600", imageUrl: generateCategoryImg("latin") },
];

// ---------------- USER ----------------

export const MOCK_USER: UserProfile = {
  id: "u1",
  name: "User123",
  avatarUrl: generateImage("user"),
  followers: 142,
  following: 38,
  publicPlaylists: 6,
};

// ---------------- ARTISTS ----------------

export const MOCK_FOLLOWING_ARTISTS: Artist[] = [
  {
    id: "a1",
    name: "The Weeknd",
    imageUrl: generateImage("weeknd"),
    followers: 82400000,
  },
  {
    id: "a2",
    name: "Daft Punk",
    imageUrl: generateImage("daft"),
    followers: 18200000,
  },
];

// ---------------- FOLLOWERS ----------------

export const MOCK_FOLLOWERS: Follower[] = [
  {
    id: "f1",
    name: "jordan_m",
    avatarUrl: generateImage("f1"),
  },
  {
    id: "f2",
    name: "aria.music",
    avatarUrl: generateImage("f2"),
  },
];

// ---------------- CHAT ----------------

export const MOCK_CHAT_USERS: ChatUser[] = [
  {
    id: "cu1",
    name: "jordan_m",
    avatarUrl: generateImage("chat1"),
    isOnline: true,
    currentlyPlaying: "Blinding Lights",
  },
];

export const MOCK_CONVERSATIONS: Record<string, ChatMessage[]> = {
  cu1: [
    {
      id: "m1",
      senderId: "cu1",
      text: "Já ouviste o novo álbum?",
      timestamp: "14:30",
    },
  ],
};