import { useState } from 'react';
import { useLocation } from 'wouter';
import { Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '@providers/AuthContext';

export default function Login() {
  const [, navigate] = useLocation();
  const { getOAuth42Url, login } = useAuth();
  const [oauth42Loading, setOAuth42Loading] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);
  const [geralError, setGeralError] = useState('');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleOAuth42Login = async () => {
    setGeralError('');
    setOAuth42Loading(true);

    try {
      const authUrl = await getOAuth42Url();
      if (!authUrl) throw new Error('URL de autenticação não encontrada');
      window.location.href = authUrl;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao conectar com 42';
      setGeralError(message);
      setOAuth42Loading(false);
    }
  };

  const handleLocalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeralError('');
    setLocalLoading(true);

    try {
      await login(email, password);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao fazer login';
      setGeralError(message);
      setLocalLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-stretch text-gray-900 font-sans">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img 
          src="/fundo/MOCA_LAYCEND.png" 
          alt="Lycend Experience" 
          className="absolute inset-0 w-full h-full object-cover" 
        />
        <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-8 py-12 bg-white">
        <div className="w-full max-w-[400px] flex flex-col gap-12">
          
          <div className="text-center space-y-2">
            <h1 className="text-6xl font-black tracking-tighter italic leading-none">
              LYCEND
            </h1>
            <div className="space-y-1">
              <p className="text-gray-400 text-[10px] uppercase tracking-[0.3em] font-bold">
                A música que você ouve,
              </p>
              <p className="text-black text-[11px] uppercase tracking-[0.15em] font-black">
                a experiência que você transcende.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-6 w-full max-w-sm mx-auto">
            {geralError && (
              <div className="w-full p-4 bg-red-50 border border-red-200 text-red-600 rounded-md text-[11px] font-bold uppercase flex items-center gap-2 tracking-wider animate-in fade-in slide-in-from-top-1">
                <AlertCircle size={16} />
                {geralError}
              </div>
            )}

            <form onSubmit={handleLocalLogin} className="w-full flex flex-col gap-4">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-zinc-100 text-black placeholder-gray-500 px-4 py-3 rounded-md text-sm outline-none focus:ring-2 focus:ring-[#22223b] transition-all"
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-zinc-100 text-black placeholder-gray-500 px-4 py-3 rounded-md text-sm outline-none focus:ring-2 focus:ring-[#22223b] transition-all"
                required
              />
              <button
                type="submit"
                disabled={localLoading}
                className="w-full py-3 rounded-md bg-[#22223b] text-white font-bold text-sm uppercase tracking-wider hover:bg-[#2a2a4d] transition-all disabled:opacity-50"
              >
                {localLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Entrar'}
              </button>
            </form>

            <div className="w-full flex items-center gap-4 text-gray-400">
              <div className="flex-1 h-px bg-gray-200"></div>
              <span className="text-[10px] font-bold uppercase tracking-widest">ou</span>
              <div className="flex-1 h-px bg-gray-200"></div>
            </div>

            <button
              type="button"
              disabled={oauth42Loading}
              onClick={handleOAuth42Login}
              className="group relative w-full py-3 rounded-md bg-transparent !text-black font-black text-xs uppercase tracking-[0.1em] flex items-center justify-center hover:!bg-black hover:!text-white transition-all duration-300 border-2 border-black disabled:opacity-50 active:scale-[0.98]"
            >
              {oauth42Loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <span className="text-black group-hover:text-white">Entrar com Intra</span>
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}