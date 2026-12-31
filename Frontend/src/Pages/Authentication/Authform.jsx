import { useState } from 'react';
import { api } from '../../api';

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
      if (isRegister) await api('/register', { method: 'POST', body: form });
      await api('/login', { method: 'POST', body: { email: form.email, password: form.password } });
      onLogin(await api('/users/me'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h1>{isRegister ? 'Créer un compte' : 'Connexion'}</h1>

      {isRegister && (
        <label>
          Nom
          <input name="nom" value={form.nom} onChange={change} maxLength={100} required />
        </label>
      )}
      <label>
        Email
        <input type="email" name="email" value={form.email} onChange={change} required />
      </label>
      <label>
        Mot de passe
        <input type="password" name="password" value={form.password} onChange={change}
          minLength={isRegister ? 8 : undefined} required />
      </label>

      {error && <p className="error" role="alert">{error}</p>}

      <button disabled={loading}>
        {loading ? 'Patientez…' : isRegister ? 'Créer un compte' : 'Se connecter'}
      </button>
      <button type="button" className="link" onClick={() => { setIsRegister(!isRegister); setError(''); }}>
        {isRegister ? 'J’ai déjà un compte' : 'Créer un compte'}
      </button>
    </form>
  );
}