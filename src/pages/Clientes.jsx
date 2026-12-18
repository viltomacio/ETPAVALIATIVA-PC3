import { useState } from 'react';
import { useStorage, CATEGORIAS_PADRAO } from '../storage';

const VAZIO = {
  nome: '',
  telefone: '',
  email: '',
  documento: '',
  endereco: '',
  categoriaId: '',
};

export default function Clientes({ usuario }) {
  const [clientes, setClientes] = useStorage('clientes', []);
  const [oports, setOports] = useStorage('oportunidades', []);
  const [categorias] = useStorage('categorias', CATEGORIAS_PADRAO);
  const [form, setForm] = useState(VAZIO);
  const [editId, setEditId] = useState(null);
  const [busca, setBusca] = useState('');
  const [erro, setErro] = useState('');

  const mudar = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const nomeCategoria = (id) =>
    categorias.find((c) => c.id === id)?.nome ?? '—';

  function validar() {
    if (!/^[A-Za-zÀ-ÿ\s]+$/.test(form.nome.trim()))
      return 'Nome não pode ter números ou caracteres especiais';
    if (!/^\d+$/.test(form.telefone))
      return 'Telefone deve conter apenas números';
    if (!form.email.includes('@')) return 'E-mail inválido';
    if (clientes.some((c) => c.email === form.email && c.id !== editId))
      return 'E-mail já cadastrado';
    if (!form.endereco.trim()) return 'Endereço é obrigatório';
    if (!form.categoriaId)
      return 'Escolha uma categoria (cadastre na aba Categorias)';
    return '';
  }

  function salvar(e) {
    e.preventDefault();
    const msg = validar();
    if (msg) return setErro(msg);
    const c = { ...form, categoriaId: Number(form.categoriaId) };
    if (editId)
      setClientes(
        clientes.map((x) => (x.id === editId ? { ...c, id: editId } : x))
      );
    else setClientes([...clientes, { ...c, id: Date.now() }]);
    cancelar();
  }

  function cancelar() {
    setForm(VAZIO);
    setEditId(null);
    setErro('');
  }

  function editar(c) {
    setForm(c);
    setEditId(c.id);
  }

  function excluir(c) {
    if (!window.confirm(`Excluir ${c.nome} e suas oportunidades?`)) return;
    setClientes(clientes.filter((x) => x.id !== c.id));
    setOports(oports.filter((o) => o.clienteId !== c.id));
  }

  const filtrados = clientes.filter((c) =>
    [c.nome, c.email, c.telefone].some((v) =>
      v.toLowerCase().includes(busca.toLowerCase())
    )
  );

  return (
    <>
      <h2>Clientes</h2>
      <form className="card grid" onSubmit={salvar}>
        <input
          name="nome"
          placeholder="Nome"
          value={form.nome}
          onChange={mudar}
        />
        <input
          name="telefone"
          placeholder="Telefone (só números)"
          value={form.telefone}
          onChange={mudar}
        />
        <input
          name="email"
          placeholder="E-mail"
          value={form.email}
          onChange={mudar}
        />
        <input
          name="documento"
          placeholder="CPF/CNPJ (opcional)"
          value={form.documento}
          onChange={mudar}
        />
        <input
          name="endereco"
          placeholder="Endereço"
          value={form.endereco}
          onChange={mudar}
        />
        <select name="categoriaId" value={form.categoriaId} onChange={mudar}>
          <option value="">Selecione a categoria</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
        {erro && <p className="erro">{erro}</p>}
        <div>
          <button>{editId ? 'Salvar edição' : 'Cadastrar'}</button>
          {editId && (
            <button type="button" className="sec" onClick={cancelar}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <input
        className="busca"
        placeholder="Buscar por nome, e-mail ou telefone"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
      />

      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Telefone</th>
            <th>E-mail</th>
            <th>Categoria</th>
            <th>Oportunidades</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {filtrados.map((c) => (
            <tr key={c.id}>
              <td>{c.nome}</td>
              <td>{c.telefone}</td>
              <td>{c.email}</td>
              <td>{nomeCategoria(c.categoriaId)}</td>
              <td>{oports.filter((o) => o.clienteId === c.id).length}</td>
              <td>
                <button onClick={() => editar(c)}>Editar</button>
                {usuario.nivel === 'administrador' && (
                  <button className="perigo" onClick={() => excluir(c)}>
                    Excluir
                  </button>
                )}
              </td>
            </tr>
          ))}
          {filtrados.length === 0 && (
            <tr>
              <td colSpan="6">Nenhum cliente</td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
}
