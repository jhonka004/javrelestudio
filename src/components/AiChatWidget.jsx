/**
 * AiChatWidget.jsx — Widget flotante de Chat con IA (Free LLM API + Respuestas Instantáneas)
 * + Entrada por voz (STT con SpeechRecognition, es-CO/es-ES)
 * + Salida por voz (TTS con SpeechSynthesis, anti-duplicación estricta)
 * Estética Glassmorphism futurista de Javrel Studio (#00D9FF, #006BFF, #7028FF).
 */
import { useState, useRef, useEffect, useCallback } from 'react'
import { Bot, Sparkles, X, Send, RotateCcw, MessageCircle, Mic, MicOff, Volume2, VolumeX } from 'lucide-react'
import { sendMessageToGemini, INSTANT_QUICK_REPLIES } from '../services/geminiChat'

const QUICK_PROMPTS = [
  'Precios en COP (Web y Tienda)',
  'CRM, ERP o ComerCIA POS',
  'IA, Videojuegos y Marketing',
]

const INITIAL_MESSAGE = {
  role: 'assistant',
  text: '¡Hola! 👋 Soy el asesor comercial de **Javrel Studio** (Popayán, Colombia).\n\nTe cotizo al instante en pesos colombianos: páginas informativas desde **$500.000 COP**, catálogos desde **$750.000 COP**, tiendas virtuales con carrito desde **$1.200.000 COP** y desarrollos a medida (CRM, ERP, IA, apps y videojuegos), con vistas previas y modo administrador publicitario.\n\n¿Qué solución te gustaría cotizar hoy?',
}

const SpeechRecognition = typeof window !== 'undefined'
  ? window.SpeechRecognition || window.webkitSpeechRecognition
  : null

/** Renderiza negritas **texto** limpiamente sin librerías externas */
function renderFormattedText(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx} className="font-bold">{part.slice(2, -2)}</strong>
    }
    return part
  })
}

