import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { Toaster } from "@ui/toast/toaster";
import { TooltipProvider } from "@ui/tooltip/tooltip";

import { ThemeProvider } from "@shared/providers/ThemeContext";

import { AudioPlayer } from "@ui/player/AudioPlayer";
import { PlayerProvider } from "@providers/PlayerContext";
import { ChatProvider } from "@providers/ChatContext";
import { AuthProvider, useAuth } from "@providers/AuthContext";
import { NotificationProvider } from "@providers/NotificationContext";

import { MainLayout } from "@ui/layout/MainLayout";
import ChatPanel from "@ui/chat/ChatPanel";

/* PAGES */
import Home from "@pages/home";
import Search from "@pages/search";
import Library from "@pages/library";
import PlaylistView from "@pages/playlist";
import ExternalPlaylistView from "@pages/external-playlist";
import CreatePlaylist from "@pages/create-playlist";
import CreateFolder from "@features/add-to-playlist/CreateFolder";
import AddAlbum from "@features/add-to-album/AddAlbum";
import LikedSongs from "@pages/liked-songs";

import Profile from "@entities/user/ui/Profile";
import ArtistProfile from '@pages/artist';
import AnalyticsDashboard from '@pages/analytics';

import FollowFriends from "@pages/follow-friends";
import Login from "@features/auth/ui/Login";
import Signup from "@features/auth/ui/Signup";
import OAuth42Callback from "@pages/auth/oauth42-callback";
import SettingsPage from "@pages/settings";
import AccountPage from "@pages/account";
import NotFound from "@pages/ui/not-found";
import TermosDeUso from "@pages/ui/termos-de-uso";
import PoliticaDePrivacidade from "@pages/ui/politica-de-privacidade";

const queryClient = new QueryClient();

/* ---------------- AUTH APP ---------------- */
function AuthenticatedApp() {
  return (
    <PlayerProvider>
      <AudioPlayer />

      <NotificationProvider>
        <ChatProvider>
          <MainLayout>
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/search" component={Search} />
              <Route path="/library" component={Library} />

              <Route path="/playlist/:id" component={PlaylistView} />
              <Route path="/external-playlist/:id" component={ExternalPlaylistView} />

              <Route path="/create-playlist" component={CreatePlaylist} />
              <Route path="/create-folder" component={CreateFolder} />
              <Route path="/create-album" component={AddAlbum} />
              <Route path="/liked-songs" component={LikedSongs} />

              <Route path="/profile" component={Profile} />
              <Route path="/artist/:name" component={ArtistProfile} />
              <Route path="/follow-friends" component={FollowFriends} />
              <Route path="/analytics" component={AnalyticsDashboard} />

              <Route path="/settings" component={SettingsPage} />
              <Route path="/account" component={AccountPage} />

              <Route path="/termos-de-uso" component={TermosDeUso} />
              <Route path="/politica-de-privacidade" component={PoliticaDePrivacidade} />

              <Route component={NotFound} />
            </Switch>
          </MainLayout>

          <ChatPanel />
        </ChatProvider>
      </NotificationProvider>
    </PlayerProvider>
  );
}

/* ---------------- ROUTER ---------------- */
function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-white border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/login">
        {user ? <Redirect to="/" /> : <Login />}
      </Route>

      <Route path="/signup">
        {user ? <Redirect to="/" /> : <Signup />}
      </Route>

      <Route path="/auth/oauth42-callback" component={OAuth42Callback} />

      <Route>
        {user ? <AuthenticatedApp /> : <Redirect to="/login" />}
      </Route>
    </Switch>
  );
}

/* ---------------- APP ROOT ---------------- */
export default function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}