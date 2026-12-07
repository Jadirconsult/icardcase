/**
 * POST /api/lead
 *
 * Captura de lead com camadas de segurança:
 * 0. Origin/Referer dos próprios domínios (403) + Content-Type JSON (415)
 * 1. Rate limiting (3/hora por IP)
 * 2. Honeypot anti-bot
 * 3. Validação Zod
 * 4. Sanitização (regex inline em lib/validation)
 * 5. Audit log automático (trigger Postgres)
 * 6. Notificação por e-mail (SMTP) — falha silenciosa
 */
import { type NextRequest } from 'next/server'
import { waitUntil } from '@vercel/functions'
import { getSupabaseAdmin } from '@/lib/supabase'
import { leadSchema, sanitizeText } from '@/lib/validation'
import { leadFormRateLimit, checkRateLimit, getClientIp, maskIp } from '@/lib/rate-limit'
import { notifyLeadViaEmail } from '@/lib/notify'
import { isAllowedOrigin } from '@/lib/origin'
import { corsJson, corsPreflight } from '@/lib/cors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function OPTIONS(request: NextRequest) {
  return corsPreflight(request)
}

/** `application/json` com ou sem parâmetros (`; charset=utf-8`). */
function isJsonContentType(request: NextRequest): boolean {
  const mediaType = request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()
  return mediaType === 'application/json'
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)

  // 0a. ORIGIN — fail-closed em produção. Resposta genérica: não conta ao
  // chamador o que faltou.
  if (!isAllowedOrigin(request)) {
    console.warn('[Lead] Origem recusada:', { ip: maskIp(ip) })
    return corsJson(request, { ok: false, error: 'Requisição recusada' }, { status: 403 })
  }

  // 0b. CONTENT-TYPE — só JSON. Um <form> HTML de outro site só consegue mandar
  // text/plain, urlencoded ou multipart sem preflight; exigir JSON fecha esse
  // vetor de CSRF mesmo que o Origin seja forjado/omitido.
  if (!isJsonContentType(request)) {
    return corsJson(request, { ok: false, error: 'Content-Type não suportado' }, { status: 415 })
  }

  // 1. RATE LIMIT
  const rateCheck = await checkRateLimit(leadFormRateLimit, ip)
  if (!rateCheck.allowed) {
    return corsJson(request,
      { ok: false, error: 'Muitas tentativas. Tente novamente em alguns minutos.', retryAfter: rateCheck.reset },
      { status: 429, headers: { 'Retry-After': String(Math.ceil((rateCheck.reset - Date.now()) / 1000)) } }
    )
  }

  // 2. PARSE + VALIDATE
  let body: unknown
  try { body = await request.json() }
  catch { return corsJson(request, { ok: false, error: 'Payload inválido' }, { status: 400 }) }

  const parsed = leadSchema.safeParse(body)
  if (!parsed.success) {
    return corsJson(request,
      { ok: false, error: 'Dados inválidos', issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    )
  }

  const data = parsed.data

  // 3. HONEYPOT — não devolver string fixa 'honeypot' (entrega detecção pro bot).
  // Retornar um UUID realista pra simular insert OK, mas sem gravar nada.
  if (data.website && data.website.length > 0) {
    console.warn('[Lead] Honeypot:', { ip: maskIp(ip), website: data.website.substring(0, 50) })
    return corsJson(request,
      { ok: true, id: crypto.randomUUID(), message: 'Recebemos seu contato.' },
      { status: 200 },
    )
  }

  // 4. SANITIZE
  const sanitized = {
    nome: sanitizeText(data.nome),
    email: data.email,
    whatsapp: data.whatsapp,
    empresa: sanitizeText(data.empresa),
    segmento: data.segmento,
    mensagem: sanitizeText(data.mensagem),
    origem: data.origem ? sanitizeText(data.origem) : null,
    utm_source: data.utm_source ? sanitizeText(data.utm_source) : null,
    utm_medium: data.utm_medium ? sanitizeText(data.utm_medium) : null,
    utm_campaign: data.utm_campaign ? sanitizeText(data.utm_campaign) : null,
  }

  // 5. INSERT
  const supabase = getSupabaseAdmin()
  const userAgent = request.headers.get('user-agent')?.substring(0, 500) ?? null
  const referrer = request.headers.get('referer')?.substring(0, 500) ?? null

  const { data: inserted, error } = await supabase
    .from('leads')
    .insert({
      ...sanitized,
      referrer,
      ip_address: ip !== 'unknown' ? ip : null,
      user_agent: userAgent,
      consentimento_lgpd: data.consentimentoLgpd,
      consentimento_data: new Date().toISOString(),
      consentimento_ip: ip !== 'unknown' ? ip : null,
      status: 'novo',
    })
    .select('id')
    .single()

  if (error || !inserted) {
    // Log com IP mascarado e código do erro Postgres (sem expor schema).
    console.error('[Lead] Erro insert:', { ip: maskIp(ip), code: error?.code ?? 'unknown' })
    return corsJson(request,
      { ok: false, error: 'Erro ao registrar. Tente o WhatsApp direto.' },
      { status: 500 }
    )
  }

  // 6. NOTIFICAÇÃO POR E-MAIL (falha silenciosa, não bloqueia a resposta).
  // waitUntil: sem ele a Vercel congela a function assim que a resposta sai
  // e o envio SMTP (1-3s de handshake) morre no meio — e-mail nunca chega.
  waitUntil(
    notifyLeadViaEmail({
      nome: sanitized.nome,
      empresa: sanitized.empresa,
      segmento: sanitized.segmento,
      whatsapp: sanitized.whatsapp,
      email: sanitized.email,
      mensagem: sanitized.mensagem,
      origem: sanitized.origem || undefined,
      utm_source: sanitized.utm_source || undefined,
      utm_medium: sanitized.utm_medium || undefined,
      utm_campaign: sanitized.utm_campaign || undefined,
      leadId: inserted.id,
    }).catch(err => console.error('[Lead] Notif email:', err))
  )

  return corsJson(request,
    { ok: true, id: inserted.id, message: 'Recebemos seu contato. Retornaremos via WhatsApp em até 4 horas úteis.' },
    { status: 200 }
  )
}

export async function GET(request: NextRequest) {
  return corsJson(request, { ok: false, error: 'Method not allowed' }, { status: 405 })
}
