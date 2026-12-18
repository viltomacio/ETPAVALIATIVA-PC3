import { useState, useEffect } from 'react';

export function useStorage(key, inicial) {
  const [dados, setDados] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? inicial;
    } catch {
      return inicial;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(dados));
  }, [key, dados]);

  return [dados, setDados];
}

export const CATEGORIAS_PADRAO = [
  { id: 1, nome: 'Novo' },
  { id: 2, nome: 'Recorrente' },
  { id: 3, nome: 'VIP' },
];

export const ETAPAS_PADRAO = [
  { id: 1, nome: 'Prospecção' },
  { id: 2, nome: 'Proposta' },
  { id: 3, nome: 'Negociação' },
  { id: 4, nome: 'Fechamento' },
];
