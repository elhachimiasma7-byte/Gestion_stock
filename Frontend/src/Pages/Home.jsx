import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import {
  IconAlert,
  IconArrowDownRight,
  IconArrowRight,
  IconArrowUpRight,
  IconBox,
  IconCalendar,
  IconChevronRight,
  IconEuro,
  IconFilter,
  IconPlus,
  IconSwap,
} from '../Elements/Icons';
import IsometricPallet from '../Elements/IsometricPallet';

function formatDayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildDailySeries(mouvements, days) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const buckets = [];
  const map = new Map();

  for (let i = days - 1; i >= 0; i -= 1) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - i);
    const key = formatDayKey(dt);
    const rawLabel = dt.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
    const label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1).replace('.', '');
    const entry = { key, label, entree: 0, sortie: 0 };
    buckets.push(entry);
    map.set(key, entry);
  }

  for (const m of mouvements) {
    const dt = new Date(m.dateMouvement);
    if (Number.isNaN(dt.getTime())) continue;
    const bucket = map.get(formatDayKey(dt));
    if (!bucket) continue;
    if (m.type === 'ENTREE') bucket.entree += m.quantite;
    else bucket.sortie += m.quantite;
  }

  return buckets;
}

function formatMvtDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const day = d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `${day} · ${time}`;
}

function formatRef(id) {
  return `MVT-${String(id).padStart(4, '0')}`;
}

