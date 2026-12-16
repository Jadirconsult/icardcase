import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Termos de Uso',
  description: 'Termos de Uso do site da Icardcase: condições de navegação, serviços, propriedade intelectual e responsabilidades.',
  path: '/termos-de-uso',
})

export default function TermosDeUsoPage() {
  const updatedAt = '15 de dezembro de 2026'

  return (
    <section className="section-y">
      <div className="container-content max-w-prose-wide">
        <p className="section-kicker">DOCUMENTO LEGAL</p>
        <h1 className="mt-2 text-display-lg text-ink">Termos de Uso</h1>
        <p className="mt-4 mb-12 text-ink-subtle">Última atualização: {updatedAt}</p>

        <div className="prose-icardcase">
          <p>
            Estes Termos de Uso regulam o acesso e a navegação neste site, mantido pela{' '}
            <strong>Icardcase</strong> (nome fantasia de{' '}
            <strong>J Oliver Serviços de Informática TI Ltda</strong>, CNPJ 13.437.391/0001-58,
            com sede na Rua Bahia, 43, Badu, Niterói/RJ). Ao navegar neste site, você concorda
            com as condições abaixo. Se não concordar, não utilize o site.
          </p>

          <h2>1. O que este site é</h2>
          <p>
            Este é um site institucional. Ele apresenta os serviços da Icardcase —
            desenvolvimento de sistemas web e mobile sob medida, infraestrutura e redes,
            suporte técnico, segurança e backup, consultoria em TI e diagnósticos como o
            Raio-X de TI — e oferece canais de contato (formulário, WhatsApp e e-mail).
            Nenhuma contratação é concluída automaticamente por este site.
          </p>

          <h2>2. Propostas e contratação de serviços</h2>
          <ul>
            <li>Valores, prazos e escopo exibidos no site têm caráter informativo e podem ser atualizados sem aviso prévio.</li>
            <li>A contratação de qualquer serviço depende de proposta comercial específica, aceita pelas partes, que prevalece sobre as informações gerais deste site.</li>
            <li>Diagnósticos pagos (ex.: Raio-X de TI) têm entregável, preço e condições descritos na página da oferta e confirmados antes do pagamento.</li>
          </ul>

          <h2>3. Uso adequado</h2>
          <p>Ao usar os canais de contato, você se compromete a:</p>
          <ul>
            <li>Fornecer informações verdadeiras e atualizadas</li>
            <li>Não enviar conteúdo ilícito, ofensivo ou que viole direitos de terceiros</li>
            <li>Não tentar acessar áreas restritas, burlar mecanismos de segurança ou sobrecarregar a infraestrutura do site</li>
          </ul>

          <h2>4. Propriedade intelectual</h2>
          <p>
            Textos, marca, logotipo, layout, imagens e demais conteúdos deste site pertencem à
            Icardcase ou a seus licenciantes e são protegidos pela legislação brasileira de
            direitos autorais e propriedade industrial. É proibida a reprodução, distribuição ou
            uso comercial sem autorização prévia e por escrito. Cases e resultados citados
            pertencem aos respectivos contextos e clientes.
          </p>

          <h2>5. Disponibilidade e informações</h2>
          <p>
            Trabalhamos para manter o site disponível e as informações corretas, mas não
            garantimos operação ininterrupta nem ausência total de erros. Conteúdos técnicos
            (artigos e insights) têm finalidade informativa e não substituem avaliação
            profissional do seu caso concreto.
          </p>

          <h2>6. Links externos</h2>
          <p>
            Este site pode conter links para páginas de terceiros (ex.: Instagram, ANPD).
            Não nos responsabilizamos pelo conteúdo, políticas ou práticas desses sites.
          </p>

          <h2>7. Privacidade e LGPD</h2>
          <p>
            O tratamento de dados pessoais coletados por este site segue a nossa{' '}
            <a href="/politica-privacidade">Política de Privacidade</a>, em conformidade com a
            Lei Geral de Proteção de Dados (Lei nº 13.709/2018). Dúvidas e exercício de direitos:
            {' '}<a href="mailto:contatos@icardcase.com.br">contatos@icardcase.com.br</a>.
          </p>

          <h2>8. Alterações destes termos</h2>
          <p>
            Estes Termos podem ser atualizados a qualquer tempo. A versão vigente é sempre a
            publicada nesta página, com a data de atualização indicada no topo.
          </p>

          <h2>9. Lei aplicável e foro</h2>
          <p>
            Estes Termos são regidos pela legislação brasileira. Fica eleito o foro da comarca
            de Niterói/RJ para dirimir controvérsias, salvo disposição legal em contrário.
          </p>
        </div>
      </div>
    </section>
  )
}
