// src/shared/lib/errors.ts

export const ERRORS = 
{
  NOT_FOUND: 
  {
    code: 404,
    title: '404 Page Not Found',
    message: 'Did you forget to add the page to the router?'
  },
  // Adicione outros erros aqui conforme necessário
};

export type ErrorKey = keyof typeof ERRORS;

export function getError(key: ErrorKey) {
  return ERRORS[key];
}
