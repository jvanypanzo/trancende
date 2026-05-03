import React from 'react';

export default function AccountPage() {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-spotify-base font-sans">
      <div className="bg-spotify-elevated-base rounded-2xl shadow-2xl p-10 min-w-[340px] max-w-md w-full flex flex-col items-center gap-6 border border-white/10">
        <h1 className="text-3xl font-black text-white tracking-tight mb-2">Account</h1>
        <p className="text-zinc-400 text-base text-center max-w-xs">
          Aqui você poderá gerenciar detalhes da sua conta, como email, senha e informações de assinatura.
        </p>
        {/* Adicione aqui os campos e ações de gerenciamento de conta */}
        <div className="w-full bg-white/5 rounded-lg p-4 flex items-center justify-center text-zinc-400 text-sm">
          Em breve: opções de gerenciamento de conta estarão disponíveis aqui.
        </div>
      </div>
    </div>
  );
}
