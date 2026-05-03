import { useState, useRef } from 'react';
import { DialogClose, DialogTitle, DialogDescription } from '@ui/dialog/dialog';

export function PrivacyModalContent({ onAccept }: { onAccept: () => void }) {
  const [scrolledToEnd, setScrolledToEnd] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;

    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 8) {
      setScrolledToEnd(true);
    }
  };

  return (
    <div className="flex flex-col h-[80vh] w-full bg-spotify-base text-white">

      {/* HEADER */}
      <div className="px-6 pt-8 pb-6 border-b border-white/10 bg-spotify-base">
        <DialogTitle asChild>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
            Política de Privacidade
          </h1>
        </DialogTitle>

        <DialogDescription asChild>
          <p className="text-white/50 mt-2 text-sm">
            Última atualização: 30 de Março de 2026
          </p>
        </DialogDescription>
      </div>

      {/* CONTENT */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-6 bg-spotify-base custom-scrollbar"
      >
        <div className="max-w-3xl mx-auto space-y-8 text-white/70 leading-relaxed text-[15px]">

          <section>
            <p className="mb-4 text-white/70">
              Esta Política de Privacidade descreve como a Lycend recolhe e utiliza os seus dados.
            </p>

            <ul className="list-disc ml-6 space-y-1 text-white/60">
              <li>Coleta de dados pessoais e de uso</li>
              <li>Melhoria da experiência do utilizador</li>
              <li>Proteção e segurança dos dados</li>
              <li>Direitos do utilizador</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-2 text-white border-l-4 border-primary pl-3">
              1. Dados Recolhidos
            </h2>

            <ul className="list-disc ml-6 space-y-1 text-white/60">
              <li>Nome, e-mail e dados básicos</li>
              <li>Informações de utilização</li>
              <li>Cookies e identificadores</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-2 text-white border-l-4 border-primary pl-3">
              2. Uso das Informações
            </h2>

            <ul className="list-disc ml-6 space-y-1 text-white/60">
              <li>Personalização da experiência</li>
              <li>Melhoria da plataforma</li>
              <li>Segurança e prevenção de fraude</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-2 text-white border-l-4 border-primary pl-3">
              3. Partilha de Dados
            </h2>

            <ul className="list-disc ml-6 space-y-1 text-white/60">
              <li>Apenas quando exigido por lei</li>
              <li>Com serviços essenciais da plataforma</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-2 text-white border-l-4 border-primary pl-3">
              4. Direitos
            </h2>

            <ul className="list-disc ml-6 space-y-1 text-white/60">
              <li>Acesso e remoção de dados</li>
              <li>Portabilidade</li>
              <li>Revogação de consentimento</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-2 text-white border-l-4 border-primary pl-3">
              5. Segurança
            </h2>

            <p className="text-white/60">
              Implementamos medidas técnicas para proteger os seus dados.
            </p>
          </section>

        </div>
      </div>

      {/* FOOTER */}
      <div className="p-6 border-t border-white/10 bg-spotify-base flex flex-col items-center">

        {!scrolledToEnd && (
          <span className="inline-block bg-white/10 text-white text-xs rounded-full px-4 py-2 font-bold tracking-widest animate-pulse">
            Role até o final para aceitar
          </span>
        )}

        {scrolledToEnd && (
          <DialogClose asChild>
            <button
              onClick={onAccept}
              className="mt-4 px-8 py-3 bg-primary text-black font-bold text-xs uppercase rounded-lg hover:scale-105 transition active:scale-95"
            >
              Aceitar
            </button>
          </DialogClose>
        )}

      </div>
    </div>
  );
}