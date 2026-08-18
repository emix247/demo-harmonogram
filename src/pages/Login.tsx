import { useState } from 'react';
import { useAppStore } from '../store/appStore';
import { Lock, Eye, EyeOff } from 'lucide-react';

interface Props {
  onLogin: (userId: string) => void;
}

export default function Login({ onLogin }: Props) {
  const { users } = useAppStore();
  const [loginName, setLoginName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(
      u => u.loginName === loginName && u.password === password
    );
    const isDefault = loginName === 'demo' && password === 'demo123';
    if (user || isDefault) {
      const userId = user?.id ?? 'u1';
      sessionStorage.setItem('harmonogram-auth', userId);
      onLogin(userId);
    } else {
      setError('Nesprávné přihlašovací údaje');
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: '#253631' }}
    >
      {/* Subtle grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(#c79c50 1px, transparent 1px), linear-gradient(90deg, #c79c50 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="w-full max-w-sm relative z-10">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#c79c50' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1d2a26" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <span className="text-xl font-bold" style={{ color: '#f0e9da' }}>Harmonogram staveb</span>
          </div>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-7 shadow-2xl"
          style={{ backgroundColor: '#2e423c', border: '1px solid #435550' }}
        >
          <div className="flex items-center gap-2 mb-6">
            <Lock size={16} style={{ color: '#c79c50' }} />
            <h2 className="font-semibold text-sm" style={{ color: '#f0e9da' }}>Přihlášení do systému</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#839590' }}>
                Přihlašovací jméno
              </label>
              <input
                type="text"
                value={loginName}
                onChange={e => { setLoginName(e.target.value); setError(''); }}
                className="w-full rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: '#344540',
                  border: '1px solid #435550',
                  color: '#f0e9da',
                  // @ts-ignore
                  '--tw-ring-color': '#c79c50',
                }}
                autoFocus
                autoComplete="username"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#839590' }}>
                Heslo
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  className="w-full rounded-lg px-3 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: '#344540',
                    border: '1px solid #435550',
                    color: '#f0e9da',
                  }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: '#839590' }}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Skrýt heslo' : 'Zobrazit heslo'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm" style={{ color: '#f87171' }}>{error}</p>
            )}

            <button
              type="submit"
              className="w-full font-semibold py-2.5 rounded-lg text-sm transition-colors mt-1"
              style={{ backgroundColor: '#c79c50', color: '#1d2a26' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#b8893e')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#c79c50')}
            >
              Přihlásit se
            </button>
          </form>
        </div>

        <p className="text-center text-xs mt-5" style={{ color: '#839590' }}>
          Harmonogram staveb · Demo verze · demo / demo123
        </p>
      </div>
    </div>
  );
}
