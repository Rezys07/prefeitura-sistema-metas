import { useEffect, useState } from "react";
import { dashboardService } from "../api/services";
import type { Dashboard } from "../api/types";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie
} from "recharts";
import { Building2, Target, CheckSquare, TrendingUp, AlertTriangle } from "lucide-react";

const STATUS_META_LABEL: Record<string, string> = {
  nao_iniciada: "Não Iniciada", em_andamento: "Em Andamento",
  concluida: "Concluída", cancelada: "Cancelada",
};
const STATUS_META_COLOR: Record<string, string> = {
  nao_iniciada: "#94A3B8", em_andamento: "#2C5282",
  concluida: "#15803D", cancelada: "#DC2626",
};
const STATUS_ACAO_COLOR: Record<string, string> = {
  pendente: "#D97706", em_andamento: "#2C5282",
  concluida: "#15803D", atrasada: "#DC2626", cancelada: "#94A3B8",
};

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
      <div style={{ width: "3px", height: "16px", background: "#C8A951", flexShrink: 0 }} />
      <p style={{ color: "#1B2A4A", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
        {children}
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.get().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "200px" }}>
      <p style={{ color: "#64748B", fontSize: "13px" }}>Carregando dados do painel...</p>
    </div>
  );
  if (!data) return <p style={{ color: "#DC2626" }}>Erro ao carregar dados.</p>;

  const metasPie = Object.entries(data.metas_por_status)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({ name: STATUS_META_LABEL[k] ?? k, value: v, key: k }));

  const acoesPie = Object.entries(data.acoes_por_status)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({ name: k, value: v, key: k }));

  const barData = data.por_secretaria.map(s => ({
    name: s.secretaria_sigla,
    Metas: s.total_metas,
    Concluídas: s.metas_concluidas,
    Atrasadas: s.acoes_atrasadas,
  }));

  const totalAtrasadas = data.por_secretaria.reduce((a, s) => a + s.acoes_atrasadas, 0);

  return (
    <div>
      
      <div style={{ marginBottom: "20px", display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <p style={{ color: "#64748B", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>
            Painel Geral
          </p>
          <h1 style={{ color: "#1B2A4A", fontSize: "22px", fontWeight: 800, lineHeight: 1.2 }}>
            Acompanhamento de Metas Estratégicas
          </h1>
        </div>
        <div style={{ background: "#FFFFFF", border: "1px solid #D1D9E0", padding: "6px 12px", borderRadius: "2px" }}>
          <p style={{ color: "#64748B", fontSize: "11px" }}>
            {new Date().toLocaleDateString("pt-BR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>

      {totalAtrasadas > 0 && (
        <div style={{
          background: "#FEF2F2", border: "1px solid #FECACA", borderLeft: "4px solid #DC2626",
          padding: "12px 16px", marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px"
        }}>
          <AlertTriangle size={16} style={{ color: "#DC2626", flexShrink: 0 }} />
          <p style={{ color: "#991B1B", fontSize: "12px", fontWeight: 600 }}>
            Atenção: há {totalAtrasadas} ação(ões) com prazo vencido que requerem providências imediatas.
          </p>
        </div>
      )}

    
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
        {[
          { label: "Secretarias Ativas", value: data.total_secretarias, icon: Building2, accent: "#1B2A4A" },
          { label: "Total de Metas",     value: data.total_metas,       icon: Target,    accent: "#2C5282" },
          { label: "Total de Ações",     value: data.total_acoes,       icon: CheckSquare, accent: "#1B5E35" },
          { label: "Metas Concluídas",   value: `${data.metas_por_status["concluida"] ?? 0} / ${data.total_metas}`, icon: TrendingUp, accent: "#C8A951" },
        ].map(({ label, value, icon: Icon, accent }) => (
          <div key={label} style={{
            background: "#FFFFFF", border: "1px solid #D1D9E0",
            borderTop: `3px solid ${accent}`, padding: "16px",
          }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "8px" }}>
              <p style={{ color: "#64748B", fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", lineHeight: 1.3 }}>
                {label}
              </p>
              <Icon size={15} style={{ color: accent, flexShrink: 0 }} />
            </div>
            <p style={{ color: "#1A202C", fontSize: "26px", fontWeight: 800, lineHeight: 1 }}>
              {value}
            </p>
          </div>
        ))}
      </div>

      
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "20px" }}>
       
        <div style={{ background: "#FFFFFF", border: "1px solid #D1D9E0", padding: "16px" }}>
          <SectionHeader>Status das Metas</SectionHeader>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={metasPie} dataKey="value" cx="50%" cy="50%" outerRadius={60} innerRadius={28}>
                {metasPie.map(e => <Cell key={e.key} fill={STATUS_META_COLOR[e.key] ?? "#ccc"} />)}
              </Pie>
              <Tooltip formatter={(v, n) => [v, n]} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "4px" }}>
            {metasPie.map(e => (
              <div key={e.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ width: "8px", height: "8px", background: STATUS_META_COLOR[e.key], flexShrink: 0 }} />
                  <span style={{ fontSize: "11px", color: "#374151" }}>{e.name}</span>
                </div>
                <span style={{ fontSize: "11px", fontWeight: 700, color: "#1A202C" }}>{e.value}</span>
              </div>
            ))}
          </div>
        </div>

        
        <div style={{ background: "#FFFFFF", border: "1px solid #D1D9E0", padding: "16px" }}>
          <SectionHeader>Status das Ações</SectionHeader>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={acoesPie} dataKey="value" cx="50%" cy="50%" outerRadius={60} innerRadius={28}>
                {acoesPie.map(e => <Cell key={e.key} fill={STATUS_ACAO_COLOR[e.key] ?? "#ccc"} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "4px" }}>
            {acoesPie.map(e => (
              <div key={e.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ width: "8px", height: "8px", background: STATUS_ACAO_COLOR[e.key], flexShrink: 0 }} />
                  <span style={{ fontSize: "11px", color: "#374151", textTransform: "capitalize" }}>{e.name.replace("_", " ")}</span>
                </div>
                <span style={{ fontSize: "11px", fontWeight: 700, color: "#1A202C" }}>{e.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bar chart */}
        <div style={{ background: "#FFFFFF", border: "1px solid #D1D9E0", padding: "16px" }}>
          <SectionHeader>Metas por Secretaria</SectionHeader>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={barData} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }}>
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={44} />
              <Tooltip />
              <Bar dataKey="Metas" fill="#2C5282" barSize={10} />
              <Bar dataKey="Concluídas" fill="#15803D" barSize={10} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabela progresso */}
      <div style={{ background: "#FFFFFF", border: "1px solid #D1D9E0" }}>
        <div style={{ padding: "14px 18px", borderBottom: "1px solid #E8ECF0", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "3px", height: "16px", background: "#C8A951" }} />
          <p style={{ color: "#1B2A4A", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
            Indicadores por Unidade Gestora
          </p>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
            <thead>
              <tr style={{ background: "#F8FAFC", borderBottom: "1px solid #E8ECF0" }}>
                {["Secretaria", "Metas", "Concluídas", "Em Andamento", "Não Iniciadas", "Ações", "Atrasadas", "Progresso (%)"].map(h => (
                  <th key={h} style={{ padding: "9px 14px", textAlign: "left", color: "#64748B", fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.por_secretaria.map((s, i) => (
                <tr key={s.secretaria_id} style={{ borderBottom: "1px solid #F1F5F9", background: i % 2 === 0 ? "#FFFFFF" : "#FAFBFC" }}>
                  <td style={{ padding: "10px 14px", fontWeight: 600, color: "#1A202C" }}>
                    <span style={{ background: "#EEF2F7", color: "#2C5282", fontSize: "10px", fontWeight: 700, padding: "2px 6px", marginRight: "8px" }}>
                      {s.secretaria_sigla}
                    </span>
                    {s.secretaria_nome}
                  </td>
                  <td style={{ padding: "10px 14px", color: "#374151", fontWeight: 600 }}>{s.total_metas}</td>
                  <td style={{ padding: "10px 14px", color: "#15803D", fontWeight: 600 }}>{s.metas_concluidas}</td>
                  <td style={{ padding: "10px 14px", color: "#2C5282", fontWeight: 600 }}>{s.metas_em_andamento}</td>
                  <td style={{ padding: "10px 14px", color: "#64748B" }}>{s.metas_nao_iniciadas}</td>
                  <td style={{ padding: "10px 14px", color: "#374151" }}>{s.total_acoes}</td>
                  <td style={{ padding: "10px 14px", color: s.acoes_atrasadas > 0 ? "#DC2626" : "#64748B", fontWeight: s.acoes_atrasadas > 0 ? 700 : 400 }}>
                    {s.acoes_atrasadas > 0 ? `⚠ ${s.acoes_atrasadas}` : s.acoes_atrasadas}
                  </td>
                  <td style={{ padding: "10px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ flex: 1, background: "#E8ECF0", height: "6px", minWidth: "80px" }}>
                        <div style={{
                          width: `${s.percentual_conclusao}%`, height: "100%",
                          background: s.percentual_conclusao >= 75 ? "#15803D" : s.percentual_conclusao >= 40 ? "#2C5282" : "#C8A951",
                        }} />
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: 700, color: "#374151", width: "36px", textAlign: "right" }}>
                        {s.percentual_conclusao}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
