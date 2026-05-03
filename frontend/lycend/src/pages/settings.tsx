import React, { useState, useEffect } from 'react';
import { useAuth } from '@providers/AuthContext';
import { useTheme } from '@shared/providers/ThemeContext';
import { Settings, Palette } from 'lucide-react';
import { cn } from '@lib/utils';

type Tab = 'profile' | 'appearance';

const tabs = [
  { id: 'profile', label: 'Perfil', icon: Settings },
  { id: 'appearance', label: 'Aparência', icon: Palette },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  const [activeTab, setActiveTab] = useState<Tab>('profile');

  const [formData, setFormData] = useState({
    username: '',
    email: '',
  });

  const isIntra =
    user && 'provider' in user && user.provider === 'intra';

  useEffect(() => {
    if (!user) return;

    const username =
      (user as any).username ||
      (user as any).login ||
      (user as any).display_name ||
      (user as any).name ||
      '';

    setFormData({
      username,
      email: (user as any).email || '',
    });
  }, [user]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[var(--color-background)] text-[var(--color-text-base)] transition-colors duration-300">

      {/* SIDEBAR */}
      <aside className="w-full md:w-72 p-4 md:p-6 border-b md:border-b-0 md:border-r border-[var(--color-border)]">
        <h1 className="text-xl font-bold mb-4 md:mb-6">
          Definições
        </h1>

        <nav className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible">
          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg whitespace-nowrap transition",
                  activeTab === tab.id
                    ? 'bg-[var(--color-spotify-tinted-base)]'
                    : 'text-[var(--color-text-subdued)] hover:bg-[var(--color-spotify-tinted-base)]'
                )}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* CONTENT */}
      <main className="flex-1 p-4 md:p-10">

        {/* PROFILE */}
        {activeTab === 'profile' && (
          <div className="max-w-xl space-y-6">

            <h2 className="text-2xl font-bold">
              Perfil
            </h2>

            <div className="bg-[var(--color-spotify-base)] rounded-xl p-5 space-y-5">

              <div>
                <p className="text-sm text-[var(--color-text-subdued)]">
                  Username
                </p>
                <p className="text-lg font-medium">
                  {formData.username}
                </p>
              </div>

              <div>
                <p className="text-sm text-[var(--color-text-subdued)]">
                  Email
                </p>
                <p className="text-lg font-medium">
                  {formData.email}
                </p>
              </div>

            </div>

            {isIntra && (
              <div className="bg-[var(--color-spotify-base)] border-l-4 border-green-500 p-4 rounded-r-lg">
                <p className="text-green-500 font-medium">
                  Conta 42 (Intra)
                </p>
                <p className="text-sm text-[var(--color-text-subdued)] mt-1">
                  Username e email são geridos pela 42.
                </p>
              </div>
            )}

          </div>
        )}

        {/* APPEARANCE */}
        {activeTab === 'appearance' && (
          <div className="max-w-xl space-y-6">

            <h2 className="text-2xl font-bold">
              Aparência
            </h2>

            <div className="bg-[var(--color-spotify-base)] rounded-xl p-5 space-y-6">

              <div>
                <p className="text-sm text-[var(--color-text-subdued)] mb-2">
                  Tema
                </p>

                <select
                  value={theme}
                  onChange={(e) =>
                    setTheme(e.target.value as 'dark' | 'light')
                  }
                  className="w-full px-4 py-3 rounded-lg outline-none bg-[var(--color-spotify-elevated-base)] text-[var(--color-text-base)]"
                >
                  <option value="dark">Escuro</option>
                  <option value="light">Claro</option>
                </select>
              </div>

              <div>
                <p className="text-sm text-[var(--color-text-subdued)] mb-2">
                  Idioma
                </p>

                <select
                  defaultValue="pt"
                  className="w-full px-4 py-3 rounded-lg outline-none bg-[var(--color-spotify-elevated-base)] text-[var(--color-text-base)]"
                >
                  <option value="pt">Português</option>
                  <option value="en">English</option>
                  <option value="fr">Français</option>
                </select>

                <p className="text-xs text-[var(--color-text-subdued)] mt-2">
                  Idioma em desenvolvimento.
                </p>
              </div>

            </div>

          </div>
        )}

      </main>
    </div>
  );
}