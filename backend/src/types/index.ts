// Tipos compartilhados do backend

export interface ContaPagar {
  id?: string;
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
}

export interface Receita {
  id?: string;
  user_id: string;
  descricao: string;
  valor: number;
  data_recebimento: string;
  categoria_id?: string;
  recorrente: boolean;
  frequencia: 'mensal' | 'anual' | 'semanal' | 'unico';
  observacoes?: string;
}

export interface Categoria {
  id?: string;
  user_id: string;
  nome: string;
  cor: string;
  icone: string;
  tipo: 'despesa' | 'receita';
}

export interface Meta {
  id?: string;
  user_id: string;
  nome: string;
  valor_alvo: number;
  valor_atual: number;
  data_limite?: string;
  atingida: boolean;
}

