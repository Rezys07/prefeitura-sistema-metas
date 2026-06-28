import type { StatusMeta, StatusAcao } from "../../api/types";

export const STATUS_META_LABEL: Record<StatusMeta, string> = {
  nao_iniciada: "Não Iniciada",
  em_andamento: "Em Andamento",
  concluida: "Concluída",
  cancelada: "Cancelada",
};

export const STATUS_ACAO_LABEL: Record<StatusAcao, string> = {
  pendente: "Pendente",
  em_andamento: "Em Andamento",
  concluida: "Concluída",
  atrasada: "Atrasada",
  cancelada: "Cancelada",
};

const META_COLOR: Record<StatusMeta, string> = {
  nao_iniciada: "bg-slate-100 text-slate-600 border-slate-300",
  em_andamento: "bg-blue-50 text-blue-800 border-blue-300",
  concluida:    "bg-emerald-50 text-emerald-800 border-emerald-300",
  cancelada:    "bg-red-50 text-red-700 border-red-300",
};

const ACAO_COLOR: Record<StatusAcao, string> = {
  pendente:     "bg-amber-50 text-amber-800 border-amber-300",
  em_andamento: "bg-blue-50 text-blue-800 border-blue-300",
  concluida:    "bg-emerald-50 text-emerald-800 border-emerald-300",
  atrasada:     "bg-red-50 text-red-700 border-red-300",
  cancelada:    "bg-slate-100 text-slate-600 border-slate-300",
};

export function BadgeMeta({ status }: { status: StatusMeta }) {
  return (
    <span className={`inline-flex items-center text-2xs font-semibold uppercase tracking-wide px-2 py-0.5 border ${META_COLOR[status]}`}
      style={{ borderRadius: "2px" }}>
      {STATUS_META_LABEL[status]}
    </span>
  );
}

export function BadgeAcao({ status }: { status: StatusAcao }) {
  return (
    <span className={`inline-flex items-center text-2xs font-semibold uppercase tracking-wide px-2 py-0.5 border ${ACAO_COLOR[status]}`}
      style={{ borderRadius: "2px" }}>
      {STATUS_ACAO_LABEL[status]}
    </span>
  );
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR");
}
