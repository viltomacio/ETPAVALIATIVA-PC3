import { useState } from 'react';
import { HashRouter, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import Login from './pages/Login';
import Clientes from './pages/Clientes';
import Oportunidades from './pages/Oportunidades';
import Listas from './pages/Listas';
import { CATEGORIAS_PADRAO, ETAPAS_PADRAO } from './storage';

export default function App() {
  const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('usuario'));
    } catch {
      return null;
    }
  });

  function entrar(u) {
    localStorage.setItem('usuario', JSON.stringify(u));
    setUsuario(u);
  }

  function sair() {
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  if (!usuario) return <Login onLogin={entrar} />;

  return (
    <HashRouter>
      <nav className="nav">
        <strong>CRM</strong>
        <NavLink to="/clientes">Clientes</NavLink>
        <NavLink to="/oportunidades">Oportunidades</NavLink>
        <NavLink to="/categorias">Categorias</NavLink>
        <NavLink to="/etapas">Etapas</NavLink>
        <span className="espaco" />
        <span>
          {usuario.nome} ({usuario.nivel})
        </span>
        <button onClick={sair}>Sair</button>
      </nav>

      <main>
        <Routes>
          <Route path="/clientes" element={<Clientes usuario={usuario} />} />
          <Route path="/oportunidades" element={<Oportunidades />} />
          <Route
            path="/categorias"
            element={
              <Listas
                key="categorias"
                chave="categorias"
                titulo="Categorias de clientes"
                padrao={CATEGORIAS_PADRAO}
                usadoEm={{ chave: 'clientes', campo: 'categoriaId' }}
              />
            }
          />
          <Route
            path="/etapas"
            element={
              <Listas
                key="etapas"
                chave="etapas"
                titulo="Etapas de vendas"
                padrao={ETAPAS_PADRAO}
                usadoEm={{ chave: 'oportunidades', campo: 'etapaId' }}
              />
            }
          />
          <Route path="*" element={<Navigate to="/clientes" />} />
        </Routes>
      </main>
    </HashRouter>
  );
}