/** Limpia markdown y emojis excesivos para lectura natural por voz */
function cleanTextForSpeech(text) {
  return text
    .replace(/\*\*/g, '')
    .replace(/[•👉✨🚀💎🏢🛒📘💬👨‍💻👋]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export default function AiChatWidget() {
  const [open, setOpen]             = useState(false)
  const [input, setInput]           = useState('')
  const [loading, setLoading]       = useState(false)
  const [messages, setMessages]     = useState([INITIAL_MESSAGE])
  const [listening, setListening]   = useState(false)
  const [ttsEnabled, setTtsEnabled] = useState(true)

  const scrollRef   = useRef(null)
  const recognRef   = useRef(null)
  const speakingRef = useRef(false)
  const messagesRef = useRef(messages)
  const loadingRef  = useRef(loading)

  useEffect(() => { messagesRef.current = messages }, [messages])
  useEffect(() => { loadingRef.current = loading }, [loading])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading, open])

  const cancelSpeech = useCallback(() => {
    speakingRef.current = false
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
  }, [])

  // Limpiar voz y micrófono al desmontar
  useEffect(() => {
    return () => {
      cancelSpeech()
      if (recognRef.current) {
        try { recognRef.current.abort() } catch {}
      }
    }
  }, [cancelSpeech])

  const speak = useCallback((text) => {
    if (!ttsEnabled || typeof window === 'undefined' || !window.speechSynthesis) return
    // Control estricto anti-duplicación: cancelar antes de cualquier locución
    window.speechSynthesis.cancel()
    speakingRef.current = true

    const utter = new SpeechSynthesisUtterance(cleanTextForSpeech(text))
    utter.lang = 'es-CO'
    utter.rate = 1.05
    utter.pitch = 1.0

    const voices = window.speechSynthesis.getVoices()
    const esVoice = voices.find(v => v.lang.startsWith('es-CO')) || voices.find(v => v.lang.startsWith('es'))
    if (esVoice) utter.voice = esVoice

    utter.onend = () => { speakingRef.current = false }
    utter.onerror = () => { speakingRef.current = false }

    window.speechSynthesis.speak(utter)
  }, [ttsEnabled])

  const sendPrompt = useCallback(async (rawText) => {
    const text = rawText.trim()
    if (!text || loadingRef.current) return

    cancelSpeech()

    const nextMessages = [...messagesRef.current, { role: 'user', text }]
    setInput('')

    // Respuesta instantánea (0s) para botones rápidos sin mostrar "Escribiendo..."
    if (INSTANT_QUICK_REPLIES[text]) {
      const instantReply = INSTANT_QUICK_REPLIES[text]
      setMessages([...nextMessages, { role: 'assistant', text: instantReply }])
      speak(instantReply)
      return
    }

    setMessages(nextMessages)
    setLoading(true)

    try {
      const historyForApi = nextMessages.slice(1)
      const reply = await sendMessageToGemini(historyForApi)
      setMessages(prev => [...prev, { role: 'assistant', text: reply }])
      speak(reply)
    } catch {
      const fallbackMsg = '¡Con gusto te asesoramos! En **Javrel Studio** creamos webs desde **$500.000 COP**, catálogos desde **$750.000 COP** y tiendas desde **$1.200.000 COP**. Escríbenos directo al **WhatsApp +57 312 217 4851** (soporte con **Jhon Alexander Vásquez Revelo**).'
      setMessages(prev => [...prev, { role: 'assistant', text: fallbackMsg }])
      speak(fallbackMsg)
    } finally {
      setLoading(false)
    }
  }, [cancelSpeech, speak])

  const toggleMic = useCallback(() => {
    if (!SpeechRecognition) return

    if (listening) {
      recognRef.current?.stop()
      setListening(false)
      return
    }

    cancelSpeech()
    const recog = new SpeechRecognition()
    recog.lang = 'es-CO'
    recog.interimResults = false
    recog.maxAlternatives = 1
    recog.continuous = false

    recog.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim()
      if (transcript) {
        setInput(transcript)
        setTimeout(() => sendPrompt(transcript), 80)
      }
    }

    recog.onerror = () => setListening(false)
    recog.onend = () => setListening(false)

    recognRef.current = recog
    recog.start()
    setListening(true)
  }, [listening, cancelSpeech, sendPrompt])

  const handleSubmit = (e) => {
    e.preventDefault()
    sendPrompt(input)
  }

  const resetChat = () => {
    cancelSpeech()
    setMessages([INITIAL_MESSAGE])
    setInput('')
  }

  const toggleTts = () => {
    if (ttsEnabled) cancelSpeech()
    setTtsEnabled(v => !v)
  }

  const waUrl = `https://wa.me/573122174851?text=${encodeURIComponent(
    'Hola Javrel Studio, vengo del Asistente IA y me gustaría cotizar un proyecto.'
  )}`

  return (
    <div className="fixed bottom-5 right-4 sm:right-6 z-50 flex flex-col items-end">
      {/* ── Ventana de chat desplegable ──────────────────────────────────── */}
      {open && (
        <div
          role="dialog"
          aria-label="Asistente IA de Javrel Studio"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[384px] max-h-[78vh] rounded-[28px] overflow-hidden flex flex-col transition-all duration-300"
          style={{
            background: 'rgba(245, 248, 255, 0.9)',
            backdropFilter: 'blur(22px) saturate(1.6)',
            WebkitBackdropFilter: 'blur(22px) saturate(1.6)',
            border: '1.5px solid rgba(255, 255, 255, 0.95)',
            boxShadow:
              '0 24px 64px -12px rgba(0, 107, 255, 0.28), 0 8px 24px -6px rgba(112, 40, 255, 0.18), inset 0 1px 0 rgba(255,255,255,0.95)',
          }}
        >
          {/* Cabecera */}
          <div
            className="px-4 py-3.5 flex items-center justify-between gap-2 border-b border-white/80"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.92), rgba(240,238,255,0.85))',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                  style={{
                    background: 'linear-gradient(135deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)',
                    boxShadow: 'inset 0 1px 1.5px rgba(255,255,255,0.6), 0 6px 14px -3px rgba(0,107,255,0.45)',
                  }}
                >
                  <span
                    className="text-white text-sm font-extrabold tracking-tight"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    JS
                  </span>
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-extrabold text-[#101633] truncate">
                    Asistente IA · Javrel Studio
                  </h3>
                </div>
                <p className="text-[11px] font-medium text-[#52617F] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  En línea · Responde al instante
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={toggleTts}
                title={ttsEnabled ? 'Silenciar voz' : 'Activar voz'}
                aria-label={ttsEnabled ? 'Silenciar voz del asistente' : 'Activar voz del asistente'}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                  ttsEnabled
                    ? 'text-[#006BFF] hover:bg-blue-50/80'
                    : 'text-[#52617F] hover:bg-white/80'
                }`}
              >
                {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={resetChat}
                title="Reiniciar conversación"
                aria-label="Reiniciar conversación"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#52617F] hover:text-[#006BFF] hover:bg-white/80 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Cerrar chat"
                aria-label="Cerrar chat"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#52617F] hover:text-[#101633] hover:bg-white/80 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Área de mensajes */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3 max-h-[340px]"
          >
            {messages.map((m, i) => {
              const isUser = m.role === 'user'
              return (
                <div
                  key={i}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'text-white rounded-br-sm shadow-md'
                        : 'text-[#101633] rounded-bl-sm shadow-sm'
                    }`}
                    style={
                      isUser
                        ? {
                            background: 'linear-gradient(135deg, #006BFF 0%, #7028FF 100%)',
                            boxShadow: '0 6px 18px -4px rgba(0, 107, 255, 0.35)',
                          }
                        : {
                            background: 'rgba(255, 255, 255, 0.94)',
                            border: '1px solid rgba(255, 255, 255, 0.95)',
                          }
                    }
                  >
                    {isUser ? m.text : renderFormattedText(m.text)}
                  </div>
                </div>
              )
            })}

            {loading && (
              <div className="flex justify-start">
                <div
                  className="rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs font-medium text-[#52617F] flex items-center gap-2 shadow-sm"
                  style={{
                    background: 'rgba(255, 255, 255, 0.92)',
                    border: '1px solid rgba(255, 255, 255, 0.95)',
                  }}
                >
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#006BFF] animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7028FF] animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-bounce" style={{ animationDelay: '300ms' }} />
                  </span>
                  <span>Escribiendo...</span>
                </div>
              </div>
            )}
          </div>

          {/* Chips sugeridos + CTA WhatsApp */}
          <div className="px-4 pt-2 pb-2 border-t border-white/70 space-y-2 bg-white/40">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map(q => (
                <button
                  key={q}
                  type="button"
                  disabled={loading}
                  onClick={() => sendPrompt(q)}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/85 text-[#101633] border border-blue-200/70 hover:border-[#006BFF] hover:text-[#006BFF] transition-colors disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
              style={{ background: 'linear-gradient(100deg, #007BFF 0%, #174BFF 45%, #7028FF 100%)' }}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Cotizar por WhatsApp (+57 312 217 4851)</span>
            </a>
          </div>

          {/* Input + Mic */}
          <form onSubmit={handleSubmit} className="p-3 pt-2 bg-white/60 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Escribe tu consulta aquí..."
              disabled={loading}
              onKeyDown={e => e.stopPropagation()}
              onKeyUp={e => e.stopPropagation()}
              onKeyPress={e => e.stopPropagation()}
              className="flex-1 px-3.5 py-2.5 rounded-full text-xs sm:text-sm text-[#101633] placeholder:text-[#52617F]/70 bg-white/90 border border-blue-200/70 focus:outline-none focus:ring-2 focus:ring-[#006BFF]/30 focus:border-[#006BFF]"
            />
            {SpeechRecognition && (
              <button
                type="button"
                onClick={toggleMic}
                disabled={loading}
                aria-label={listening ? 'Detener micrófono' : 'Activar micrófono'}
                title={listening ? 'Detener micrófono' : 'Hablar'}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 shrink-0 ${
                  listening
                    ? 'bg-red-500 text-white shadow-md animate-pulse'
                    : 'bg-white/90 text-[#52617F] border border-blue-200/70 hover:text-[#006BFF] hover:border-[#006BFF]/50'
                } disabled:opacity-45`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Enviar mensaje"
              className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md transition-transform duration-200 hover:scale-105 active:scale-95 disabled:opacity-45 disabled:hover:scale-100 shrink-0"
              style={{
                background: 'linear-gradient(135deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)',
              }}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* ── Botón flotante Glassmorphism ─────────────────────────────────── */}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-label={open ? 'Cerrar Asistente IA' : 'Abrir Asistente IA de Javrel Studio'}
        className="group relative flex items-center gap-2.5 px-4 py-3.5 rounded-full text-white font-bold text-sm transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.04] active:scale-[0.97]"
        style={{
          background: 'linear-gradient(135deg, #00D9FF 0%, #006BFF 48%, #7028FF 100%)',
          boxShadow:
            'inset 0 1.5px 2px rgba(255, 255, 255, 0.65), 0 12px 30px -5px rgba(0, 107, 255, 0.55), 0 6px 18px -4px rgba(112, 40, 255, 0.45)',
        }}
      >
        <span className="relative flex items-center justify-center">
          {open ? <X className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
          {!open && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#006BFF]" />
          )}
        </span>
        <span className="hidden sm:inline tracking-tight">Asistente IA</span>
        {!open && <Sparkles className="w-4 h-4 opacity-90 hidden sm:inline" />}
      </button>
    </div>
  )
}
