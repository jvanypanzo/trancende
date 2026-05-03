import React from 'react';

const PoliticaDePrivacidade: React.FC = () => (
  <main className="min-h-screen bg-zinc-100 flex flex-col md:flex-row items-stretch justify-stretch p-0">
    <div className="flex flex-1 flex-col md:flex-row w-full h-full bg-white md:rounded-2xl md:shadow-lg overflow-hidden">
      <div className="flex-1 p-4 md:p-12 text-zinc-900 font-['Roboto'] overflow-y-auto bg-white">
        <h1 className="text-4xl font-extrabold mb-8 tracking-tight text-black">Política de Privacidade</h1>
        <div className="space-y-8 text-base md:text-lg leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold mb-2 text-zinc-800 border-l-4 border-black pl-3">1. Ciclo de Vida do Dado & Transparência</h2>
            <p className="ml-2 text-zinc-700">Seus dados são tratados com máxima transparência, desde a coleta até a exclusão. Todas as operações são documentadas e auditáveis.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold mb-2 text-zinc-800 border-l-4 border-black pl-3">2. Base Legal por Finalidade</h2>
            <table className="w-full text-left border mb-4">
              <thead>
                <tr className="bg-zinc-100">
                  <th className="p-2 border">Dado</th>
                  <th className="p-2 border">Finalidade</th>
                  <th className="p-2 border">Base Legal</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 border">E-mail</td>
                  <td className="p-2 border">Cadastro, login, notificações</td>
                  <td className="p-2 border">Consentimento, Execução de Contrato</td>
                </tr>
                <tr>
                  <td className="p-2 border">Nome</td>
                  <td className="p-2 border">Identificação do usuário</td>
                  <td className="p-2 border">Consentimento</td>
                </tr>
                <tr>
                  <td className="p-2 border">Dados de uso</td>
                  <td className="p-2 border">Melhoria do serviço, segurança</td>
                  <td className="p-2 border">Legítimo Interesse</td>
                </tr>
              </tbody>
            </table>
            <p className="ml-2 text-zinc-700">Outras operações podem ser detalhadas mediante solicitação.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold mb-2 text-zinc-800 border-l-4 border-black pl-3">3. Retenção de Dados</h2>
            <table className="w-full text-left border mb-4">
              <thead>
                <tr className="bg-zinc-100">
                  <th className="p-2 border">Categoria</th>
                  <th className="p-2 border">Tempo de Retenção</th>
                  <th className="p-2 border">Critério de Eliminação</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 border">E-mail, Nome</td>
                  <td className="p-2 border">Enquanto durar a relação contratual ou até revogação do consentimento</td>
                  <td className="p-2 border">Solicitação do titular ou término da relação</td>
                </tr>
                <tr>
                  <td className="p-2 border">Dados de uso</td>
                  <td className="p-2 border">Até 5 anos</td>
                  <td className="p-2 border">Anonimização ou solicitação do titular</td>
                </tr>
              </tbody>
            </table>
          </section>
          <section>
            <h2 className="text-2xl font-bold mb-2 text-zinc-800 border-l-4 border-black pl-3">4. Transferência Internacional</h2>
            <p className="ml-2 text-zinc-700">Dados podem ser armazenados em servidores fora do Brasil (ex: AWS, Google Cloud). Utilizamos cláusulas contratuais padrão e certificações internacionais para garantir a proteção dos dados.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold mb-2 text-zinc-800 border-l-4 border-black pl-3">5. Decisões Automatizadas e Profiling</h2>
            <p className="ml-2 text-zinc-700">Utilizamos algoritmos para recomendações e personalização. O usuário pode solicitar revisão humana de decisões automatizadas a qualquer momento pelo canal de contato abaixo.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold mb-2 text-zinc-800 border-l-4 border-black pl-3">6. Gestão de Incidentes</h2>
            <p className="ml-2 text-zinc-700">Adotamos protocolos rígidos de segurança. Em caso de incidente, notificaremos a ANPD e os titulares afetados conforme a legislação.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold mb-2 text-zinc-800 border-l-4 border-black pl-3">7. Dados de Menores</h2>
            <p className="ml-2 text-zinc-700">Caso o serviço seja utilizado por menores de idade, exigimos consentimento parental verificável e mecanismos de controle reforçados.</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold mb-2 text-zinc-800 border-l-4 border-black pl-3">8. Encarregado de Dados (DPO)</h2>
            <p className="ml-2 text-zinc-700">Nome: João Silva<br />E-mail: dpo@lycend.com<br />Telefone: +55 11 99999-9999</p>
          </section>
        </div>
        <div className="mt-10 flex flex-col items-center">
          <span className="inline-block bg-black text-white text-xs rounded-full px-4 py-2 font-bold tracking-widest animate-bounce">Role até o final para aceitar</span>
        </div>
      </div>
      <div className="hidden md:block relative flex-1 min-h-[300px] bg-zinc-200">
        <img
          src="/fundo/pessoa.png"
          alt="Pessoa usando música"
          className="w-full h-full object-cover min-h-[300px]"
        />
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="absolute bottom-6 left-6 text-white">
          <h2 className="text-2xl font-bold">LYCEND</h2>
          <p className="text-sm opacity-80">Stream your vibe</p>
        </div>
      </div>
    </div>
  </main>
);

export default PoliticaDePrivacidade;
