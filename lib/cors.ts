/**
 * CORS para os POST públicos (/api/lead, /api/whatsapp-click).
 *
 * O site estático no cPanel (https://icardcase.com.br) faz POST JSON
 * cross-origin para a API que continua na Vercel, então a API precisa
 * responder ao preflight (OPTIONS) e devolver Access-Control-Allow-Origin
 * só para os domínios próprios — a mesma lista de lib/origin.ts.
 * Qualquer outra origem recebe 403 sem header CORS e o navegador bloqueia
 * a leitura da resposta. Sem credenciais (sem Allow-Credentials).
 */
import { NextResponse } from 'next/server'
import { isAllowedOrigin } from '@/lib/origin'

export function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('origin')
  const headers: Record<string, string> = { Vary: 'Origin' }
  if (origin && isAllowedOrigin(request)) {
    headers['Access-Control-Allow-Origin'] = origin
  }
  return headers
}

export function corsJson(request: Request, body: unknown, init?: ResponseInit): NextResponse {
  const headers = new Headers(init?.headers)
  for (const [key, value] of Object.entries(corsHeaders(request))) {
    headers.set(key, value)
  }
  return NextResponse.json(body, { ...init, headers })
}

export function corsPreflight(request: Request): NextResponse {
  const headers = new Headers(corsHeaders(request))
  headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
  headers.set('Access-Control-Allow-Headers', 'Content-Type')
  headers.set('Access-Control-Max-Age', '86400')
  return new NextResponse(null, { status: 204, headers })
}
