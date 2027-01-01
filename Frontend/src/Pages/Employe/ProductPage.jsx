import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, isAdmin } from '../../api';
import { IconAlert, IconBox, IconPlus, IconSearch, IconSwap } from '../../Elements/Icons';
import Modal from '../../Elements/Modal';

const emptyProduit = {
  nom: '',
  reference: '',
  prixAchat: '',
  prixVente: '',
  seuilAlerte: '5',
  categorieId: '',
  fournisseurId: '',
};

export default function ProductPage({ user }) {
  const admin = isAdmin(user);
  const [searchParams, setSearchParams] = useSearchParams();
  const [produits, setProduits] = useState([]);
  const [categories, setCategories] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterCat, setFilterCat] = useState('');

  const search = searchParams.get('q') || '';
  const onlyAlerts = searchParams.get('alertes') === '1';

  function setSearch(value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  }

  function setOnlyAlerts(checked) {
    const next = new URLSearchParams(searchParams);
    if (checked) next.set('alertes', '1');
    else next.delete('alertes');
    setSearchParams(next, { replace: true });
  }

  // Modal produit (admin)
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyProduit);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Modal mouvement rapide (tous les utilisateurs)
  const [mvtProduct, setMvtProduct] = useState(null);
  const [mvtForm, setMvtForm] = useState({ type: 'ENTREE', quantite: '1', motif: '' });
  const [mvtError, setMvtError] = useState('');
  const [mvtSaving, setMvtSaving] = useState(false);

  async function reloadAll() {
    const [p, c, f] = await Promise.all([
      api('/produits'),
      api('/categories'),
      api('/fournisseurs'),
    ]);
    setProduits(p);
    setCategories(c);
    setFournisseurs(f);
  }

  useEffect(() => {
    let active = true;
    Promise.all([api('/produits'), api('/categories'), api('/fournisseurs')])
      .then(([p, c, f]) => {
        if (!active) return;
        setProduits(p);
        setCategories(c);
        setFournisseurs(f);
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
      ...emptyProduit,
      categorieId: categories[0]?.id ? String(categories[0].id) : '',
    });
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(produit) {
    setEditing(produit);
    setForm({
      nom: produit.nom,
      reference: produit.reference,
      prixAchat: String(produit.prixAchat),
      prixVente: String(produit.prixVente),
      seuilAlerte: String(produit.seuilAlerte),
      categorieId: String(produit.categorie?.id ?? ''),
      fournisseurId: produit.fournisseur?.id ? String(produit.fournisseur.id) : '',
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
      reference: form.reference.trim(),
      prixAchat: Number(form.prixAchat),
      prixVente: Number(form.prixVente),
      seuilAlerte: Number.parseInt(form.seuilAlerte, 10),
      categorieId: Number.parseInt(form.categorieId, 10),
      fournisseurId: form.fournisseurId ? Number.parseInt(form.fournisseurId, 10) : null,
    };

    try {
      if (editing) {
        await api(`/produits/${editing.id}`, { method: 'PUT', body });
      } else {
        await api('/produits', { method: 'POST', body });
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

  async function handleDelete(produit) {
    if (!window.confirm(`Supprimer le produit « ${produit.nom} » ?`)) return;
    setError('');
    try {
      await api(`/produits/${produit.id}`, { method: 'DELETE' });
      await reloadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  function openMvt(produit) {
    setMvtProduct(produit);
    setMvtForm({ type: 'ENTREE', quantite: '1', motif: '' });
    setMvtError('');
  }

  async function handleSaveMvt(e) {
    e.preventDefault();
    setMvtError('');
    setMvtSaving(true);
    try {
      await api('/mouvements-stock', {
        method: 'POST',
        body: {
          produitId: mvtProduct.id,
          type: mvtForm.type,
          quantite: Number.parseInt(mvtForm.quantite, 10),
          motif: mvtForm.motif.trim() || null,
        },
      });
      setMvtProduct(null);
      setError('');
      await reloadAll();
    } catch (err) {
      setMvtError(err.message);
    } finally {
      setMvtSaving(false);
    }
  }

  const filtered = produits.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchText =
      !q ||
      p.nom.toLowerCase().includes(q) ||
      p.reference.toLowerCase().includes(q);
    const matchCat = !filterCat || String(p.categorie?.id) === filterCat;
    const matchAlert = !onlyAlerts || p.alerte;
    return matchText && matchCat && matchAlert;
  });

  const alertCount = produits.filter((p) => p.alerte).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm font-medium text-[#78736b]">
        <span className="mr-2.5 h-2 w-2 animate-pulse rounded-full bg-[#f08057]" />
        Chargement des produits…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Catalogue / Références</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1e1d1b] sm:text-3xl">
            Produits
          </h1>
          <p className="mt-1 text-sm text-[#78736b]">
            {produits.length} référence(s) au catalogue
            {alertCount > 0 && (
              <span className="ml-2 font-mono text-xs font-semibold text-[#b83f22]">
                · {alertCount} en alerte
              </span>
            )}
          </p>
        </div>
        {admin && (
          <button
            type="button"
            className="btn-primary"
            onClick={openCreate}
            disabled={categories.length === 0}
            title={categories.length === 0 ? 'Créez d’abord une catégorie' : undefined}
          >
            <IconPlus className="h-4 w-4" />
            Nouveau produit
          </button>
        )}
      </div>

      {admin && categories.length === 0 && (
        <div className="card-warm flex items-center gap-3 px-4 py-3 text-sm text-[#7a4227]">
          <IconAlert className="h-4 w-4 shrink-0 text-[#c44f2c]" />
          <span>Créez au moins une catégorie avant d’ajouter un produit.</span>
        </div>
      )}

      {error && (
        <p className="alert-banner" role="alert">
          {error}
        </p>
      )}

      {/* Filter bar */}
      <div className="card flex flex-wrap items-center gap-3 p-3.5">
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9389]" />
          <input
            className="input pl-9"
            placeholder="Rechercher par nom ou référence…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input max-w-[220px]"
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
        >
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={String(c.id)}>{c.nom}</option>
          ))}
        </select>
        <label
          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
            onlyAlerts
              ? 'border-[#ecc5b9] bg-[#fbf0e9] text-[#b83f22]'
              : 'border-[#ded8ce] bg-white text-[#5d5952] hover:bg-[#f7f4ef]'
          }`}
        >
          <input
            type="checkbox"
            className="sr-only"
            checked={onlyAlerts}
            onChange={(e) => setOnlyAlerts(e.target.checked)}
          />
          <IconAlert className="h-3.5 w-3.5" />
          Alertes uniquement
        </label>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <span className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#e5e0d7] bg-[#f4f1ec] text-[#78736b]">
              <IconBox className="h-5 w-5" />
            </span>
            <p className="text-sm font-medium text-[#4e4b45]">Aucun produit trouvé.</p>
            <p className="mt-1 text-xs text-[#8d877f]">
              Modifiez vos filtres ou ajoutez une nouvelle référence.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-5 py-3">Produit</th>
                  <th className="px-4 py-3">Catégorie</th>
                  <th className="px-4 py-3">Fournisseur</th>
                  <th className="px-4 py-3 text-right">Prix achat</th>
                  <th className="px-4 py-3 text-right">Prix vente</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee9e0]">
                {filtered.map((p) => (
                  <tr key={p.id} className="transition hover:bg-[#faf8f4]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#e5e0d7] bg-[#f4f1ec] text-[#6d6861]">
                          <IconBox className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#1e1d1b]">{p.nom}</p>
                          <p className="font-mono text-[11px] text-[#8d877f]">{p.reference}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[#5d5952]">
                      <span className="rounded-md border border-[#e5e0d7] bg-[#f6f3ee] px-2 py-0.5 text-xs font-medium text-[#4e4b45]">
                        {p.categorie?.nom}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[#78736b]">{p.fournisseur?.nom || '—'}</td>
                    <td className="px-4 py-3.5 text-right font-mono text-[12.5px] text-[#6d6861] tabular-nums">
                      {Number(p.prixAchat).toFixed(2)} €
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[12.5px] font-semibold text-[#1e1d1b] tabular-nums">
                      {Number(p.prixVente).toFixed(2)} €
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={p.alerte ? 'badge-alert font-mono tabular-nums' : 'badge-ok font-mono tabular-nums'}
                        title={`Seuil d’alerte : ${p.seuilAlerte}`}
                      >
                        {p.quantite === 0 ? 'Rupture' : p.quantite}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openMvt(p)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#eed4c5] bg-[#fbf0e9] px-2.5 py-1 text-xs font-semibold text-[#c44f2c] transition hover:bg-[#f6dfd2]"
                        >
                          <IconSwap className="h-3 w-3" />
                          Stock
                        </button>
                        {admin && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEdit(p)}
                              className="rounded-md border border-[#ded8ce] bg-white px-2.5 py-1 text-xs font-medium text-[#4e4b45] transition hover:bg-[#f4f1ec]"
                            >
                              Modifier
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(p)}
                              className="btn-danger px-2.5 py-1"
                            >
                              Supprimer
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <Modal
          eyebrow="Catalogue"
          title={editing ? 'Modifier le produit' : 'Nouveau produit'}
          onClose={() => setModalOpen(false)}
        >
          <form className="space-y-4" onSubmit={handleSave}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              <div>
                <label className="label">Référence</label>
                <input
                  className="input font-mono"
                  value={form.reference}
                  onChange={(e) => setForm({ ...form, reference: e.target.value })}
                  maxLength={50}
                  placeholder="EX: SKU-001"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label">Prix d’achat</label>
                <input
                  className="input font-mono"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.prixAchat}
                  onChange={(e) => setForm({ ...form, prixAchat: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Prix de vente</label>
                <input
                  className="input font-mono"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.prixVente}
                  onChange={(e) => setForm({ ...form, prixVente: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Seuil d’alerte</label>
                <input
                  className="input font-mono"
                  type="number"
                  min="0"
                  value={form.seuilAlerte}
                  onChange={(e) => setForm({ ...form, seuilAlerte: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Catégorie</label>
                <select
                  className="input"
                  value={form.categorieId}
                  onChange={(e) => setForm({ ...form, categorieId: e.target.value })}
                  required
                >
                  <option value="">Choisir…</option>
                  {categories.map((c) => (
                    <option key={c.id} value={String(c.id)}>{c.nom}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Fournisseur (optionnel)</label>
                <select
                  className="input"
                  value={form.fournisseurId}
                  onChange={(e) => setForm({ ...form, fournisseurId: e.target.value })}
                >
                  <option value="">Aucun</option>
                  {fournisseurs.map((f) => (
                    <option key={f.id} value={String(f.id)}>{f.nom}</option>
                  ))}
                </select>
              </div>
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

      {mvtProduct && (
        <Modal
          eyebrow={mvtProduct.reference}
          title={`Mouvement : ${mvtProduct.nom}`}
          onClose={() => setMvtProduct(null)}
        >
          <div className="mb-4 flex items-center justify-between rounded-lg border border-[#e5e0d7] bg-[#f4f1ec] px-4 py-2.5 text-sm">
            <span className="text-[#5d5952]">Stock actuel</span>
            <strong className="font-mono text-base text-[#1e1d1b]">{mvtProduct.quantite} unités</strong>
          </div>
          <form className="space-y-4" onSubmit={handleSaveMvt}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Type</label>
                <select
                  className="input"
                  value={mvtForm.type}
                  onChange={(e) => setMvtForm({ ...mvtForm, type: e.target.value })}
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
                  value={mvtForm.quantite}
                  onChange={(e) => setMvtForm({ ...mvtForm, quantite: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Motif (optionnel)</label>
              <input
                className="input"
                value={mvtForm.motif}
                onChange={(e) => setMvtForm({ ...mvtForm, motif: e.target.value })}
                maxLength={255}
                placeholder="Ex : Réapprovisionnement, vente client…"
              />
            </div>

            {mvtError && (
              <p className="alert-banner" role="alert">
                {mvtError}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-[#ece7de] pt-4">
              <button type="button" className="btn-secondary" onClick={() => setMvtProduct(null)}>
                Annuler
              </button>
              <button className="btn-primary" disabled={mvtSaving}>
                {mvtSaving ? 'Enregistrement…' : 'Valider'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
