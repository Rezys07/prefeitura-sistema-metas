import api from "./axios";
import type { Token, Secretaria, Meta, Acao, Dashboard, StatusMeta, StatusAcao } from "./types";

// ─── Auth ────────────────────────────────────────────────────────────────────

export const authService = {
  login: async (username: string, password: string): Promise<Token> => {
    const form = new URLSearchParams({ username, password });
    const { data } = await api.post<Token>("/auth/login", form, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });
    return data;
  },
  register: async (payload: {
    username: string;
    email: string;
    full_name: string;
    password: string;
  }) => {
    const { data } = await api.post("/auth/register", payload);
    return data;
  },
};

// ─── Secretarias ─────────────────────────────────────────────────────────────

export const secretariasService = {
  listar: async (busca?: string): Promise<Secretaria[]> => {
    const { data } = await api.get("/secretarias/", { params: { busca } });
    return data;
  },
  criar: async (payload: Omit<Secretaria, "id" | "created_at" | "metas">): Promise<Secretaria> => {
    const { data } = await api.post("/secretarias/", payload);
    return data;
  },
  detalhar: async (id: number): Promise<Secretaria> => {
    const { data } = await api.get(`/secretarias/${id}`);
    return data;
  },
  atualizar: async (id: number, payload: Partial<Secretaria>): Promise<Secretaria> => {
    const { data } = await api.put(`/secretarias/${id}`, payload);
    return data;
  },
  deletar: async (id: number): Promise<void> => {
    await api.delete(`/secretarias/${id}`);
  },
};

// ─── Metas ────────────────────────────────────────────────────────────────────

export const metasService = {
  listar: async (filters?: {
    secretaria_id?: number;
    status?: StatusMeta;
    busca?: string;
  }): Promise<Meta[]> => {
    const { data } = await api.get("/metas/", { params: filters });
    return data;
  },
  criar: async (payload: {
    titulo: string;
    descricao?: string;
    status: StatusMeta;
    prazo: string;
    secretaria_id: number;
  }): Promise<Meta> => {
    const { data } = await api.post("/metas/", payload);
    return data;
  },
  detalhar: async (id: number): Promise<Meta> => {
    const { data } = await api.get(`/metas/${id}`);
    return data;
  },
  atualizar: async (id: number, payload: Partial<Meta>): Promise<Meta> => {
    const { data } = await api.put(`/metas/${id}`, payload);
    return data;
  },
  deletar: async (id: number): Promise<void> => {
    await api.delete(`/metas/${id}`);
  },
};

// ─── Ações ────────────────────────────────────────────────────────────────────

export const acoesService = {
  listar: async (filters?: {
    meta_id?: number;
    status?: StatusAcao;
    secretaria_id?: number;
  }): Promise<Acao[]> => {
    const { data } = await api.get("/acoes/", { params: filters });
    return data;
  },
  criar: async (payload: {
    titulo: string;
    descricao?: string;
    responsavel: string;
    prazo: string;
    status: StatusAcao;
    meta_id: number;
  }): Promise<Acao> => {
    const { data } = await api.post("/acoes/", payload);
    return data;
  },
  detalhar: async (id: number): Promise<Acao> => {
    const { data } = await api.get(`/acoes/${id}`);
    return data;
  },
  atualizar: async (id: number, payload: Partial<Acao>): Promise<Acao> => {
    const { data } = await api.put(`/acoes/${id}`, payload);
    return data;
  },
  deletar: async (id: number): Promise<void> => {
    await api.delete(`/acoes/${id}`);
  },
};

// ─── Dashboard ───────────────────────────────────────────────────────────────

export const dashboardService = {
  get: async (): Promise<Dashboard> => {
    const { data } = await api.get("/dashboard/");
    return data;
  },
};
