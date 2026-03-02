import React from 'react';
import './PokemonCard.css';

const TYPE_COLORS = {
  fire: '#ff6b35',
  water: '#4dabf7',
  grass: '#69db7c',
  electric: '#ffd43b',
  psychic: '#f783ac',
  ice: '#a5f3fc',
  dragon: '#7c3aed',
  dark: '#374151',
  fairy: '#f9a8d4',
  normal: '#9ca3af',
  fighting: '#b45309',
  flying: '#93c5fd',
  poison: '#a855f7',
  ground: '#d97706',
  rock: '#92400e',
  bug: '#84cc16',
  ghost: '#6366f1',
  steel: '#6b7280',
};

export default function PokemonCard({ pokemon }) {
  return (
    <div className="pokemon-card">
      <img
        src={pokemon.imageUrl}
        alt={pokemon.name}
        className="pokemon-img"
      />
      <p className="pokemon-name">{pokemon.name}</p>
      <div className="pokemon-types">
        <span
          className="type-badge"
          style={{ backgroundColor: TYPE_COLORS[pokemon.type1] || '#6b7280' }}
        >
          {pokemon.type1}
        </span>
        {pokemon.type2 && (
          <span
            className="type-badge"
            style={{ backgroundColor: TYPE_COLORS[pokemon.type2] || '#6b7280' }}
          >
            {pokemon.type2}
          </span>
        )}
      </div>
      <div className="pokemon-stats">
        <span>HP {pokemon.hp}</span>
        <span>ATK {pokemon.attack}</span>
        <span>DEF {pokemon.defense}</span>
      </div>
    </div>
  );
}

export { TYPE_COLORS };
