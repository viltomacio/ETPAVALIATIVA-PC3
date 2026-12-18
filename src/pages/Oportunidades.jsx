import { useState } from 'react';
import { useStorage, ETAPAS_PADRAO } from '../storage';

const VAZIO = {
  titulo: '',
  valor: '',
  etapaId: '',
  data: '',
  descricao: '',
  clienteId: '',
};

export default function Oportunidades() {
  const [clientes] = useStorage('clientes', []);
  const [etapas] = useStorage('etapas', ETAPAS_PADRAO);
  const [oports, setOports] = useStorage('oportunidades', []);
  const [form, setForm] = useState(VAZIO);
  const [editId, setEditId] = useState(null);
  const [filtroEtapa, setFiltroEtapa] = useState('');
  const [erro, setErro] = useState('');

  const mudar = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const nomeCliente = (id) => clientes.find((c) => c.id === id)?.nome ?? '—';

  function validar() {
    if (!form.clienteId)
      return 'Escolha um cliente (cadastre um antes, se não houver)';
    if (!form.titulo.trim()) return 'Título é obrigatório';
    if (!(Number(form.valor) > 0)) return 'Valor deve ser maior que zero';
    if (!form.etapaId) return 'Escolha uma etapa (cadastre na aba Etapas)';
    if (!form.data) return 'Informe a data prevista de fechamento';
    if (!editId && form.data < new Date().toISOString().slice(0, 10))
      return 'A data não pode ser anterior a hoje';
    return '';
  }

  function salvar(e) {
    e.preventDefault();
    const msg = validar();
    if (msg) return setErro(msg);
    const o = {
      ...form,
      clienteId: Number(form.clienteId),
      etapaId: Number(form.etapaId),
      valor: Number(form.valor),
    };
    if (editId)
      setOports(
        oports.map((x) => (x.id === editId ? { ...o, id: editId } : x))
      );
    else setOports([...oports, { ...o, id: Date.now() }]);
    cancelar();
  }

  function cancelar() {
    setForm(VAZIO);
    setEditId(null);
    setErro('');
  }

  function editar(o) {
    setForm(o);
    setEditId(o.id);
  }

  function excluir(o) {
    if (window.confirm(`Excluir "${o.titulo}"?`))
      setOports(oports.filter((x) => x.id !== o.id));
  }

  function trocarEtapa(o, etapaId) {
    setOports(
      oports.map((x) =>
        x.id === o.id ? { ...x, etapaId: Number(etapaId) } : x
      )
    );
  }

  const lista = oports.filter(
    (o) => !filtroEtapa || o.etapaId === Number(filtroEtapa)
  );

  return (
    <>
      <h2>Oportunidades</h2>
      <form className="card grid" onSubmit={salvar}>
        <select name="clienteId" value={form.clienteId} onChange={mudar}>
          <option value="">Selecione o cliente</option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
        <input
          name="titulo"
          placeholder="Título"
          value={form.titulo}
          onChange={mudar}
        />
        <input
          name="valor"
          type="number"
          placeholder="Valor estimado"
          value={form.valor}
          onChange={mudar}
        />
        <select name="etapaId" value={form.etapaId} onChange={mudar}>
          <option value="">Selecione a etapa</option>
          {etapas.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nome}
            </option>
          ))}
        </select>
        <input name="data" type="date" value={form.data} onChange={mudar} />
        <input
          name="descricao"
          placeholder="Descrição (opcional)"
          value={form.descricao}
          onChange={mudar}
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

      <select
        className="busca"
        value={filtroEtapa}
        onChange={(e) => setFiltroEtapa(e.target.value)}
      >
        <option value="">Todas as etapas</option>
        {etapas.map((e) => (
          <option key={e.id} value={e.id}>
            {e.nome}
          </option>
        ))}
      </select>

      <div className="resumo">
        {etapas.map((e) => {
          const itens = oports.filter((o) => o.etapaId === e.id);
          const total = itens.reduce((s, o) => s + o.valor, 0);
          return (
            <div key={e.id} className="card">
              <b>{e.nome}</b>
              <br />
              {itens.length} oport. | R$ {total.toFixed(2)}
            </div>
          );
        })}
      </div>

      <table>
        <thead>
          <tr>
            <th>Título</th>
            <th>Cliente</th>
            <th>Valor</th>
            <th>Etapa</th>
            <th>Fechamento</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {lista.map((o) => (
            <tr key={o.id}>
              <td>{o.titulo}</td>
              <td>{nomeCliente(o.clienteId)}</td>
              <td>R$ {o.valor.toFixed(2)}</td>
              <td>
                <select
                  value={o.etapaId}
                  onChange={(e) => trocarEtapa(o, e.target.value)}
                >
                  {etapas.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nome}
                    </option>
                  ))}
                </select>
              </td>
              <td>{o.data}</td>
              <td>
                <button onClick={() => editar(o)}>Editar</button>
                <button className="perigo" onClick={() => excluir(o)}>
                  Excluir
                </button>
              </td>
            </tr>
          ))}
          {lista.length === 0 && (
            <tr>
              <td colSpan="6">Nenhuma oportunidade</td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
}
