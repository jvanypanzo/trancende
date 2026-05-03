import { useState, FormEvent, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Eye, EyeOff, Loader2, Check } from 'lucide-react';
import { useAuth } from '@providers/AuthContext';
import { validateEmail, validatePassword, validateUsername } from '@lib/user-validation';
import { cn } from '@lib/utils';
import { Dialog, DialogContent } from '@ui/dialog/dialog';
import { getPasswordChecks } from '@shared/validation/password'; // Sua nova lógica
import TermsModalContent from './TermsModalContent';
import { PrivacyModalContent } from './PrivacyModalContent';

// Componente de Força da Senha usando sua nova lógica centralizada
function PasswordStrength({ value }: { value: string }) {
  if (!value) return null;
  
  const checks = getPasswordChecks(value);

  return (
    <div className="flex flex-col gap-1.5 mt-1">
      {checks.map((c) => (
        <div key={c.label} className="flex items-center gap-2">
          <div
            className={cn(
              'w-4 h-4 rounded-full flex items-center justify-center shrink-0',
              c.ok ? 'bg-[#1ed760]' : 'border border-gray-300'
            )}
          >
            {c.ok && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
          </div>
          <span className={cn('text-xs', c.ok ? 'text-gray-900' : 'text-gray-500')}>
            {c.label}
          </span>
        </div>
      ))}
    </div>
  );
}

interface InputFieldProps {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

function Field({ label, hint, error, children }: InputFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-gray-900 text-sm font-bold">{label}</label>
      {hint && <p className="text-gray-500 text-xs">{hint}</p>}
      {children}
      {error && <p className="text-red-500 text-xs font-medium">{error}</p>}
    </div>
  );
}

const inputBase =
  'w-full bg-white border rounded-md px-4 py-3 text-gray-900 text-sm placeholder:text-gray-400 outline-none transition-all duration-200 focus:border-black';

export default function Signup() {
  const [, navigate] = useLocation();
  const { signup, getOAuth42Url } = useAuth();

  // Estados
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [oauth42Loading, setOAuth42Loading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [openModal, setOpenModal] = useState<null | 'terms' | 'privacy'>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('termosAceitos') === 'true') {
      setTermsAccepted(true);
      setAgreed(true);
      localStorage.removeItem('termosAceitos');
    }
    if (localStorage.getItem('termosToast') === 'true') {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3500);
      localStorage.removeItem('termosToast');
    }
  }, []);

  const validateForm = () => {
    const e: Record<string, string> = {};
    if (!email.trim()) e.email = 'Por favor, insira seu e-mail.';
    else if (!validateEmail(email)) e.email = 'Este e-mail é inválido.';
    
    if (!username.trim()) e.username = 'Por favor, insira seu nome de usuário.';
    else if (!validateUsername(username.trim())) 
      e.username = 'Formato de nome de usuário inválido (mínimo 3 caracteres, apenas letras, números e _).';
    
    if (!password) e.password = 'Por favor, insira sua senha.';
    else if (!validatePassword(password)) e.password = 'A senha está muito fraca.';
    
    if (!agreed) e.agreed = 'Aceite os termos para continuar.';
    
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleOAuth42Signup = async () => {
    setErrors({});
    setOAuth42Loading(true);
    try {
      const authUrl = await getOAuth42Url();
      window.location.href = authUrl;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao conectar com 42';
      setErrors({ form: message });
      setOAuth42Loading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    try {
      setLoading(true);
      await signup(email, username, password, username);
      navigate('/');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Ocorreu um erro. Tente novamente.';
      setErrors({ form: message });
    } finally {
      setLoading(false);
    }
  };

  function handleAccept(type: 'terms' | 'privacy') {
    if (type === 'terms') {
      setTermsAccepted(true);
      if (privacyAccepted) setShowSuccess(true);
    } else {
      setPrivacyAccepted(true);
      if (termsAccepted) setShowSuccess(true);
    }
  }

  return (
    <div className="min-h-screen bg-white flex items-stretch text-gray-900">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img src="/fundo/moca_lycend_cadastro.png" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-8 py-12 bg-white">
        <div className="w-full max-w-[400px] flex flex-col gap-6 bg-white rounded-xl shadow-lg p-8">
          <div className="text-center">
            <h1 className="text-4xl font-black tracking-tight italic font-oswald">LYCEND</h1>
          </div>

          <div className="flex flex-col gap-2">
            <Dialog open={openModal !== null} onOpenChange={(v) => !v && setOpenModal(null)}>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="agree"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 cursor-pointer"
                />
                <label htmlFor="agree" className="text-gray-500 text-xs leading-relaxed flex flex-wrap gap-1 cursor-pointer">
                  Eu concordo com os
                  <button type="button" onClick={() => setOpenModal('terms')} className="text-black font-bold underline">Termos</button>
                  e a
                  <button type="button" onClick={() => setOpenModal('privacy')} className="text-black font-bold underline">Política</button>.
                </label>
              </div>
            </Dialog>
            {showSuccess && (
              <div className="flex items-center gap-2 bg-green-100 border border-green-300 text-green-800 rounded px-3 py-2 text-xs font-semibold">
                <Check className="w-4 h-4 text-green-600" /> Termos aceitos!
              </div>
            )}
            {errors.agreed && <p className="text-red-500 text-xs font-medium">{errors.agreed}</p>}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {errors.form && <div className="bg-red-50 text-red-700 p-2 rounded text-xs">{errors.form}</div>}

            <Field label="Endereço de e-mail" error={errors.email}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className={cn(inputBase, errors.email && 'border-red-400')}
              />
            </Field>

            <Field label="Nome de usuário" error={errors.username}>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="seu_usuario"
                className={cn(inputBase, errors.username && 'border-red-400')}
              />
            </Field>

            <Field label="Senha" error={errors.password}>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Senha forte"
                  className={cn(inputBase, errors.password && 'border-red-400', 'pr-10')}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </Field>

            <PasswordStrength value={password} />

            <button
              type="submit"
              disabled={loading || oauth42Loading}
              className="w-full py-3.5 bg-black text-white rounded-full font-bold hover:bg-zinc-800 disabled:bg-zinc-400 transition-colors flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin size={18}" /> : 'Registrar'}
            </button>

            <button
              type="button"
              onClick={handleOAuth42Signup}
              disabled={loading || oauth42Loading}
              className="w-full py-3.5 bg-[#22223b] text-white rounded-full font-bold hover:bg-[#2a2a4d] flex items-center justify-center gap-2"
            >
              {oauth42Loading ? <Loader2 className="animate-spin size={18}" /> : 'Registrar com Intra'}
            </button>
          </form>

          <div className="text-center text-sm">
            Já tem conta? <Link href="/login" className="font-bold underline">Entrar</Link>
          </div>
        </div>
      </div>
    </div>
  );
}