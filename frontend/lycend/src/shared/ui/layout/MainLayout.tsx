import React from 'react';
import { Sidebar } from './Sidebar';
import { Player } from './Player';
import { NowPlayingView } from './NowPlayingView';
import { QueuePanel } from './QueuePanel';
import { usePlayer } from '../../../app/providers/context/PlayerContext';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { showNowPlaying } = usePlayer();

  return (
    <div className={`app-layout ${showNowPlaying ? 'with-now-playing' : ''}`}>
      <div className="sidebar-area">
        <Sidebar />
      </div>
      <main className="main-area">
        {children}
      </main>
      {showNowPlaying && (
        <div className="now-playing-area">
          <NowPlayingView />
        </div>
      )}
      <div className="player-area">
        <Player />
      </div>
      <QueuePanel />
    </div>
  );
}
