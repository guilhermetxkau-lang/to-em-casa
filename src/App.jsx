
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

function App() {
  const [mode, setMode] = useState('login')
  const [session, setSession] = useState(null)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
    })

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session)

      if (event === 'PASSWORD_RECOVERY') {
        setMode('recovery')
        setStatus('Crie sua nova senha.')
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setStatus('')

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: window.location.origin
          }
        })

        if (error) throw error

        if (data.session) {
          setStatus('Cadastro realizado com sucesso!')
        } else {
          setStatus('Cadastro realizado! Confira seu e-mail para confirmar sua conta.')
        }
      }

      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        })

        if (error) throw error
      }

      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email,
          { redirectTo: window.location.origin }
        )

        if (error) throw error

        setStatus('Enviamos um link de recuperação para seu e-mail.')
      }

      if (mode === 'recovery') {
        const { error } = await supabase.auth.updateUser({
          password: newPassword
        })

        if (error) throw error

        setPassword('')
        setNewPassword('')
        setMode('login')
        setStatus('Senha alterada com sucesso! Faça seu login.')
      }
    } catch (error) {
      setStatus('Atenção: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      setStatus('Erro ao sair: ' + error.message)
    } else {
      setStatus('Você saiu da sua conta.')
      setMode('login')
    }
  }

  const styles = {
    page: {
      minHeight: '100vh',
      background: '#f3f5f2',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
      fontFamily: 'Arial, sans-serif',
      color: '#26352c'
    },
    card: {
      background: '#fff',
      width: '100%',
      maxWidth: 420,
      padding: 35,
      borderRadius: 18,
      boxShadow: '0 8px 35px rgba(0,0,0,0.08)'
    },
    logo: {
      textAlign: 'center',
      fontSize: 30,
      fontWeight: 'bold',
      color: '#276749',
      marginBottom: 8
    },
    subtitle: {
      textAlign: 'center',
      color: '#718078',
      marginBottom: 28
    },
    input: {
      width: '100%',
      boxSizing: 'border-box',
      padding: 14,
      marginTop: 8,
      marginBottom: 16,
      border: '1px solid #dce3dd',
      borderRadius: 9,
      fontSize: 15
    },
    button: {
      width: '100%',
      padding: 15,
      background: '#276749',
      color: '#fff',
      border: 'none',
      borderRadius: 9,
      fontSize: 16,
      fontWeight: 'bold',
      cursor: 'pointer'
    },
    link: {
      color: '#276749',
      cursor: 'pointer',
      textAlign: 'center',
      marginTop: 18
    },
    status: {
      marginTop: 18,
      padding: 12,
      background: '#f0f7f1',
      borderRadius: 8,
      color: '#276749',
      fontSize: 14,
      textAlign: 'center'
    }
  }

  if (session && mode !== 'recovery') {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <div style={styles.logo}>TÔ EM CASA 🏡</div>
          <p style={styles.subtitle}>Sua casa. Sua rotina. Sua independência.</p>

          <h2>Você está conectado!</h2>
          <p>Conta: {session.user.email}</p>

          <p>
            Sua autenticação está funcionando.
            Na próxima etapa vamos preparar o acesso à sua residência.
          </p>

          <button style={styles.button} onClick={handleLogout}>
            Sair da conta
          </button>
        </div>
      </div>
    )
  }

  const titles = {
    login: 'Bem-vindo de volta!',
    signup: 'Crie sua conta',
    forgot: 'Recuperar senha',
    recovery: 'Nova senha'
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>TÔ EM CASA 🏡</div>

        <p style={styles.subtitle}>
          Sua casa. Sua rotina. Sua independência.
        </p>

        <h2>{titles[mode]}</h2>

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <label>Nome completo</label>
              <input
                style={styles.input}
                type="text"
                placeholder="Digite seu nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </>
          )}

          {mode !== 'recovery' && (
            <>
              <label>E-mail</label>
              <input
                style={styles.input}
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </>
          )}

          {(mode === 'login' || mode === 'signup') && (
            <>
              <label>Senha</label>
              <input
                style={styles.input}
                type="password"
                placeholder="Mínimo de 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </>
          )}

          {mode === 'recovery' && (
            <>
              <label>Nova senha</label>
              <input
                style={styles.input}
                type="password"
                placeholder="Digite sua nova senha"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
                required
              />
            </>
          )}

          <button
            style={styles.button}
            type="submit"
            disabled={loading}
          >
            {loading ? 'Aguarde...' : titles[mode]}
          </button>
        </form>

        {mode === 'login' && (
          <>
            <p style={styles.link} onClick={() => {
              setMode('forgot')
              setStatus('')
            }}>
              Esqueci minha senha
            </p>

            <p style={styles.link} onClick={() => {
              setMode('signup')
              setStatus('')
            }}>
              Ainda não tenho uma conta. Criar cadastro
            </p>
          </>
        )}

        {mode === 'signup' && (
          <p style={styles.link} onClick={() => {
            setMode('login')
            setStatus('')
          }}>
            Já tenho uma conta. Fazer login
          </p>
        )}

        {mode === 'forgot' && (
          <p style={styles.link} onClick={() => {
            setMode('login')
            setStatus('')
          }}>
            Voltar para o login
          </p>
        )}

        {mode === 'recovery' && (
          <p style={styles.link} onClick={() => {
            setMode('login')
            setStatus('')
          }}>
            Voltar para o login
          </p>
        )}

        {status && <div style={styles.status}>{status}</div>}
      </div>
    </div>
  )
}

export default App
