import { useEffect, useState } from 'react';
import { api, isAdmin } from '../../api';
import { IconPlus, IconTag } from '../../Elements/Icons';
import Modal from '../../Elements/Modal';

export default function CategoriePage({ user }) {
  const admin = isAdmin(user);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nom: '', description: '' });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function reload() {
    setCategories(await api('/categories'));
  }

  useEffect(() => {
    let active = true;
    api('/categories')
      .then((data) => {
        if (active) setCategories(data);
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
    setForm({ nom: '', description: '' });
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(cat) {
    setEditing(cat);
    setForm({ nom: cat.nom, description: cat.description ?? '' });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    const body = {
      nom: form.nom.trim(),
      description: form.description.trim() || null,
    };

    try {
      if (editing) {
        await api(`/categories/${editing.id}`, { method: 'PUT', body });
      } else {
        await api('/categories', { method: 'POST', body });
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

  async function handleDelete(cat) {
    if (!window.confirm(`Supprimer la catégorie « ${cat.nom} » ?`)) return;
    setError('');
    try {
      await api(`/categories/${cat.id}`, { method: 'DELETE' });
      await reload();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm font-medium text-[#78736b]">
        <span className="mr-2.5 h-2 w-2 animate-pulse rounded-full bg-[#f08057]" />
        Chargement des catégories…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Organisation / Familles</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1e1d1b] sm:text-3xl">
            Catégories
          </h1>
          <p className="mt-1 text-sm text-[#78736b]">{categories.length} catégorie(s)</p>
        </div>
        {admin && (
          <button type="button" className="btn-primary" onClick={openCreate}>
            <IconPlus className="h-4 w-4" />
            Nouvelle catégorie
          </button>
        )}
      </div>

      {error && (
        <p className="alert-banner" role="alert">
          {error}
        </p>
      )}

      {categories.length === 0 ? (
        <div className="card p-12 text-center">
          <span className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#e5e0d7] bg-[#f4f1ec] text-[#78736b]">
            <IconTag className="h-5 w-5" />
          </span>
          <p className="text-sm font-medium text-[#4e4b45]">Aucune catégorie enregistrée.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="card flex flex-col justify-between p-5 transition hover:border-[#cfc7ba]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e5e0d7] bg-[#f4f1ec] text-[#c44f2c]">
                    <IconTag className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-[11px] text-[#9a9389]">
                    CAT-{String(cat.id).padStart(3, '0')}
                  </span>
                </div>
                <h2 className="mt-4 text-base font-bold text-[#1e1d1b]">{cat.nom}</h2>
                <p className="mt-1 text-sm leading-relaxed text-[#78736b]">
                  {cat.description || 'Aucune description.'}
                </p>
              </div>
              {admin && (
                <div className="mt-5 flex justify-end gap-2 border-t border-[#eee9e0] pt-3.5">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="rounded-md border border-[#ded8ce] bg-white px-2.5 py-1 text-xs font-medium text-[#4e4b45] transition hover:bg-[#f4f1ec]"
                  >
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    className="btn-danger px-2.5 py-1"
                  >
                    Supprimer
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <Modal
          eyebrow="Organisation"
          title={editing ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
          onClose={() => setModalOpen(false)}
        >
          <form className="space-y-4" onSubmit={handleSave}>
            <div>
              <label className="label">Nom</label>
              <input
                className="input"
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
                maxLength={255}
                required
              />
            </div>
            <div>
              <label className="label">Description (optionnelle)</label>
              <textarea
                className="input"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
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