function getPeriodLabel(days) {
  const end = new Date();
  const start = new Date(end);
  start.setDate(end.getDate() - (days - 1));
  return `${start.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} – ${end.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

function StockFlowChart({ data }) {
  const maxVal = Math.max(
    10,
    ...data.flatMap((d) => [d.entree, d.sortie])
  );
  // Nice rounded ceiling
  const step = Math.ceil(maxVal / 4 / 5) * 5 || 5;
  const ceiling = step * 4;
  const ticks = [ceiling, step * 3, step * 2, step, 0];
  const barAreaHeight = 176;

  return (
    <div className="mt-5">
      <div className="relative flex gap-3">
        {/* Y-axis ticks */}
        <div
          className="flex shrink-0 flex-col justify-between text-right font-mono text-[11px] text-[#8d877f]"
          style={{ height: barAreaHeight }}
        >
          {ticks.map((t) => (
            <span key={t} className="leading-none">
              {t}
            </span>
          ))}
        </div>

        {/* Grid + bars */}
        <div className="relative flex-1">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 flex flex-col justify-between"
            style={{ height: barAreaHeight }}
          >
            {ticks.map((t) => (
              <div key={t} className="w-full border-b border-[#ece7de]" />
            ))}
          </div>

          <div
            className="relative flex items-end justify-around gap-2 px-1"
            style={{ height: barAreaHeight }}
          >
            {data.map((d) => {
              const hIn = d.entree > 0 ? Math.max(4, (d.entree / ceiling) * barAreaHeight) : 0;
              const hOut = d.sortie > 0 ? Math.max(4, (d.sortie / ceiling) * barAreaHeight) : 0;
              return (
                <div
                  key={d.key}
                  className="group flex flex-1 items-end justify-center gap-1.5"
                  title={`${d.label} : +${d.entree} entrées / -${d.sortie} sorties`}
                >
                  <div
                    className="w-full max-w-[18px] rounded-t-[3px] bg-[#c9512f] transition-all duration-200 group-hover:bg-[#e56d42]"
                    style={{ height: hIn }}
                  />
                  <div
                    className="w-full max-w-[18px] rounded-t-[3px] bg-[#6e6f6b] transition-all duration-200 group-hover:bg-[#4e4f4c]"
                    style={{ height: hOut }}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-2.5 flex justify-around gap-2 px-1">
            {data.map((d) => (
              <span
                key={d.key}
                className="flex-1 truncate text-center text-[11px] font-medium text-[#78736b]"
              >
                {d.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home({ user }) {
  const [produits, setProduits] = useState([]);
  const [mouvements, setMouvements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState(7);
  const [showFilters, setShowFilters] = useState(false);
  const [mvtFilter, setMvtFilter] = useState('');

  useEffect(() => {
    Promise.all([api('/produits'), api('/mouvements-stock')])
      .then(([p, m]) => {
        setProduits(p);
        setMouvements(m);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const productById = useMemo(() => {
    const map = new Map();
    for (const p of produits) map.set(p.id, p);
    return map;
  }, [produits]);

  const series = useMemo(() => buildDailySeries(mouvements, period), [mouvements, period]);

  const periodLabel = getPeriodLabel(period);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm font-medium text-[#78736b]">
        <span className="mr-2.5 h-2 w-2 animate-pulse rounded-full bg-[#f08057]" />
        Chargement de la vue d’ensemble…
      </div>
    );
  }

  const alertes = produits.filter((p) => p.alerte);
  const ruptures = alertes.filter((p) => p.quantite === 0);
  const totalUnites = produits.reduce((sum, p) => sum + p.quantite, 0);
  const valeurStock = produits.reduce((sum, p) => sum + p.quantite * Number(p.prixAchat || 0), 0);
  const entreesCount = mouvements.filter((m) => m.type === 'ENTREE').length;
  const sortiesCount = mouvements.filter((m) => m.type === 'SORTIE').length;

  const filteredMouvements = mouvements
    .filter((m) => !mvtFilter || m.type === mvtFilter)
    .slice(0, 6);

  return (
    <div className="space-y-5">
      {/* Dark architectural hero banner */}
      <section className="hero-grid relative overflow-hidden rounded-2xl border border-[#2d2b29] px-6 py-7 text-white sm:px-8 sm:py-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[#a7a096]">
              <span className="h-2 w-2 rounded-full bg-[#f08057]" />
              <span>STK-01</span>
              <span className="text-[#5d5952]">/</span>
              <span>Pilotage du stock</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-[38px] sm:leading-[1.1]">
              Vue d’ensemble
            </h1>
            <p className="mt-2.5 text-[14.5px] text-[#b4aea5]">
              Bonjour {user.nom} — suivez les niveaux de stock, les mouvements et les alertes de votre entrepôt.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setPeriod(period === 7 ? 14 : 7)}
                className="btn-dark"
                title="Basculer entre 7 et 14 jours"
              >
                <IconCalendar className="h-4 w-4 text-[#b4aea5]" />
                <span>{periodLabel}</span>
              </button>
              <Link to="/mouvements" className="btn-primary">
                <IconPlus className="h-4 w-4" />
                <span>Nouveau mouvement</span>
              </Link>
            </div>
          </div>

          <div className="hidden shrink-0 lg:block lg:w-[340px]">
            <IsometricPallet className="h-auto w-full" />
          </div>
        </div>
      </section>

      {error && (
        <p className="alert-banner" role="alert">
          {error}
        </p>
      )}

      {/* 4-column connected KPI strip */}
      <section className="card grid grid-cols-1 divide-y divide-[#e5e0d7] overflow-hidden sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {/* KPI 1 */}
        <div className="flex flex-col justify-between p-5 sm:border-b sm:border-r lg:border-b-0 lg:border-r-0 border-[#e5e0d7]">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] font-medium text-[#6f6a62]">Références en stock</p>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5e0d7] bg-[#f4f1ec] text-[#5d5952]">
              <IconBox className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[32px] font-extrabold leading-none tracking-tight text-[#1e1d1b] tabular-nums">
            {produits.length.toLocaleString('fr-FR')}
          </p>
          <div className="mt-3.5 flex items-center gap-2 text-xs text-[#78736b]">
            <span className="rounded-md border border-[#eed4c5] bg-[#fbf0e9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#c44f2c]">
              {totalUnites.toLocaleString('fr-FR')} unités
            </span>
            <span>au total</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="flex flex-col justify-between p-5 sm:border-b lg:border-b-0 border-[#e5e0d7]">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] font-medium text-[#6f6a62]">Valeur du stock</p>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5e0d7] bg-[#f4f1ec] text-[#5d5952]">
              <IconEuro className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[32px] font-extrabold leading-none tracking-tight text-[#1e1d1b] tabular-nums">
            {Math.round(valeurStock).toLocaleString('fr-FR')} €
          </p>
          <div className="mt-3.5 flex items-center gap-2 text-xs text-[#78736b]">
            <span className="rounded-md border border-[#eed4c5] bg-[#fbf0e9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#c44f2c]">
              Coût achat
            </span>
            <span>valorisé</span>
          </div>
        </div>

        {/* KPI 3 (warm-tinted alert cell) */}
        <div className="flex flex-col justify-between bg-[#fbf0e9] p-5 sm:border-r lg:border-r-0 border-[#edd2c2]">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] font-medium text-[#6f574a]">À réapprovisionner</p>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#edd2c2] bg-[#f6dfd2] text-[#b83f22]">
              <IconAlert className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[32px] font-extrabold leading-none tracking-tight text-[#1e1d1b] tabular-nums">
            {alertes.length}
          </p>
          <div className="mt-3.5 flex items-center gap-2 text-xs">
            <span className="rounded-md border border-[#ecc5b9] bg-[#f6dfd2] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#b83f22]">
              {ruptures.length} en rupture
            </span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="flex flex-col justify-between p-5">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] font-medium text-[#6f6a62]">Mouvements</p>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5e0d7] bg-[#f4f1ec] text-[#5d5952]">
              <IconSwap className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-[32px] font-extrabold leading-none tracking-tight text-[#1e1d1b] tabular-nums">
            {mouvements.length.toLocaleString('fr-FR')}
          </p>
          <div className="mt-3.5 flex items-center gap-2 text-xs text-[#78736b]">
            <span className="rounded-md border border-[#eed4c5] bg-[#fbf0e9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#c44f2c]">
              +{entreesCount} E
            </span>
            <span>· {sortiesCount} sorties</span>
          </div>
        </div>
      </section>

      {/* Activity chart + Alerts panel */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-[1.95fr_1fr]">
        {/* Left: Flux de stock */}
        <div className="card p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">01 / Activité</p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-[#1e1d1b]">
                Flux de stock
              </h2>
              <p className="mt-0.5 text-[13px] text-[#78736b]">
                Unités entrées et sorties sur les {period} derniers jours
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-[#5d5952]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[2px] bg-[#c9512f]" />
                Entrées
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[2px] bg-[#6e6f6b]" />
                Sorties
              </span>
            </div>
          </div>

          <StockFlowChart data={series} />
        </div>

        {/* Right: Alertes de stock (warm surface) */}
        <div className="card-warm flex flex-col justify-between p-6">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow-accent">02 / À traiter</p>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-[#1e1d1b]">
                  Alertes de stock
                </h2>
                <p className="mt-0.5 text-[13px] text-[#7a6457]">
                  Références à surveiller
                </p>
              </div>
              <span className="rounded-md border border-[#ecc5b9] bg-[#f6dfd2] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#b83f22]">
                {alertes.length} active{alertes.length > 1 ? 's' : ''}
              </span>
            </div>

            {alertes.length === 0 ? (
              <div className="mt-8 rounded-lg border border-dashed border-[#e5cbba] bg-white/50 p-5 text-center text-sm text-[#7a6457]">
                Tous vos stocks sont au-dessus du seuil d’alerte.
              </div>
            ) : (
              <ul className="mt-5 divide-y divide-[#ebd5c7]">
                {alertes.slice(0, 5).map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-[#1e1d1b]">
                        {p.nom}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#8d7466]">
                        {p.reference}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2.5 py-0.5 text-[11.5px] font-semibold ${
                        p.quantite === 0
                          ? 'border border-[#e6b3a3] bg-[#f7d5ca] text-[#a52f16]'
                          : 'border border-[#ead0c0] bg-[#f8e6db] text-[#9b502a]'
                      }`}
                    >
                      {p.quantite === 0 ? 'Rupture' : `${p.quantite} restants`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link
            to="/produits?alertes=1"
            className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#c44f2c] transition hover:text-[#9c3a1d]"
          >
            Toutes les alertes
            <IconArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Recent movements journal table */}
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div>
            <p className="eyebrow">03 / Journal</p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-[#1e1d1b]">
              Mouvements récents
            </h2>
            <p className="mt-0.5 text-[13px] text-[#78736b]">
              Les dernières opérations de l’entrepôt
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="btn-secondary"
            >
              <IconFilter className="h-3.5 w-3.5" />
              Filtrer
            </button>
            <Link to="/mouvements" className="btn-warm">
              Tous les mouvements
              <IconArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {showFilters && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[#ece7de] bg-[#faf8f4] px-6 py-3">
            {[
              { value: '', label: 'Tous' },
              { value: 'ENTREE', label: 'Entrées' },
              { value: 'SORTIE', label: 'Sorties' },
            ].map((opt) => (
              <button
                key={opt.value || 'all'}
                type="button"
                onClick={() => setMvtFilter(opt.value)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  mvtFilter === opt.value
                    ? 'bg-[#1e1d1b] text-white'
                    : 'border border-[#ded8ce] bg-white text-[#5d5952] hover:bg-[#f4f1ec]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {filteredMouvements.length === 0 ? (
          <div className="border-t border-[#e5e0d7] p-8 text-center text-sm text-[#78736b]">
            Aucun mouvement enregistré pour ce filtre.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-6 py-2.5">Produit</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5 text-right">Quantité</th>
                  <th className="px-4 py-2.5">Référence</th>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="w-10 px-4 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee9e0]">
                {filteredMouvements.map((m) => {
                  const fullProd = productById.get(m.produit?.id);
                  const isEntry = m.type === 'ENTREE';
                  return (
                    <tr key={m.id} className="transition hover:bg-[#faf8f4]">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#e5e0d7] bg-[#f4f1ec] text-[#6d6861]">
                            <IconBox className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#1e1d1b]">
                              {m.produit?.nom}
                            </p>
                            <p className="font-mono text-[11px] text-[#8d877f]">
                              {fullProd?.reference || `PRD-${m.produit?.id}`}
                            </p>
                          </div>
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
                        {formatRef(m.id)}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[12px] text-[#78736b]">
                        {formatMvtDate(m.dateMouvement)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          to="/mouvements"
                          className="inline-flex rounded-md p-1 text-[#9a9389] transition hover:bg-[#efebe4] hover:text-[#1e1d1b]"
                          aria-label="Voir le mouvement"
                        >
                          <IconChevronRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
