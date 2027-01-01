import { useState } from 'react';
import { api } from '../../api';
import { BrandMark } from '../../Elements/Icons';
import IsometricPallet from '../../Elements/IsometricPallet';

export default function AuthForm({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ nom: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegister) {
        await api('/register', { method: 'POST', body: form });
      }
      await api('/login', {
        method: 'POST',
        body: { email: form.email, password: form.password },
      });
      onLogin(await api('/users/me'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-[#f4f1ec] lg:grid-cols-[1.08fr_1fr]">
      {/* Left architectural dark panel */}
      <aside className="hero-grid hidden flex-col justify-between border-r border-[#2d2b29] p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <BrandMark size="lg" />
          <div className="leading-tight">
            <p className="text-xl font-bold tracking-tight text-white">Sillage</p>
            <p className="text-xs font-medium text-[#9a9389]">Gestion de stock</p>
          </div>
        </div>

        <div className="my-auto py-8">
          <div className="mb-4 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[#a7a096]">
            <span className="h-2 w-2 rounded-full bg-[#f08057]" />
            <span>STK-01</span>
            <span className="text-[#5d5952]">/</span>
            <span>Pilotage d’entrepôt</span>
          </div>
          <h2 className="max-w-md text-4xl font-extrabold leading-[1.12] tracking-tight text-white">
            Maîtrisez chaque mouvement de votre stock.
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#b4aea5]">
            Suivez vos références, vos seuils d’alerte, vos fournisseurs et vos entrées/sorties depuis une interface claire et précise.
          </p>

          <div className="mt-10 max-w-md rounded-xl border border-white/[0.08] bg-[#191817]/70 p-4">
            <IsometricPallet className="h-auto w-full" />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] pt-6 font-mono text-[11px] uppercase tracking-[0.08em] text-[#78736b]">
          <span>Sillage / Inventaire</span>
          <span>FR · EUR</span>
        </div>
      </aside>

      {/* Right form panel */}
      <main className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[420px]">
          {/* Mobile brand */}
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <BrandMark />
            <div className="leading-tight">
              <p className="text-lg font-bold tracking-tight text-[#1e1d1b]">Sillage</p>
              <p className="text-[11px] font-medium text-[#78736b]">Gestion de stock</p>
            </div>
          </div>

          <div className="card p-8 shadow-sm">
            <div className="mb-6">
              <p className="eyebrow-accent mb-1">
                {isRegister ? 'Nouveau compte' : 'Accès sécurisé'}
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#1e1d1b]">
                {isRegister ? 'Créer un compte' : 'Connexion'}
              </h1>
              <p className="mt-1 text-sm text-[#78736b]">
                {isRegister
                  ? 'Renseignez vos informations pour accéder à l’entrepôt.'
                  : 'Connectez-vous à votre espace de gestion de stock.'}
              </p>
            </div>

            <form className="space-y-4" onSubmit={submit}>
              {isRegister && (
                <div>
                  <label className="label" htmlFor="nom">Nom</label>
                  <input
                    id="nom"
                    className="input"
                    name="nom"
                    value={form.nom}
                    onChange={change}
                    maxLength={100}
                    placeholder="Votre nom complet"
                    required
                  />
                </div>
              )}

              <div>
                <label className="label" htmlFor="email">Email</label>
                <input
                  id="email"
                  className="input"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={change}
                  placeholder="nom@exemple.com"
                  required
                />
              </div>

              <div>
                <label className="label" htmlFor="password">Mot de passe</label>
                <input
                  id="password"
                  className="input"
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={change}
                  minLength={isRegister ? 8 : undefined}
                  placeholder={isRegister ? '8 caractères minimum' : '••••••••'}
                  required
                />
              </div>

              {error && (
                <p className="alert-banner" role="alert">
                  {error}
                </p>
              )}

              <button className="btn-primary mt-2 w-full py-2.5" disabled={loading}>
                {loading ? 'Patientez…' : isRegister ? 'Créer un compte' : 'Se connecter'}
              </button>
            </form>

            <div className="mt-6 border-t border-[#ece7de] pt-5 text-center">
              <button
                type="button"
                className="text-sm font-semibold text-[#c44f2c] transition hover:text-[#9c3a1d]"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setError('');
                }}
              >
                {isRegister ? 'J’ai déjà un compte' : 'Créer un compte'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
