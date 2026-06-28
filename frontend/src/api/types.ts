export type StatusMeta = "nao_iniciada" | "em_andamento" | "concluida" | "cancelada";
export type StatusAcao = "pendente" | "em_andamento" | "concluida" | "atrasada" | "cancelada";

export interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  is_active: boolean;
  created_at: string;
}

export interface Token {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Secretaria {
  id: number;
  nome: string;
  sigla: string;
  descricao?: string;
  responsavel: string;
  created_at: string;
  metas?: Meta[];
}

export interface Meta {
  id: number;
  titulo: string;
  descricao?: string;
  status: StatusMeta;
  prazo: string;
  secretaria_id: number;
  created_at: string;
  acoes?: Acao[];
  secretaria?: Secretaria;
}

export interface Acao {
  id: number;
  titulo: string;
  descricao?: string;
  responsavel: string;
  prazo: string;
  status: StatusAcao;
  meta_id: number;
  created_at: string;
  meta?: Meta;
}

export interface EstatisticasSecretaria {
  secretaria_id: number;
  secretaria_nome: string;
  secretaria_sigla: string;
  total_metas: number;
  metas_concluidas: number;
  metas_em_andamento: number;
  metas_nao_iniciadas: number;
  total_acoes: number;
  acoes_concluidas: number;
  acoes_atrasadas: number;
  percentual_conclusao: number;
}

export interface Dashboard {
  total_secretarias: number;
  total_metas: number;
  total_acoes: number;
  metas_por_status: Record<string, number>;
  acoes_por_status: Record<string, number>;
  por_secretaria: EstatisticasSecretaria[];
}
