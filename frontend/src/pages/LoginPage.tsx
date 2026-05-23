import { useState, useEffect, FormEvent } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../api/client';
import { useAuthStore } from '../stores/auth.store';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [businessName, setBusinessName] = useState('Sistema POS');
  const setAuth = useAuthStore((s) => s.setAuth);
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/settings/public').then(({ data }) => {
      if (data.businessName) setBusinessName(data.businessName);
    }).catch(() => {});
  }, []);

  // Already logged in — redirect
  if (token) {
    return <Navigate to={user?.role === 'ADMIN' ? '/dashboard' : '/pos'} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { username, password });
      setAuth(data.access_token, data.user);
      const target = data.user.role === 'ADMIN' ? '/dashboard' : '/pos';
      navigate(target, { replace: true });
      return;
    } catch {
      toast.error('Credenciales inválidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          background: linear-gradient(135deg, #0a0e27 0%, #0d1435 25%, #111d4a 50%, #0d1435 75%, #0a0e27 100%);
          position: relative;
          overflow: hidden;
        }

        /* Animated background orbs */
        .login-page::before,
        .login-page::after {
          content: '';
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.3;
          animation: float 8s ease-in-out infinite;
        }

        .login-page::before {
          width: 400px;
          height: 400px;
          background: var(--color-primary);
          top: -100px;
          right: -100px;
          animation-delay: 0s;
        }

        .login-page::after {
          width: 350px;
          height: 350px;
          background: var(--color-primary-hover);
          bottom: -80px;
          left: -80px;
          animation-delay: -4s;
        }

        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -30px) scale(1.05); }
          66% { transform: translate(-20px, 20px) scale(0.95); }
        }

        /* Subtle grid pattern overlay */
        .login-bg-pattern {
          position: absolute;
          inset: 0;
          background-image: 
            linear-gradient(rgba(30, 64, 175, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(30, 64, 175, 0.03) 1px, transparent 1px);
          background-size: 60px 60px;
          pointer-events: none;
        }

        /* Third floating orb */
        .login-orb {
          position: absolute;
          width: 250px;
          height: 250px;
          background: radial-gradient(circle, var(--color-primary) 0%, transparent 70%);
          border-radius: 50%;
          filter: blur(60px);
          opacity: 0.15;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          animation: pulse-orb 6s ease-in-out infinite;
        }

        @keyframes pulse-orb {
          0%, 100% { opacity: 0.15; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 0.25; transform: translate(-50%, -50%) scale(1.2); }
        }

        /* Glass card */
        .login-card {
          position: relative;
          z-index: 10;
          width: 100%;
          max-width: 420px;
          margin: 0 16px;
          background: rgba(15, 23, 60, 0.6);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(30, 64, 175, 0.2);
          border-radius: 24px;
          padding: 48px 40px;
          box-shadow:
            0 0 0 1px rgba(255, 255, 255, 0.05),
            0 25px 50px rgba(0, 0, 0, 0.4),
            0 0 100px rgba(30, 64, 175, 0.08);
          animation: card-enter 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          opacity: 0;
          transform: translateY(20px);
        }

        @keyframes card-enter {
          to { opacity: 1; transform: translateY(0); }
        }

        /* Decorative top glow line */
        .login-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 60%;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--color-primary), transparent);
          border-radius: 2px;
        }

        /* Logo / Icon area */
        .login-logo {
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 12px;
        }

        .login-logo-icon {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 24px rgba(30, 64, 175, 0.3);
          animation: logo-pulse 3s ease-in-out infinite;
        }

        @keyframes logo-pulse {
          0%, 100% { box-shadow: 0 8px 24px rgba(30, 64, 175, 0.3); }
          50% { box-shadow: 0 8px 32px rgba(30, 64, 175, 0.5); }
        }

        .login-logo-icon svg {
          width: 28px;
          height: 28px;
          color: white;
        }

        .login-title {
          color: #ffffff;
          font-size: 1.5rem;
          font-weight: 700;
          text-align: center;
          margin-bottom: 4px;
          letter-spacing: -0.025em;
        }

        .login-subtitle {
          color: rgba(148, 163, 198, 0.8);
          font-size: 0.875rem;
          font-weight: 400;
          text-align: center;
          margin-bottom: 36px;
        }

        /* Input groups */
        .login-input-group {
          position: relative;
          margin-bottom: 20px;
        }

        .login-input-label {
          display: block;
          font-size: 0.75rem;
          font-weight: 500;
          color: rgba(148, 163, 198, 0.7);
          margin-bottom: 8px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          transition: color 0.3s ease;
        }

        .login-input-label.focused {
          color: var(--color-primary);
        }

        .login-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .login-input-icon {
          position: absolute;
          left: 16px;
          color: rgba(148, 163, 198, 0.4);
          transition: color 0.3s ease;
          pointer-events: none;
          z-index: 2;
        }

        .login-input-icon.focused {
          color: var(--color-primary);
        }

        .login-input-icon svg {
          width: 18px;
          height: 18px;
        }

        .login-input {
          width: 100%;
          padding: 14px 16px 14px 48px;
          background: rgba(10, 14, 39, 0.5);
          border: 1px solid rgba(30, 64, 175, 0.15);
          border-radius: 12px;
          color: #e2e8f0;
          font-size: 0.9375rem;
          font-family: 'Inter', sans-serif;
          outline: none;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-sizing: border-box;
        }

        .login-input::placeholder {
          color: rgba(148, 163, 198, 0.3);
        }

        .login-input:focus {
          border-color: var(--color-primary);
          background: rgba(10, 14, 39, 0.8);
          box-shadow: 0 0 0 3px rgba(30, 64, 175, 0.15), 0 0 20px rgba(30, 64, 175, 0.1);
        }

        .login-input:hover:not(:focus) {
          border-color: rgba(30, 64, 175, 0.3);
        }

        /* Submit button */
        .login-btn {
          width: 100%;
          padding: 14px 24px;
          margin-top: 12px;
          border: none;
          border-radius: 12px;
          font-size: 0.9375rem;
          font-weight: 600;
          font-family: 'Inter', sans-serif;
          color: white;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
          box-shadow: 0 4px 16px rgba(30, 64, 175, 0.3);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          letter-spacing: 0.02em;
        }

        .login-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 50%);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .login-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(30, 64, 175, 0.45);
        }

        .login-btn:hover:not(:disabled)::before {
          opacity: 1;
        }

        .login-btn:active:not(:disabled) {
          transform: translateY(0);
          box-shadow: 0 4px 16px rgba(30, 64, 175, 0.3);
        }

        .login-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* Loading spinner */
        .login-spinner {
          display: inline-block;
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          vertical-align: middle;
          margin-right: 8px;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Footer */
        .login-footer {
          text-align: center;
          margin-top: 28px;
          padding-top: 20px;
          border-top: 1px solid rgba(30, 64, 175, 0.1);
        }

        .login-footer-text {
          font-size: 0.75rem;
          color: rgba(148, 163, 198, 0.4);
          letter-spacing: 0.02em;
        }

        /* Particles (decorative dots) */
        .login-particles {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .login-particle {
          position: absolute;
          width: 3px;
          height: 3px;
          background: var(--color-primary);
          border-radius: 50%;
          opacity: 0;
          animation: particle-float 10s linear infinite;
        }

        .login-particle:nth-child(1) { left: 10%; animation-delay: 0s; animation-duration: 12s; }
        .login-particle:nth-child(2) { left: 25%; animation-delay: -2s; animation-duration: 10s; }
        .login-particle:nth-child(3) { left: 40%; animation-delay: -4s; animation-duration: 14s; }
        .login-particle:nth-child(4) { left: 60%; animation-delay: -6s; animation-duration: 11s; }
        .login-particle:nth-child(5) { left: 75%; animation-delay: -8s; animation-duration: 13s; }
        .login-particle:nth-child(6) { left: 90%; animation-delay: -3s; animation-duration: 9s; }

        @keyframes particle-float {
          0% { transform: translateY(100vh); opacity: 0; }
          10% { opacity: 0.3; }
          90% { opacity: 0.3; }
          100% { transform: translateY(-20px); opacity: 0; }
        }
      `}</style>

      <div className="login-page">
        {/* Background pattern */}
        <div className="login-bg-pattern" />

        {/* Floating orb */}
        <div className="login-orb" />

        {/* Floating particles */}
        <div className="login-particles">
          <div className="login-particle" />
          <div className="login-particle" />
          <div className="login-particle" />
          <div className="login-particle" />
          <div className="login-particle" />
          <div className="login-particle" />
        </div>

        {/* Login card */}
        <form onSubmit={handleSubmit} className="login-card" autoComplete="off">
          {/* Logo */}
          <div className="login-logo">
            <div className="login-logo-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
            </div>
          </div>

          <h1 className="login-title">{businessName}</h1>
          <p className="login-subtitle">Ingresa tus credenciales para continuar</p>

          {/* Username */}
          <div className="login-input-group">
            <label className={`login-input-label ${focusedField === 'username' ? 'focused' : ''}`}>
              Usuario
            </label>
            <div className="login-input-wrapper">
              <span className={`login-input-icon ${focusedField === 'username' ? 'focused' : ''}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </span>
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onFocus={() => setFocusedField('username')}
                onBlur={() => setFocusedField(null)}
                className="login-input"
                placeholder="Tu nombre de usuario"
                autoFocus
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="login-input-group">
            <label className={`login-input-label ${focusedField === 'password' ? 'focused' : ''}`}>
              Contraseña
            </label>
            <div className="login-input-wrapper">
              <span className={`login-input-icon ${focusedField === 'password' ? 'focused' : ''}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                className="login-input"
                placeholder="Tu contraseña"
                required
              />
            </div>
          </div>

          {/* Submit */}
          <button
            id="login-submit"
            type="submit"
            disabled={loading}
            className="login-btn"
          >
            {loading ? (
              <>
                <span className="login-spinner" />
                Ingresando...
              </>
            ) : (
              'Ingresar'
            )}
          </button>

          {/* Footer */}
          <div className="login-footer">
            <p className="login-footer-text">© {new Date().getFullYear()} {businessName}</p>
          </div>
        </form>
      </div>
    </>
  );
}
