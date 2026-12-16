'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Loader2, CheckCircle2, AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { apiUrl } from '@/lib/api-url'
import { buildWhatsAppUrl } from '@/lib/constants'
import { trackLeadConversion, trackLeadError } from '@/lib/analytics'

/* Fluxo de contato "uma pergunta de cada vez" (ref. 59, @jorgedaweb):
   substitui o formulário longo por etapas curtas e, no fim, registra o lead
   na mesma API (/api/lead) e oferece abrir o WhatsApp com o resumo pronto.
   O LeadForm antigo continua no repo para reversão fácil. */

const AJUDA = [
  'Sistema web sob medida',
  'Aplicativo mobile',
  'Infraestrutura e redes',
  'Segurança e backup (LGPD)',
  'Suporte técnico recorrente',
  'Diagnóstico Raio-X de TI',
  'Outro assunto',
]

const OBJETIVO = [
  'Automatizar um processo manual',
  'Substituir planilha ou sistema antigo',
  'Conseguir mais clientes ou vendas',
  'Reduzir risco de parada ou perda de dados',
  'Organizar a TI da empresa',
  'Outro objetivo',
]

const PRAZO = ['É urgente', 'Este mês', 'Nos próximos 3 meses', 'Só estou pesquisando']

const SEGMENTOS = [
  { value: 'contabilidade', label: 'Escritório contábil' },
  { value: 'financeira', label: 'Financeira / Crédito' },
  { value: 'industria', label: 'Indústria / Empresa' },
  { value: 'outro', label: 'Outro' },
] as const

type Segmento = (typeof SEGMENTOS)[number]['value']

const TOTAL = 6

