'use client'
import { useState, useEffect } from 'react'
import { supabase } from '../../supabase'
import { useIdioma } from '../../IdiomaContext'

const BRAND = '#006D77'
const BRAND_DARK = '#004E57'

export default function CompletarPerfil() {
  const [loading, setLoading] = useState(true)
  const [tipo] = useState('particular')
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [cedula, setCedula] = useState('')
  const [aei, setAei] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const { tr } = useIdioma()
  const T = tr.completarPerfil

  useEffect(() => {
    const checkPerfil = async (u: any) => {
      const nombreMeta = u.user_metadata?.full_name || u.user_metadata?.name || ''
      setNombre(nombreMeta)
      const { data: perfil } = await supabase.from('usuarios').select('tipo, telefono').eq('id', u.id).single()
      if (perfil?.telefono) { window.location.href = '/panel'; return }
      setLoading(false)
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) { await checkPerfil(session.user); subscription.unsubscribe() }
      else if (event === 'INITIAL_SESSION') {
        if (session) { await checkPerfil(session.user); subscription.unsubscribe() }
        else window.location.href = '/login'
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  const guardar = async () => {
    if (!nombre.trim()) { setError(T.err_nombre); return }
    if (!telefono.trim()) { setError(T.err_telefono); return }
    if (telefono.replace(/\D/g, '').length < 5) { setError(T.err_telefono_corto); return }
    setGuardando(true)
    setError('')
    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch('/api/completar-perfil', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
      body: JSON.stringify({ nombre, tipo, telefono, cedula, numero_aei: aei }),
    })
    const d = await res.json()
    if (!res.ok) { setError(d.error || 'Error al guardar'); setGuardando(false); return }
    window.location.href = '/panel?s=planes'
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#f4f5f6' }}>
      <div style={{ width: 32, height: 32, border: `3px solid ${BRAND}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  const Field = ({ label, optional, children }: { label: string; optional?: boolean; children: React.ReactNode }) => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 7 }}>
        {label}
        {optional && <span style={{ fontSize: 11, fontWeight: 400, color: '#bbb', textTransform: 'none', letterSpacing: 0 }}>opcional</span>}
      </label>
      {children}
    </div>
  )

  const inputStyle: React.CSSProperties = { width: '100%', border: '1.5px solid #e8e8e8', borderRadius: 8, padding: '12px 14px', fontSize: 14, outline: 'none', color: '#222', boxSizing: 'border-box', background: '#fafafa', transition: 'border-color 0.15s, background 0.15s' }

  return (
    <main style={{ fontFamily: 'Arial, Helvetica, sans-serif', background: '#f4f5f6', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        .pf-input:focus { border-color: ${BRAND} !important; background: #fff !important; }
      `}</style>

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${BRAND_DARK}, ${BRAND})`, padding: '20px 28px 48px' }}>
        <a href="/" style={{ fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: -1.5, textDecoration: 'none' }}>habitade.</a>
        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.15)', borderRadius: 100, padding: '5px 14px', fontSize: 12, color: 'rgba(255,255,255,0.9)', fontWeight: 600, marginBottom: 12 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            Cuenta creada
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 6 }}>Un último paso</div>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.75)' }}>Completa tu perfil para empezar a publicar</div>
        </div>
      </div>

      {/* Card */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '0 20px 40px' }}>
        <div style={{ width: '100%', maxWidth: 440, marginTop: -28 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: '32px 28px', boxShadow: '0 8px 40px rgba(0,0,0,0.10)' }}>

            {error && (
              <div style={{ background: '#fee2e2', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#991b1b', marginBottom: 20 }}>
                {error}
              </div>
            )}

            <Field label={T.nombre}>
              <input className="pf-input" value={nombre} onChange={e => setNombre(e.target.value)} placeholder={T.nombrePlaceholder} style={inputStyle} />
            </Field>

            <Field label={T.telefono}>
              <input className="pf-input" value={telefono} onChange={e => { let v = e.target.value.replace(/[^\d\s\-+()\+]/g, '').replace(/(?!^)\+/g, ''); if (!v.startsWith('+')) v = '+' + v.replace(/^\+*/, ''); setTelefono(v.slice(0, 17)) }} placeholder="+1 809 000 0000" type="tel" style={inputStyle}
                onFocus={e => { if (!e.target.value) setTelefono('+') }} onBlur={e => { if (e.target.value === '+') setTelefono('') }} />
            </Field>

            <Field label={T.cedula} optional>
              <input className="pf-input" value={cedula} onChange={e => setCedula(e.target.value)} placeholder="000-0000000-0" style={inputStyle} />
            </Field>

            <Field label={T.aei} optional>
              <input className="pf-input" value={aei} onChange={e => setAei(e.target.value)} placeholder="AEI-000000" style={{ ...inputStyle, marginBottom: 0 }} />
              <div style={{ fontSize: 11, color: '#aaa', marginTop: 5 }}>Número de Agente o Empresa Inmobiliaria registrado</div>
            </Field>

            <div style={{ marginTop: 24 }}>
              <button onClick={guardar} disabled={guardando} style={{ all: 'unset', width: '100%', background: guardando ? '#aaa' : `linear-gradient(135deg, ${BRAND_DARK}, ${BRAND})`, color: '#fff', padding: '14px', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: guardando ? 'default' : 'pointer', textAlign: 'center', display: 'block', boxSizing: 'border-box', boxShadow: guardando ? 'none' : `0 4px 16px ${BRAND}44` }}>
                {guardando ? T.guardando : T.entrar}
              </button>
              <div style={{ textAlign: 'center', fontSize: 12, color: '#bbb', marginTop: 12 }}>Puedes editar estos datos después desde tu perfil</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
