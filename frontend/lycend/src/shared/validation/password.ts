export interface PasswordCheck 
{
  label: string;
  test: (password: string) => boolean;
}

export const passwordChecks: PasswordCheck[] = [
  {
    label: 'Pelo menos 8 caracteres',
    test: password => password.length >= 8,
  },
  {
    label: 'Contém uma letra',
    test: password => /[a-zA-Z]/.test(password),
  },
  {
    label: 'Contém um número ou símbolo',
    test: password => /[0-9!@#$%^&*]/.test(password),
  },
];

export function getPasswordChecks(password: string) {
  return passwordChecks.map(c => ({ label: c.label, ok: c.test(password) }));
}
