/**
 * URL base da API para os POST do site.
 *
 * Quando o site roda estático no cPanel, o formulário e o botão do
 * WhatsApp apontam para a API que continua na Vercel
 * (NEXT_PUBLIC_API_URL=https://icardcase.vercel.app). Sem a variável,
 * devolve o caminho relativo como antes, então o mesmo código funciona
 * quando site e API moram juntos (deploy da Vercel).
 */
export function apiUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '')
  if (!base) return path
  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}
