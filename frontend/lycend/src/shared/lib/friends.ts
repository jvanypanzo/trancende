// Frontend-only friends and friend-requests helper using localStorage
const FRIENDS_KEY = 'lycend_friends';
const OUTGOING_KEY_PREFIX = 'lycend_friend_outgoing_';
const INCOMING_KEY_PREFIX = 'lycend_friend_incoming_';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: any) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export function getFriendsFor(userId: string): string[] {
  const all = readJson<Record<string, string[]>>(FRIENDS_KEY, {});
  return all[userId] || [];
}

export function areFriends(a: string, b: string) {
  return getFriendsFor(a).includes(b);
}

export function addFriend(a: string, b: string) {
  const all = readJson<Record<string, string[]>>(FRIENDS_KEY, {});
  all[a] = Array.from(new Set([...(all[a] || []), b]));
  all[b] = Array.from(new Set([...(all[b] || []), a]));
  writeJson(FRIENDS_KEY, all);
}

export function removeFriend(a: string, b: string) {
  const all = readJson<Record<string, string[]>>(FRIENDS_KEY, {});
  all[a] = (all[a] || []).filter(id => id !== b);
  all[b] = (all[b] || []).filter(id => id !== a);
  writeJson(FRIENDS_KEY, all);
}

export function getOutgoingRequests(userId: string): string[] {
  return readJson<string[]>(OUTGOING_KEY_PREFIX + userId, []);
}

export function getIncomingRequests(userId: string): string[] {
  return readJson<string[]>(INCOMING_KEY_PREFIX + userId, []);
}

export function sendFriendRequest(from: string, to: string) {
  // add to outgoing of 'from' and incoming of 'to'
  const out = Array.from(new Set([...(getOutgoingRequests(from) || []), to]));
  writeJson(OUTGOING_KEY_PREFIX + from, out);

  const inc = Array.from(new Set([...(getIncomingRequests(to) || []), from]));
  writeJson(INCOMING_KEY_PREFIX + to, inc);
}

export function cancelFriendRequest(from: string, to: string) {
  const out = (getOutgoingRequests(from) || []).filter(id => id !== to);
  writeJson(OUTGOING_KEY_PREFIX + from, out);

  const inc = (getIncomingRequests(to) || []).filter(id => id !== from);
  writeJson(INCOMING_KEY_PREFIX + to, inc);
}

export function acceptFriendRequest(to: string, from: string) {
  // remove request and add to friends both sides
  cancelFriendRequest(from, to);
  addFriend(from, to);
}

export function rejectFriendRequest(to: string, from: string) {
  cancelFriendRequest(from, to);
}
