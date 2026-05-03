
import React, { useState, useEffect } from 'react';
import TermsModalContent from '../../features/auth/ui/TermsModalContent';

const TermosDeUso: React.FC = () => {
  // Estado para saber se aceitou
  const [accepted, setAccepted] = useState(false);

  // Após aceitar, redireciona
  useEffect(() => {
    if (accepted) {
      localStorage.setItem('termosAceitos', 'true');
      localStorage.setItem('termosToast', 'true');
      window.location.href = '/signup';
    }
  }, [accepted]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-100 to-zinc-300">
      <div className="w-full max-w-3xl">
        <TermsModalContent onAccept={() => setAccepted(true)} />
      </div>
    </div>
  );
};

export default TermosDeUso;