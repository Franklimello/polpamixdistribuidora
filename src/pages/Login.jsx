import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'
import logo from '../assets/logo(2).png'
import styles from './Login.module.css'

function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // Se já estiver autenticado, redireciona para o admin
        navigate('/admin')
      } else {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErro('')
    setLoading(true)

    try {
      await signInWithEmailAndPassword(auth, email, senha)
      // Redirecionar para o painel administrativo após login
      navigate('/admin')
    } catch (error) {
      console.error('Erro ao fazer login:', error)
      setErro('Email ou senha incorretos')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loginBox}>
          <div>Verificando autenticação...</div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container} translate="no">
      <div className={styles.loginBox} translate="no">
        <img src={logo} alt="POLPA Mix DISTRIBUIÇÃO" className={styles.logo} />
        <h1 className={styles.titulo}>Painel Administrativo</h1>
        
        <form onSubmit={handleSubmit} className={styles.form}>
          {erro && <div className={styles.erro}>{erro}</div>}
          
          <div className={styles.inputGroup}>
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="senha">Senha:</label>
            <input
              type="password"
              id="senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            className={styles.botao}
            disabled={loading}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <Link to="/" className={styles.linkVoltar}>
          ← Voltar para a página de vendas
        </Link>
      </div>
    </div>
  )
}

export default Login

