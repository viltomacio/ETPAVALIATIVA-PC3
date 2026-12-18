import { useState } from 'react';
import { useStorage } from '../storage';

export default function Listas({ chave, titulo, padrao, usadoEm }) {
  const [itens, setItens] = useStorage(chave, padrao);
  const [usados] = useStorage(usadoEm.chave, []);
  const [nome, setNome] = useState('');
  const [editId, setEditId] = useState(null);
  const [erro, setErro] = useState('');

  function salvar(e) {
    e.preventDefault();
    const n = nome.trim();
    if (!n) return setErro('Nome é obrigatório');
    if (
      itens.some(
        (i) => i.nome.toLowerCase() === n.toLowerCase() && i.id !== editId
      )
    )
      return setErro('Já existe um item com esse nome');
    if (editId)
      setItens(itens.map((i) => (i.id === editId ? { ...i, nome: n } : i)));
    else setItens([...itens, { id: Date.now(), nome: n }]);
    cancelar();
  }

  function cancelar() {
    setNome('');
    setEditId(null);
    setErro('');
  }

  function editar(i) {
    setNome(i.nome);
    setEditId(i.id);
  }

  function excluir(i) {
    const emUso = usados.filter((u) => u[usadoEm.campo] === i.id).length;
    if (emUso > 0)
      return window.alert(
        `"${i.nome}" está em uso por ${emUso} registro(s) e não pode ser excluído.`
      );
    if (window.confirm(`Excluir "${i.nome}"?`))
      setItens(itens.filter((x) => x.id !== i.id));
  }

  return (
    <>
      <h2>{titulo}</h2>
      <form className="card grid" onSubmit={salvar}>
        <input
          placeholder="Nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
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

      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Em uso</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {itens.map((i) => (
            <tr key={i.id}>
              <td>{i.nome}</td>
              <td>{usados.filter((u) => u[usadoEm.campo] === i.id).length}</td>
              <td>
                <button onClick={() => editar(i)}>Editar</button>
                <button className="perigo" onClick={() => excluir(i)}>
                  Excluir
                </button>
              </td>
            </tr>
          ))}
          {itens.length === 0 && (
            <tr>
              <td colSpan="3">Nenhum item</td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
}
