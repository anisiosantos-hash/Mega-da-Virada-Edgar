export interface Jogo {
  numeros: number[];
  dataRegistro: string;
}

export interface Participant {
  id: string;
  nome: string;
  cpf: string;
  telefone: string;
  jogos: Jogo[];
  valor: number;
  status: 'pendente' | 'pago' | 'verificado';
  dataRegistro: string;
  dataAtualizacao: string;
}

export interface DashboardStats {
  totalParticipantes: number;
  totalParticipantesPagos: number;
  totalParticipantesPendentes: number;
  arrecadadoTotal: number;
  arrecadadoPendente: number;
  jogosTotal: number;
}

export const PRICE_PER_GAME = 10.00;
export const MAX_GAMES = 5;
export const NUMBERS_PER_GAME = 6;
export const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'megavirada2025';
export const PIX_KEY = process.env.NEXT_PUBLIC_PIX_KEY || 'seuemail@example.com';
