import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import PokemonCard, { TYPE_COLORS } from './components/PokemonCard';
import { fetchPokemon, fetchTypeStats, fetchTopAttack } from './services/api';
import './App.css';
import './components/Charts.css';
import './components/PokemonCard.css';

// Hook reutilizable para todos los fetches
function useFetch(fetchFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchFn()
      .then(setData)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, deps); // deps se pasa desde afuera, el caller controla cuándo re-ejecutar

  return { data, loading, error };
}

export default function App() {
  const [selectedType, setSelectedType] = useState('');

  const { data: typeStats, loading: loadingTypes } = useFetch(fetchTypeStats);
  const { data: topAttack, loading: loadingTop } = useFetch(fetchTopAttack);
  const {
    data: pokemon,
    loading: loadingPokemon,
    error: errorPokemon,
  } = useFetch(() => fetchPokemon(selectedType), [selectedType]);

  const allTypes = typeStats ? typeStats.map(t => t.type) : [];

  return (
    <div className="app">
      <header className="app-header">
        <h1>PokeStack</h1>
        <p>Primeros 151 pokémon</p>
      </header>

      <main className="app-main">
        <section className="charts-section">
          <div className="chart-container">
            <h2>Pokémon por tipo</h2>
            {loadingTypes ? (
              <p className="loading">Cargando...</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={typeStats || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="type" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                    labelStyle={{ color: '#f1f5f9' }}
                  />
                  <Bar dataKey="count" name="cantidad">
                    {(typeStats || []).map(entry => (
                      <Cell
                        key={entry.type}
                        fill={TYPE_COLORS[entry.type] || '#6b7280'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="chart-container">
            <h2>Top 10 por ataque</h2>
            {loadingTop ? (
              <p className="loading">Cargando...</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={topAttack || []} layout="vertical" margin={{ left: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis type="number" tick={{ fill: '#94a3b8' }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                    labelStyle={{ color: '#f1f5f9' }}
                  />
                  <Bar dataKey="attack" name="ataque">
                    {(topAttack || []).map(entry => (
                      <Cell
                        key={entry.id}
                        fill={TYPE_COLORS[entry.type1] || '#6b7280'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="pokemon-section">
          <div className="filter-bar">
            <h2>Pokédex</h2>
            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value)}
              className="type-select"
            >
              <option value="">Todos los tipos</option>
              {allTypes.map(type => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {loadingPokemon && <p className="loading">Cargando pokémon...</p>}
          {errorPokemon && <p className="error">Error al cargar datos</p>}
          {!loadingPokemon && !errorPokemon && (
            <div className="pokemon-grid">
              {(pokemon || []).map(p => (
                <PokemonCard key={p.id} pokemon={p} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
