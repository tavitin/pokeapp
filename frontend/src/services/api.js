const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001';

export const fetchPokemon = async (type = '') => {
  const url = type
    ? `${API_BASE}/api/pokemon?type=${type}`
    : `${API_BASE}/api/pokemon`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Error al cargar pokémon');
  const json = await res.json();
  return json.data;
};

export const fetchTypeStats = async () => {
  const res = await fetch(`${API_BASE}/api/pokemon/stats/types`);
  if (!res.ok) throw new Error('Error al cargar estadísticas de tipos');
  const json = await res.json();
  return json.data;
};

export const fetchTopAttack = async () => {
  const res = await fetch(`${API_BASE}/api/pokemon/stats/top-attack`);
  if (!res.ok) throw new Error('Error al cargar top ataque');
  const json = await res.json();
  return json.data;
};
