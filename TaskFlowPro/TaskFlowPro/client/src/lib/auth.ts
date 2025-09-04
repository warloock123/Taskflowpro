import { type User } from "@shared/schema";

export const AUTH_USERS = {
  "clt": { password: "clt123", userType: "clt" as const },
  "advogado": { password: "adv123", userType: "advogado" as const },
  "admin": { password: "admin123", userType: "admin" as const },
};

export function getUserDisplayName(userType: string): string {
  const types = {
    'clt': 'Funcionário CLT',
    'advogado': 'Advogado',
    'admin': 'Administrador'
  };
  return types[userType as keyof typeof types] || 'Usuário';
}

export function canUseTimer(userType?: string): boolean {
  return userType !== 'advogado';
}
