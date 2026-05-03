// src/shared/lib/user-validation.ts

export function validateEmail(email: string): boolean {
  // Regex simples para validação de e-mail
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePassword(password: string): boolean {
  // Exemplo: mínimo 6 caracteres
  return password.length >= 6;
}

export function validateUsername(username: string): boolean {
  // Exemplo: mínimo 3 caracteres, sem espaços
  return /^[a-zA-Z0-9_]{3,}$/.test(username);
}

export function validateSignup({ email, password, username }: { email: string; password: string; username: string }) {
  return {
    email: validateEmail(email),
    password: validatePassword(password),
    username: validateUsername(username),
  };
}
