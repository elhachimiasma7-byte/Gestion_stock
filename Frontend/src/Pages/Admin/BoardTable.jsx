import { useEffect, useState } from 'react';
import { api } from '../../api';
import { IconPlus, IconShield } from '../../Elements/Icons';
import Modal from '../../Elements/Modal';

const emptyUser = { nom: '', email: '', password: '', isAdmin: false };

export default function BoardTable({ user: currentUser }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyUser);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function reload() {
    setUsers(await api('/users'));
  }

  useEffect(() => {
    let active = true;
    api('/users')
      .then((data) => {
        if (active) setUsers(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyUser);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(u) {
    setEditing(u);
    setForm({
      nom: u.nom,
      email: u.email,
      password: '',
      isAdmin: u.roles.includes('ROLE_ADMIN'),
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    const roles = form.isAdmin ? ['ROLE_ADMIN'] : ['ROLE_USER'];
    const body = {
      nom: form.nom.trim(),
      email: form.email.trim(),
      roles,
      ...(form.password ? { password: form.password } : {}),
    };

    try {
      if (editing) {
        await api(`/users/${editing.id}`, { method: 'PUT', body });
      } else {
        await api('/users', { method: 'POST', body });
      }
      setModalOpen(false);
      setError('');
      await reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(u) {
    if (!window.confirm(`Supprimer l’utilisateur « ${u.nom} » ?`)) return;
    setError('');
    try {
      await api(`/users/${u.id}`, { method: 'DELETE' });
      await reload();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm font-medium text-[#78736b]">
        <span className="mr-2.5 h-2 w-2 animate-pulse rounded-full bg-[#f08057]" />
        Chargement des utilisateurs…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Administration / Accès</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1e1d1b] sm:text-3xl">
            Utilisateurs
          </h1>
          <p className="mt-1 text-sm text-[#78736b]">{users.length} compte(s)</p>
        </div>
        <button type="button" className="btn-primary" onClick={openCreate}>
          <IconPlus className="h-4 w-4" />
          Nouvel utilisateur
        </button>
      </div>

      {error && (
        <p className="alert-banner" role="alert">
          {error}
        </p>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="table-head">
              <tr>
                <th className="px-5 py-3">Utilisateur</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Rôle</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eee9e0]">
              {users.map((u) => {
                const admin = u.roles.includes('ROLE_ADMIN');
                const isSelf = u.id === currentUser.id;
                const initials = (u.nom || 'U')
                  .split(/\s+/)
                  .map((part) => part[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <tr key={u.id} className="transition hover:bg-[#faf8f4]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold ${
                            admin
                              ? 'border border-[#eed4c5] bg-[#fbf0e9] text-[#c44f2c]'
                              : 'border border-[#e5e0d7] bg-[#f4f1ec] text-[#5d5952]'
                          }`}
                        >
                          {initials}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#1e1d1b]">{u.nom}</span>
                          {isSelf && (
                            <span className="rounded border border-[#ded8ce] bg-[#f4f1ec] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#78736b]">
                              Vous
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[#5d5952]">{u.email}</td>
                    <td className="px-4 py-3.5">
                      <span className={admin ? 'badge-entree' : 'badge-sortie'}>
                        {admin && <IconShield className="h-3 w-3" />}
                        {admin ? 'Admin' : 'Employé'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          className="rounded-md border border-[#ded8ce] bg-white px-2.5 py-1 text-xs font-medium text-[#4e4b45] transition hover:bg-[#f4f1ec]"
                        >
                          Modifier
                        </button>
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => handleDelete(u)}
                            className="btn-danger px-2.5 py-1"
                          >
                            Supprimer
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <Modal
          eyebrow="Administration"
          title={editing ? 'Modifier l’utilisateur' : 'Nouvel utilisateur'}
          onClose={() => setModalOpen(false)}
        >
          <form className="space-y-4" onSubmit={handleSave}>
            <div>
              <label className="label">Nom</label>
              <input
                className="input"
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
                maxLength={100}
                required
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                maxLength={180}
                required
              />
            </div>
            <div>
              <label className="label">
                Mot de passe {editing ? '(laisser vide pour conserver)' : ''}
              </label>
              <input
                className="input"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                minLength={8}
                required={!editing}
                placeholder={editing ? '••••••••' : '8 caractères minimum'}
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#e5e0d7] bg-[#faf8f4] px-3.5 py-2.5 text-sm font-medium text-[#2c2a27]">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-[#cfc7ba] accent-[#c44f2c]"
                checked={form.isAdmin}
                disabled={editing?.id === currentUser.id}
                onChange={(e) => setForm({ ...form, isAdmin: e.target.checked })}
              />
              Administrateur (ROLE_ADMIN)
            </label>

            {formError && (
              <p className="alert-banner" role="alert">
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-[#ece7de] pt-4">
              <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                Annuler
              </button>
              <button className="btn-primary" disabled={saving}>
                {saving ? 'Enregistrement…' : editing ? 'Mettre à jour' : 'Créer'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
