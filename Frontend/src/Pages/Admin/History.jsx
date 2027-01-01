import { useEffect, useState } from 'react';
import { api } from '../../api';
import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconBox,
  IconPlus,
  IconSwap,
} from '../../Elements/Icons';
import Modal from '../../Elements/Modal';

const emptyForm = { produitId: '', type: 'ENTREE', quantite: '1', motif: '' };

function formatMvtDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const day = d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `${day} · ${time}`;
}

export default function History() {
  const [mouvements, setMouvements] = useState([]);
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterProduit, setFilterProduit] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function reloadAll() {
    const [m, p] = await Promise.all([api('/mouvements-stock'), api('/produits')]);
    setMouvements(m);
    setProduits(p);
  }

  useEffect(() => {
    let active = true;
    Promise.all([api('/mouvements-stock'), api('/produits')])
      .then(([m, p]) => {
        if (!active) return;
        setMouvements(m);
        setProduits(p);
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
    setForm({
      ...emptyForm,
      produitId: produits[0]?.id ? String(produits[0].id) : '',
    });
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(m) {
    setEditing(m);
    setForm({
      produitId: String(m.produit?.id ?? ''),
      type: m.type,
      quantite: String(m.quantite),
      motif: m.motif ?? '',
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    const body = {
      produitId: Number.parseInt(form.produitId, 10),
      type: form.type,
      quantite: Number.parseInt(form.quantite, 10),
      motif: form.motif.trim() || null,
    };

    try {
      if (editing) {
        await api(`/mouvements-stock/${editing.id}`, { method: 'PUT', body });
      } else {
        await api('/mouvements-stock', { method: 'POST', body });
      }
      setModalOpen(false);
      setError('');
      await reloadAll();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(m) {
    if (!window.confirm('Supprimer ce mouvement ? Le stock du produit sera réajusté.')) return;
    setError('');
    try {
      await api(`/mouvements-stock/${m.id}`, { method: 'DELETE' });
      await reloadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  const filtered = mouvements.filter((m) => {
    const matchType = !filterType || m.type === filterType;
    const matchProduit = !filterProduit || String(m.produit?.id) === filterProduit;
    return matchType && matchProduit;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm font-medium text-[#78736b]">
        <span className="mr-2.5 h-2 w-2 animate-pulse rounded-full bg-[#f08057]" />
        Chargement de l’historique…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Journal / Opérations</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1e1d1b] sm:text-3xl">
            Mouvements de stock
          </h1>
          <p className="mt-1 text-sm text-[#78736b]">
            {mouvements.length} mouvement(s) enregistré(s)
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={openCreate}
          disabled={produits.length === 0}
        >
          <IconPlus className="h-4 w-4" />
          Nouveau mouvement
        </button>
      </div>

      {error && (
        <p className="alert-banner" role="alert">
          {error}
        </p>
      )}

      <div className="card flex flex-wrap items-center gap-3 p-3.5">
        <div className="inline-flex rounded-lg border border-[#e2dcd2] bg-[#f6f3ee] p-0.5">
          {[
            { value: '', label: 'Tous' },
            { value: 'ENTREE', label: 'Entrées' },
            { value: 'SORTIE', label: 'Sorties' },
          ].map((opt) => (
            <button
              key={opt.value || 'all'}
              type="button"
              onClick={() => setFilterType(opt.value)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                filterType === opt.value
                  ? 'bg-[#1e1d1b] text-white'
                  : 'text-[#5d5952] hover:text-[#1e1d1b]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <select
          className="input max-w-xs"
          value={filterProduit}
          onChange={(e) => setFilterProduit(e.target.value)}
        >
          <option value="">Tous les produits</option>
          {produits.map((p) => (
            <option key={p.id} value={String(p.id)}>{p.nom}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <span className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#e5e0d7] bg-[#f4f1ec] text-[#78736b]">
              <IconSwap className="h-5 w-5" />
            </span>
            <p className="text-sm font-medium text-[#4e4b45]">Aucun mouvement trouvé.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-5 py-3">Produit</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Quantité</th>
                  <th className="px-4 py-3">Référence</th>
                  <th className="px-4 py-3">Motif</th>
                  <th className="px-4 py-3">Opérateur</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee9e0]">
                {filtered.map((m) => {
                  const isEntry = m.type === 'ENTREE';
                  return (
                    <tr key={m.id} className="transition hover:bg-[#faf8f4]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#e5e0d7] bg-[#f4f1ec] text-[#6d6861]">
                            <IconBox className="h-4 w-4" />
                          </span>
                          <span className="font-semibold text-[#1e1d1b]">{m.produit?.nom}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={isEntry ? 'badge-entree' : 'badge-sortie'}>
                          {isEntry ? (
                            <IconArrowDownRight className="h-3 w-3" />
                          ) : (
                            <IconArrowUpRight className="h-3 w-3" />
                          )}
                          {isEntry ? 'Entrée' : 'Sortie'}
                        </span>
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono text-[13px] font-semibold tabular-nums ${
                          isEntry ? 'text-[#c44f2c]' : 'text-[#1e1d1b]'
                        }`}
                      >
                        {isEntry ? '+' : '-'}{m.quantite} unités
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[12px] text-[#6d6861]">
                        MVT-{String(m.id).padStart(4, '0')}
                      </td>
                      <td className="px-4 py-3.5 text-[#5d5952]">{m.motif || '—'}</td>
                      <td className="px-4 py-3.5 text-[#78736b]">{m.utilisateur?.nom}</td>
                      <td className="px-4 py-3.5 font-mono text-[12px] text-[#78736b]">
                        {formatMvtDate(m.dateMouvement)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(m)}
                            className="rounded-md border border-[#ded8ce] bg-white px-2.5 py-1 text-xs font-medium text-[#4e4b45] transition hover:bg-[#f4f1ec]"
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(m)}
                            className="btn-danger px-2.5 py-1"
                          >
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <Modal
          eyebrow="Journal"
          title={editing ? 'Modifier le mouvement' : 'Nouveau mouvement'}
          onClose={() => setModalOpen(false)}
        >
          <form className="space-y-4" onSubmit={handleSave}>
            <div>
              <label className="label">Produit</label>
              <select
                className="input"
                value={form.produitId}
                onChange={(e) => setForm({ ...form, produitId: e.target.value })}
                required
              >
                <option value="">Choisir…</option>
                {produits.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.nom} (stock : {p.quantite})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Type</label>
                <select
                  className="input"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="ENTREE">Entrée (+)</option>
                  <option value="SORTIE">Sortie (-)</option>
                </select>
              </div>
              <div>
                <label className="label">Quantité</label>
                <input
                  className="input font-mono"
                  type="number"
                  min="1"
                  value={form.quantite}
                  onChange={(e) => setForm({ ...form, quantite: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Motif (optionnel)</label>
              <input
                className="input"
                value={form.motif}
                onChange={(e) => setForm({ ...form, motif: e.target.value })}
                maxLength={255}
                placeholder="Ex : Livraison fournisseur, vente…"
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
