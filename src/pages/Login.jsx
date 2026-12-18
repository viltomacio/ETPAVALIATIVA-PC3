import { useState } from 'react';

const PADRAO = [
  {
    nome: 'Admin',
    email: 'admin@crm.com',
    senha: '12345678',
    nivel: 'administrador',
  },
  {
    nome: 'Vendedor',
    email: 'vendedor@crm.com',
    senha: '12345678',
    nivel: 'vendedor',
  },
];

function lerUsuarios() {
  try {
    const salvos = JSON.parse(localStorage.getItem('usuarios'));
    if (salvos && salvos.length) return salvos;
  } catch {}
  localStorage.setItem('usuarios', JSON.stringify(PADRAO));
  return PADRAO;
}

export default function Login({ onLogin }) {
  const [modo, setModo] = useState('login'); // "login" ou "cadastro"
  const [form, setForm] = useState({
    nome: '',
    email: '',
    senha: '',
    confirma: '',
  });
  const [erro, setErro] = useState('');

  const mudar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function trocarModo() {
    setModo(modo === 'login' ? 'cadastro' : 'login');
    setForm({ nome: '', email: '', senha: '', confirma: '' });
    setErro('');
  }

  function entrar(e) {
    e.preventDefault();
    const u = lerUsuarios().find(
      (x) => x.email === form.email && x.senha === form.senha
    );
    if (!u) return setErro('E-mail ou senha incorretos');
    onLogin({ nome: u.nome, nivel: u.nivel });
  }

  function cadastrar(e) {
    e.preventDefault();
    const usuarios = lerUsuarios();
    if (!/^[A-Za-zÀ-ÿ\s]+$/.test(form.nome.trim()))
      return setErro('Nome não pode ter números ou caracteres especiais');
    if (!form.email.includes('@')) return setErro('E-mail inválido');
    if (usuarios.some((x) => x.email === form.email))
      return setErro('E-mail já cadastrado');
    if (form.senha.length < 8)
      return setErro('A senha deve ter no mínimo 8 caracteres');
    if (form.senha !== form.confirma) return setErro('As senhas não conferem');

    const novo = {
      nome: form.nome.trim(),
      email: form.email,
      senha: form.senha,
      nivel: 'vendedor',
    };
    localStorage.setItem('usuarios', JSON.stringify([...usuarios, novo]));
    onLogin({ nome: novo.nome, nivel: novo.nivel });
  }

  return (
    <form
      className="login card"
      onSubmit={modo === 'login' ? entrar : cadastrar}
    >
      <h2>{modo === 'login' ? 'CRM - Login' : 'CRM - Criar conta'}</h2>

      {modo === 'cadastro' && (
        <input
          name="nome"
          placeholder="Nome completo"
          value={form.nome}
          onChange={mudar}
        />
      )}
      <input
        name="email"
        placeholder="E-mail"
        value={form.email}
        onChange={mudar}
      />
      <input
        name="senha"
        type="password"
        placeholder="Senha"
        value={form.senha}
        onChange={mudar}
      />
      {modo === 'cadastro' && (
        <input
          name="confirma"
          type="password"
          placeholder="Confirmar senha"
          value={form.confirma}
          onChange={mudar}
        />
      )}

      {erro && <p className="erro">{erro}</p>}
      <button>{modo === 'login' ? 'Entrar' : 'Cadastrar'}</button>

      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          trocarModo();
        }}
      >
        {modo === 'login'
          ? 'Não tem conta? - Cadastre-se'
          : 'Já tem conta? - Entrar'}
      </a>
    </form>
  );
}
