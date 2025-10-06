// Tipos compartilhados da aplicação

export interface ContaPagar {
  id: string;
  user_id: string;
  descricao: string;
  valor: number;
  data_vencimento: string;
  situacao: 'PAGO' | 'PENDENTE' | 'ATRASADO';
  categoria_id?: string;
  data_pagamento?: string;
  observacoes?: string;
  recorrente: boolean;
  frequencia: 'mensal' | 'anual' | 'semanal' | 'unico';
  created_at: string;
  updated_at: string;
  categorias?: Categoria;
}

export interface Receita {
  id: string;
  user_id: string;
  descricao: string;
  valor: number;
  data_recebimento: string;
  categoria_id?: string;
  recorrente: boolean;
  frequencia: 'mensal' | 'anual' | 'semanal' | 'unico';
  observacoes?: string;
  created_at: string;
  updated_at: string;
  categorias?: Categoria;
}

export interface Categoria {
  id: string;
  user_id: string;
  nome: string;
  cor: string;
  icone: string;
  tipo: 'despesa' | 'receita';
  created_at: string;
}

export interface Meta {
  id: string;
  user_id: string;
  nome: string;
  valor_alvo: number;
  valor_atual: number;
  data_limite?: string;
  atingida: boolean;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  nome_completo?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface ResumoFinanceiro {
  totalReceitas: number;
  totalDespesas: number;
  totalPago: number;
  totalPendente: number;
  saldo: number;
  saldoDisponivel: number;
  mes: number;
  ano: number;
}

export interface DespesaPorCategoria {
  nome: string;
  total: number;
  cor: string;
}

export interface EvolucaoMensal {
  mes: string;
  receitas: number;
  despesas: number;
  saldo: number;
}

