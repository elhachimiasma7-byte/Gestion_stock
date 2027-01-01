import { useEffect, useState } from 'react';
import { api, isAdmin } from '../../api';
import { IconPlus, IconUsers } from '../../Elements/Icons';
import Modal from '../../Elements/Modal';

const emptyForm = { nom: '', telephone: '', email: '', adresse: '' };

export default function FournisseursPage({ user }) {
  const admin = isAdmin(user);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function reload() {
    setFournisseurs(await api('/fournisseurs'));
  }

  useEffect(() => {
    let active = true;
    api('/fournisseurs')
      .then((data) => {
        if (active) setFournisseurs(data);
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
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(f) {
    setEditing(f);
    setForm({
      nom: f.nom,
      telephone: f.telephone ?? '',
      email: f.email ?? '',
      adresse: f.adresse ?? '',
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    const body = {
      nom: form.nom.trim(),
      telephone: form.telephone.trim() || null,
      email: form.email.trim() || null,
      adresse: form.adresse.trim() || null,
    };

    try {
      if (editing) {
        await api(`/fournisseurs/${editing.id}`, { method: 'PUT', body });
      } else {
        await api('/fournisseurs', { method: 'POST', body });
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

  async function handleDelete(f) {
    if (!window.confirm(`Supprimer le fournisseur « ${f.nom} » ?`)) return;
    setError('');
    try {
      await api(`/fournisseurs/${f.id}`, { method: 'DELETE' });
      await reload();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm font-medium text-[#78736b]">
        <span className="mr-2.5 h-2 w-2 animate-pulse rounded-full bg-[#f08057]" />
        Chargement des fournisseurs…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Partenaires / Approvisionnement</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1e1d1b] sm:text-3xl">
            Fournisseurs
          </h1>
          <p className="mt-1 text-sm text-[#78736b]">{fournisseurs.length} fournisseur(s)</p>
        </div>
        {admin && (
          <button type="button" className="btn-primary" onClick={openCreate}>
            <IconPlus className="h-4 w-4" />
            Nouveau fournisseur
          </button>
        )}
      </div>

      {error && (
        <p className="alert-banner" role="alert">
          {error}
        </p>
      )}

      <div className="card overflow-hidden">
        {fournisseurs.length === 0 ? (
          <div className="p-12 text-center">
            <span className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#e5e0d7] bg-[#f4f1ec] text-[#78736b]">
              <IconUsers className="h-5 w-5" />
            </span>
            <p className="text-sm font-medium text-[#4e4b45]">Aucun fournisseur enregistré.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-5 py-3">Fournisseur</th>
                  <th className="px-4 py-3">Téléphone</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Adresse</th>
                  {admin && <th className="px-5 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee9e0]">
                {fournisseurs.map((f) => (
                  <tr key={f.id} className="transition hover:bg-[#faf8f4]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#e5e0d7] bg-[#f4f1ec] font-mono text-xs font-semibold text-[#c44f2c]">
                          {(f.nom || 'F').slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-semibold text-[#1e1d1b]">{f.nom}</p>
                          <p className="font-mono text-[11px] text-[#8d877f]">
                            FRN-{String(f.id).padStart(3, '0')}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12.5px] text-[#5d5952]">
                      {f.telephone || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-[#5d5952]">{f.email || '—'}</td>
                    <td className="px-4 py-3.5 text-[#78736b]">{f.adresse || '—'}</td>
                    {admin && (
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(f)}
                            className="rounded-md border border-[#ded8ce] bg-white px-2.5 py-1 text-xs font-medium text-[#4e4b45] transition hover:bg-[#f4f1ec]"
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(f)}
                            className="btn-danger px-2.5 py-1"
                          >
                            Supprimer
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <Modal
          eyebrow="Partenaire"
          title={editing ? 'Modifier le fournisseur' : 'Nouveau fournisseur'}
          onClose={() => setModalOpen(false)}
        >
          <form className="space-y-4" onSubmit={handleSave}>
            <div>
              <label className="label">Nom</label>
              <input
                className="input"
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
                maxLength={150}
                required
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Téléphone</label>
                <input
                  className="input font-mono"
                  value={form.telephone}
                  onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                  maxLength={30}
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  className="input"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  maxLength={150}
                />
              </div>
            </div>
            <div>
              <label className="label">Adresse</label>
              <input
                className="input"
                value={form.adresse}
                onChange={(e) => setForm({ ...form, adresse: e.target.value })}
                maxLength={255}
              />
            </div>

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