export function LeadFlow() {
  const [step, setStep] = useState(1)
  const [ajuda, setAjuda] = useState('')
  const [objetivo, setObjetivo] = useState('')
  const [prazo, setPrazo] = useState('')
  const [nome, setNome] = useState('')
  const [empresa, setEmpresa] = useState('')
  const [segmento, setSegmento] = useState<Segmento | ''>('')
  const [whatsapp, setWhatsapp] = useState('')
  const [email, setEmail] = useState('')
  const [detalhe, setDetalhe] = useState('')
  const [consentimento, setConsentimento] = useState(false)
  const [website, setWebsite] = useState('') // honeypot
  const [state, setState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const searchParams = useSearchParams()

  const utms = {
    utm_source: searchParams.get('utm_source') || '',
    utm_medium: searchParams.get('utm_medium') || '',
    utm_campaign: searchParams.get('utm_campaign') || '',
    origem: searchParams.get('origem') || 'fluxo_contato',
  }

  const resumo = [
    `Preciso de ajuda com: ${ajuda}`,
    `Objetivo principal: ${objetivo}`,
    `Prazo: ${prazo}`,
    detalhe.trim() ? `Detalhes: ${detalhe.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  const whatsappUrl = buildWhatsAppUrl(
    `Olá, sou ${nome.trim()} (${empresa.trim()}).\n${resumo}\nMeu WhatsApp: ${whatsapp.trim()}`,
  )

  const emailOk = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email.trim())
  const whatsappOk = whatsapp.replace(/\D/g, '').length >= 10

  const canContinue =
    step === 1 ? Boolean(ajuda)
    : step === 2 ? Boolean(objetivo)
    : step === 3 ? Boolean(prazo)
    : step === 4 ? nome.trim().length >= 2 && empresa.trim().length >= 2 && Boolean(segmento)
    : step === 5 ? whatsappOk && emailOk
    : consentimento

  async function handleSubmit() {
    if (state === 'submitting' || !canContinue) return
    setState('submitting')
    setErrorMessage('')
    try {
      const response = await fetch(apiUrl('/api/lead'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nome.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          empresa: empresa.trim(),
          segmento,
          mensagem: resumo,
          consentimentoLgpd: consentimento,
          website,
          ...utms,
        }),
      })
      const result = (await response.json().catch(() => ({}))) as { id?: string; error?: string }
      if (!response.ok) {
        trackLeadError(response.status, utms.origem)
        setErrorMessage(result.error || 'Erro ao enviar. Tente o WhatsApp direto abaixo.')
        setState('error')
        return
      }
      trackLeadConversion({ id: result.id, origem: utms.origem })
      setState('success')
    } catch {
      trackLeadError('rede', utms.origem)
      setErrorMessage('Erro de conexão. Você ainda pode mandar pelo WhatsApp abaixo.')
      setState('error')
    }
  }

  if (state === 'success') {
    return (
      <div role="status" aria-live="polite" className="surface-card p-8 text-center border-accent/30">
        <h3 className="text-xl font-semibold text-ink mb-2">
          <CheckCircle2 className="inline h-5 w-5 text-accent-text mr-1.5 -mt-0.5" aria-hidden="true" />
          Recebido, {nome.trim().split(' ')[0]}!
        </h3>
        <p className="text-ink-muted leading-relaxed">
          Respondemos em até <strong className="text-ink">4 horas úteis</strong>. Quer adiantar?
          Abra o WhatsApp com o resumo já preenchido:
        </p>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-5 btn-primary btn-lg inline-flex">
          Continuar no WhatsApp
        </a>
      </div>
    )
  }

  const options = (items: string[], value: string, set: (v: string) => void) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          role="radio"
          aria-checked={value === item}
          onClick={() => set(item)}
          className={cn(
            'min-h-[52px] rounded-md border p-4 text-left text-sm font-medium transition-colors',
            value === item
              ? 'border-accent bg-accent/10 text-ink'
              : 'border-hairline bg-surface-1 text-ink-muted hover:border-accent/50 hover:text-ink',
          )}
        >
          {item}
        </button>
      ))}
    </div>
  )

  const question = (title: string, body: React.ReactNode) => (
    <div>
      <h3 className="text-headline text-ink mb-5">{title}</h3>
      {body}
    </div>
  )

  return (
    <div className="surface-card p-6 sm:p-8">
      {/* Honeypot — invisível pra humano, bot preenche */}
      <div className="absolute left-[-9999px]" aria-hidden="true">
        <label htmlFor="website-flow">Não preencha este campo</label>
        <input type="text" id="website-flow" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div className="mb-7">
        <p className="text-xs font-medium text-ink-subtle mb-2">
          Pergunta {step} de {TOTAL} — leva menos de 1 minuto
        </p>
        <div className="h-1.5 rounded-full bg-surface-1 overflow-hidden" aria-hidden="true">
          <div className="h-full bg-accent transition-all" style={{ width: `${(step / TOTAL) * 100}%` }} />
        </div>
      </div>

      {step === 1 && question('Com o que você precisa de ajuda?', options(AJUDA, ajuda, setAjuda))}
      {step === 2 && question('Qual é o seu objetivo principal?', options(OBJETIVO, objetivo, setObjetivo))}
      {step === 3 && question('Para quando você precisa?', options(PRAZO, prazo, setPrazo))}

      {step === 4 &&
        question(
          'Como podemos te chamar?',
          <div className="space-y-5">
            <div>
              <label htmlFor="flow-nome" className="block text-sm font-medium text-ink mb-1.5">Seu nome *</label>
              <input id="flow-nome" type="text" autoComplete="name" maxLength={100} value={nome} onChange={(e) => setNome(e.target.value)} className="field-input" />
            </div>
            <div>
              <label htmlFor="flow-empresa" className="block text-sm font-medium text-ink mb-1.5">Empresa *</label>
              <input id="flow-empresa" type="text" autoComplete="organization" maxLength={200} value={empresa} onChange={(e) => setEmpresa(e.target.value)} className="field-input" />
            </div>
            <div>
              <label htmlFor="flow-segmento" className="block text-sm font-medium text-ink mb-1.5">Segmento *</label>
              <select id="flow-segmento" value={segmento} onChange={(e) => setSegmento(e.target.value as Segmento)} className="field-input">
                <option value="" disabled>Selecione…</option>
                {SEGMENTOS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>,
        )}

      {step === 5 &&
        question(
          'Para onde respondemos?',
          <div className="space-y-5">
            <div>
              <label htmlFor="flow-whatsapp" className="block text-sm font-medium text-ink mb-1.5">Seu WhatsApp *</label>
              <input id="flow-whatsapp" type="tel" autoComplete="tel" inputMode="tel" placeholder="(21) 99999-9999" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="field-input" />
            </div>
            <div>
              <label htmlFor="flow-email" className="block text-sm font-medium text-ink mb-1.5">E-mail corporativo *</label>
              <input id="flow-email" type="email" autoComplete="email" inputMode="email" maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} className="field-input" />
            </div>
          </div>,
        )}

      {step === 6 &&
        question(
          'Quer acrescentar algum detalhe? (opcional)',
          <div className="space-y-5">
            <textarea
              id="flow-detalhe"
              rows={4}
              maxLength={1500}
              value={detalhe}
              onChange={(e) => setDetalhe(e.target.value)}
              placeholder="Se quiser, conte em uma frase o que está acontecendo hoje."
              className="field-input resize-y"
              aria-label="Detalhe opcional"
            />
            <div className="rounded-md border border-hairline bg-surface-1 p-4 text-sm text-ink-muted whitespace-pre-line">
              {resumo}
            </div>
            <div className="flex items-start gap-3 rounded-md border border-hairline bg-surface-1 p-4">
              <input
                type="checkbox"
                id="flow-consentimento"
                checked={consentimento}
                onChange={(e) => setConsentimento(e.target.checked)}
                className="mt-1 h-4 w-4 flex-shrink-0 cursor-pointer accent-accent"
              />
              <label htmlFor="flow-consentimento" className="cursor-pointer text-sm text-ink leading-relaxed">
                Concordo com a{' '}
                <a href="/politica-privacidade" target="_blank" rel="noopener noreferrer" className="font-medium text-accent-text underline underline-offset-2 hover:text-ink">
                  Política de Privacidade
                </a>{' '}
                e autorizo o contato comercial, conforme a LGPD. *
              </label>
            </div>
          </div>,
        )}

      {state === 'error' && errorMessage && (
        <div role="alert" className="mt-5 flex items-start gap-3 rounded-md border border-danger/40 bg-danger/10 p-4">
          <AlertCircle className="h-5 w-5 text-danger-text flex-shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm text-ink">{errorMessage}</p>
        </div>
      )}

      <div className="mt-8 flex items-center justify-between gap-4">
        {step > 1 ? (
          <button type="button" onClick={() => setStep(step - 1)} className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Voltar
          </button>
        ) : (
          <span />
        )}

        {step < TOTAL ? (
          <button
            type="button"
            disabled={!canContinue}
            onClick={() => setStep(step + 1)}
            className="btn-primary btn-lg inline-flex items-center gap-2 disabled:opacity-40"
          >
            Continuar <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            disabled={!canContinue || state === 'submitting'}
            onClick={handleSubmit}
            className="btn-primary btn-lg inline-flex items-center gap-2 disabled:opacity-40"
          >
            {state === 'submitting' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Enviando…
              </>
            ) : (
              'Enviar e falar no WhatsApp'
            )}
          </button>
        )}
      </div>

      {state === 'error' && (
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-[44px] items-center text-sm font-medium text-accent-text hover:underline underline-offset-4">
          Mandar direto pelo WhatsApp, sem o formulário
        </a>
      )}
    </div>
  )
}
