import { useEffect, useState } from "react";
import { acoesService, metasService, secretariasService } from "../api/services";
import type { Acao, Meta, Secretaria, StatusAcao } from "../api/types";
import { Plus, Pencil, Trash2, X, Filter, AlertTriangle } from "lucide-react";
import { BadgeAcao, formatDate, STATUS_ACAO_LABEL } from "../components/ui/StatusBadge";

const EMPTY_FORM = { titulo: "", descricao: "", responsavel: "", prazo: "", status: "pendente" as StatusAcao, meta_id: 0 };
const inputStyle = { width: "100%", border: "1px solid #D1D9E0", borderRadius: "2px", padding: "8px 10px", fontSize: "13px", outline: "none", background: "#FAFBFC", color: "#1A202C", fontFamily: "inherit" };
const labelStyle = { display: "block", color: "#374151", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: "0.07em", marginBottom: "4px" };

export default function Acoes() {
  const [acoes, setAcoes] = useState<Acao[]>([]);
  const [metas, setMetas] = useState<Meta[]>([]);
  const [secretarias, setSecretarias] = useState<Secretaria[]>([]);
  const [filtros, setFiltros] = useState<{ meta_id?: number; status?: StatusAcao; secretaria_id?: number }>({});
  const [modal, setModal] = useState<"criar" | "editar" | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const [a, m, s] = await Promise.all([acoesService.listar(filtros), metasService.listar(), secretariasService.listar()]);
    setAcoes(a); setMetas(m); setSecretarias(s);
  }
  useEffect(() => { load(); }, [JSON.stringify(filtros)]);

  function openCriar() { setForm({ ...EMPTY_FORM, meta_id: metas[0]?.id ?? 0 }); setError(""); setModal("criar"); }
  function openEditar(a: Acao) {
    setEditId(a.id);
    setForm({ titulo: a.titulo, descricao: a.descricao ?? "", responsavel: a.responsavel, prazo: a.prazo.slice(0, 10), status: a.status, meta_id: a.meta_id });
    setError(""); setModal("editar");
  }

  async function handleSubmit() {
    if (!form.titulo || !form.responsavel || !form.prazo || !form.meta_id) { setError("Preencha todos os campos obrigatórios."); return; }
    setLoading(true); setError("");
    try {
      const payload = { ...form, prazo: new Date(form.prazo).toISOString() };
      if (modal === "criar") await acoesService.criar(payload);
      else if (editId) await acoesService.atualizar(editId, payload);
      setModal(null); load();
    } catch (e: any) { setError(e.response?.data?.detail ?? "Erro ao salvar."); }
    finally { setLoading(false); }
  }

  async function handleDelete(id: number) {
    if (!confirm("Confirma a exclusão desta ação?")) return;
    await acoesService.deletar(id); load();
  }

  const atrasadas = acoes.filter(a => a.status === "atrasada").length;

  return (
    <div>
      <div style={{ marginBottom: "20px", display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <p style={{ color: "#64748B", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>Execução</p>
          <h1 style={{ color: "#1B2A4A", fontSize: "22px", fontWeight: 800 }}>Ações e Responsáveis</h1>
        </div>
        <button onClick={openCriar} style={{ background: "#1B2A4A", color: "#FFFFFF", border: "none", padding: "9px 16px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", borderRadius: "2px" }}>
          <Plus size={14} /> Incluir Ação
        </button>
      </div>

      {atrasadas > 0 && (
        <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderLeft: "4px solid #DC2626", padding: "11px 16px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
          <AlertTriangle size={15} style={{ color: "#DC2626", flexShrink: 0 }} />
          <p style={{ color: "#991B1B", fontSize: "12px", fontWeight: 600 }}>
            {atrasadas} ação(ões) com prazo vencido nesta listagem.
          </p>
        </div>
      )}

      {/* Filtros */}
      <div style={{ background: "#FFFFFF", border: "1px solid #D1D9E0", padding: "12px 16px", marginBottom: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <Filter size={13} style={{ color: "#94A3B8" }} />
          <select value={filtros.secretaria_id ?? ""} onChange={e => setFiltros(f => ({ ...f, secretaria_id: e.target.value ? Number(e.target.value) : undefined }))}
            style={{ border: "1px solid #E8ECF0", background: "#F8FAFC", fontSize: "12px", padding: "4px 8px", borderRadius: "2px", outline: "none", color: "#374151" }}>
            <option value="">Todas as secretarias</option>
            {secretarias.map(s => <option key={s.id} value={s.id}>{s.sigla} – {s.nome}</option>)}
          </select>
          <select value={filtros.meta_id ?? ""} onChange={e => setFiltros(f => ({ ...f, meta_id: e.target.value ? Number(e.target.value) : undefined }))}
            style={{ border: "1px solid #E8ECF0", background: "#F8FAFC", fontSize: "12px", padding: "4px 8px", borderRadius: "2px", outline: "none", color: "#374151" }}>
            <option value="">Todas as metas</option>
            {metas.map(m => <option key={m.id} value={m.id}>{m.titulo}</option>)}
          </select>
          <select value={filtros.status ?? ""} onChange={e => setFiltros(f => ({ ...f, status: (e.target.value as StatusAcao) || undefined }))}
            style={{ border: "1px solid #E8ECF0", background: "#F8FAFC", fontSize: "12px", padding: "4px 8px", borderRadius: "2px", outline: "none", color: "#374151" }}>
            <option value="">Todos os status</option>
            {(Object.keys(STATUS_ACAO_LABEL) as StatusAcao[]).map(k => <option key={k} value={k}>{STATUS_ACAO_LABEL[k]}</option>)}
          </select>
          {Object.values(filtros).some(Boolean) && (
            <button onClick={() => setFiltros({})} style={{ background: "none", border: "none", color: "#DC2626", fontSize: "11px", cursor: "pointer", display: "flex", alignItems: "center", gap: "3px" }}>
              <X size={12} /> Limpar
            </button>
          )}
          <span style={{ color: "#94A3B8", fontSize: "11px", marginLeft: "auto" }}>{acoes.length} registro(s)</span>
        </div>
      </div>

      {/* Tabela */}
      <div style={{ background: "#FFFFFF", border: "1px solid #D1D9E0" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
          <thead>
            <tr style={{ background: "#1B2A4A" }}>
              {["#", "Título da Ação", "Responsável", "Meta Vinculada", "Prazo", "Situação", "Ações"].map(h => (
                <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: "#9ABCD4", fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {acoes.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: "40px", textAlign: "center", color: "#94A3B8" }}>Nenhuma ação encontrada para os filtros selecionados.</td></tr>
            ) : acoes.map((a, i) => (
              <tr key={a.id} style={{
                borderBottom: "1px solid #F1F5F9",
                background: a.status === "atrasada" ? "#FFF5F5" : i % 2 === 0 ? "#FFFFFF" : "#FAFBFC"
              }}>
                <td style={{ padding: "11px 14px", color: "#94A3B8", fontWeight: 600 }}>{String(a.id).padStart(3, "0")}</td>
                <td style={{ padding: "11px 14px", maxWidth: "260px" }}>
                  <p style={{ color: "#1A202C", fontWeight: 600, lineHeight: 1.3 }}>{a.titulo}</p>
                  {a.descricao && <p style={{ color: "#64748B", fontSize: "11px", marginTop: "1px" }}>{a.descricao}</p>}
                </td>
                <td style={{ padding: "11px 14px", color: "#374151" }}>{a.responsavel}</td>
                <td style={{ padding: "11px 14px" }}>
                  {a.meta ? (
                    <div>
                      <p style={{ color: "#374151", lineHeight: 1.3, fontSize: "11px" }}>{a.meta.titulo}</p>
                      {a.meta.secretaria && <span style={{ background: "#EEF2F7", color: "#2C5282", fontSize: "10px", fontWeight: 700, padding: "1px 5px" }}>{a.meta.secretaria.sigla}</span>}
                    </div>
                  ) : "—"}
                </td>
                <td style={{ padding: "11px 14px", color: a.status === "atrasada" ? "#DC2626" : "#374151", fontWeight: a.status === "atrasada" ? 700 : 400, whiteSpace: "nowrap" }}>
                  {a.status === "atrasada" && "⚠ "}{formatDate(a.prazo)}
                </td>
                <td style={{ padding: "11px 14px" }}><BadgeAcao status={a.status} /></td>
                <td style={{ padding: "11px 14px" }}>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button onClick={() => openEditar(a)} style={{ background: "#EEF2F7", border: "1px solid #D1D9E0", borderRadius: "2px", padding: "5px 8px", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", color: "#374151", fontSize: "11px" }}>
                      <Pencil size={12} />
                    </button>
                    <button onClick={() => handleDelete(a.id)} style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: "2px", padding: "5px 8px", cursor: "pointer", color: "#B91C1C" }}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <div style={{ background: "#FFFFFF", width: "100%", maxWidth: "520px", borderTop: "4px solid #C8A951", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #E8ECF0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <p style={{ color: "#1B2A4A", fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                {modal === "criar" ? "Inclusão de Ação" : "Alteração de Ação"}
              </p>
              <button onClick={() => setModal(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#94A3B8" }}><X size={18} /></button>
            </div>
            <div style={{ padding: "20px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                <div style={{ gridColumn: "span 2" }}>
                  <label style={labelStyle}>Título da Ação *</label>
                  <input value={form.titulo} onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))} style={inputStyle} />
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label style={labelStyle}>Descrição</label>
                  <textarea value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} rows={2} style={{ ...inputStyle, resize: "none" }} />
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label style={labelStyle}>Responsável *</label>
                  <input value={form.responsavel} onChange={e => setForm(f => ({ ...f, responsavel: e.target.value }))} style={inputStyle} />
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label style={labelStyle}>Meta Vinculada *</label>
                  <select value={form.meta_id} onChange={e => setForm(f => ({ ...f, meta_id: Number(e.target.value) }))} style={{ ...inputStyle, cursor: "pointer" }}>
                    <option value={0}>Selecionar meta...</option>
                    {metas.map(m => <option key={m.id} value={m.id}>{m.titulo}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Situação</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as StatusAcao }))} style={{ ...inputStyle, cursor: "pointer" }}>
                    {(Object.keys(STATUS_ACAO_LABEL) as StatusAcao[]).map(k => <option key={k} value={k}>{STATUS_ACAO_LABEL[k]}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Prazo *</label>
                  <input type="date" value={form.prazo} onChange={e => setForm(f => ({ ...f, prazo: e.target.value }))} style={inputStyle} />
                </div>
              </div>
              {error && <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderLeft: "3px solid #EF4444", padding: "9px 12px", marginTop: "14px" }}><p style={{ color: "#B91C1C", fontSize: "12px" }}>{error}</p></div>}
              <div style={{ display: "flex", gap: "10px", marginTop: "18px" }}>
                <button onClick={() => setModal(null)} style={{ flex: 1, background: "#F8FAFC", border: "1px solid #D1D9E0", borderRadius: "2px", padding: "9px", fontSize: "12px", fontWeight: 600, cursor: "pointer", color: "#374151" }}>Cancelar</button>
                <button onClick={handleSubmit} disabled={loading} style={{ flex: 1, background: "#1B2A4A", border: "none", borderRadius: "2px", padding: "9px", fontSize: "12px", fontWeight: 700, cursor: "pointer", color: "#FFFFFF", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {loading ? "Salvando..." : "Confirmar"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
