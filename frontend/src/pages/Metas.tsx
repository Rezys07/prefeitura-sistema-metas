import { useEffect, useState } from "react";
import { metasService, secretariasService } from "../api/services";
import type { Meta, Secretaria, StatusMeta } from "../api/types";
import { Plus, Pencil, Trash2, X, Search, Filter } from "lucide-react";
import { BadgeMeta, formatDate, STATUS_META_LABEL } from "../components/ui/StatusBadge";

const EMPTY_FORM = { titulo: "", descricao: "", status: "nao_iniciada" as StatusMeta, prazo: "", secretaria_id: 0 };
const inputStyle = { width: "100%", border: "1px solid #D1D9E0", borderRadius: "2px", padding: "8px 10px", fontSize: "13px", outline: "none", background: "#FAFBFC", color: "#1A202C", fontFamily: "inherit" };
const labelStyle = { display: "block", color: "#374151", fontSize: "10px", fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: "0.07em", marginBottom: "4px" };
const selectStyle = { ...inputStyle, cursor: "pointer" };

export default function Metas() {
  const [metas, setMetas] = useState<Meta[]>([]);
  const [secretarias, setSecretarias] = useState<Secretaria[]>([]);
  const [filtros, setFiltros] = useState<{ secretaria_id?: number; status?: StatusMeta; busca?: string }>({});
  const [modal, setModal] = useState<"criar" | "editar" | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const [m, s] = await Promise.all([metasService.listar(filtros), secretariasService.listar()]);
    setMetas(m); setSecretarias(s);
  }
  useEffect(() => { load(); }, [JSON.stringify(filtros)]);

  function openCriar() { setForm({ ...EMPTY_FORM, secretaria_id: secretarias[0]?.id ?? 0 }); setError(""); setModal("criar"); }
  function openEditar(m: Meta) {
    setEditId(m.id);
    setForm({ titulo: m.titulo, descricao: m.descricao ?? "", status: m.status, prazo: m.prazo.slice(0, 10), secretaria_id: m.secretaria_id });
    setError(""); setModal("editar");
  }

  async function handleSubmit() {
    if (!form.titulo || !form.prazo || !form.secretaria_id) { setError("Preencha todos os campos obrigatórios."); return; }
    setLoading(true); setError("");
    try {
      const payload = { ...form, prazo: new Date(form.prazo).toISOString() };
      if (modal === "criar") await metasService.criar(payload);
      else if (editId) await metasService.atualizar(editId, payload);
      setModal(null); load();
    } catch (e: any) { setError(e.response?.data?.detail ?? "Erro ao salvar."); }
    finally { setLoading(false); }
  }

  async function handleDelete(id: number) {
    if (!confirm("Confirma a exclusão desta meta e de todas as ações vinculadas?")) return;
    await metasService.deletar(id); load();
  }

  const activeFilters = Object.values(filtros).filter(Boolean).length;

  return (
    <div>
      <div style={{ marginBottom: "20px", display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <p style={{ color: "#64748B", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>Cadastro</p>
          <h1 style={{ color: "#1B2A4A", fontSize: "22px", fontWeight: 800 }}>Metas Estratégicas</h1>
        </div>
        <button onClick={openCriar} style={{ background: "#1B2A4A", color: "#FFFFFF", border: "none", padding: "9px 16px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", borderRadius: "2px" }}>
          <Plus size={14} /> Incluir Meta
        </button>
      </div>

      {/* Filtros */}
      <div style={{ background: "#FFFFFF", border: "1px solid #D1D9E0", padding: "12px 16px", marginBottom: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1, minWidth: "200px" }}>
            <Search size={13} style={{ color: "#94A3B8" }} />
            <input type="text" placeholder="Buscar por título..." value={filtros.busca ?? ""}
              onChange={e => setFiltros(f => ({ ...f, busca: e.target.value || undefined }))}
              style={{ border: "none", background: "transparent", fontSize: "12px", outline: "none", flex: 1, color: "#1A202C" }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Filter size={13} style={{ color: "#94A3B8" }} />
            <select value={filtros.secretaria_id ?? ""} onChange={e => setFiltros(f => ({ ...f, secretaria_id: e.target.value ? Number(e.target.value) : undefined }))}
              style={{ border: "1px solid #E8ECF0", background: "#F8FAFC", fontSize: "12px", padding: "4px 8px", borderRadius: "2px", outline: "none", color: "#374151" }}>
              <option value="">Todas as secretarias</option>
              {secretarias.map(s => <option key={s.id} value={s.id}>{s.sigla} – {s.nome}</option>)}
            </select>
            <select value={filtros.status ?? ""} onChange={e => setFiltros(f => ({ ...f, status: (e.target.value as StatusMeta) || undefined }))}
              style={{ border: "1px solid #E8ECF0", background: "#F8FAFC", fontSize: "12px", padding: "4px 8px", borderRadius: "2px", outline: "none", color: "#374151" }}>
              <option value="">Todos os status</option>
              {(Object.keys(STATUS_META_LABEL) as StatusMeta[]).map(k => <option key={k} value={k}>{STATUS_META_LABEL[k]}</option>)}
            </select>
            {activeFilters > 0 && (
              <button onClick={() => setFiltros({})} style={{ background: "none", border: "none", color: "#DC2626", fontSize: "11px", cursor: "pointer", display: "flex", alignItems: "center", gap: "3px" }}>
                <X size={12} /> Limpar
              </button>
            )}
          </div>
          <span style={{ color: "#94A3B8", fontSize: "11px", marginLeft: "auto" }}>{metas.length} registro(s)</span>
        </div>
      </div>

      {/* Tabela */}
      <div style={{ background: "#FFFFFF", border: "1px solid #D1D9E0" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
          <thead>
            <tr style={{ background: "#1B2A4A" }}>
              {["#", "Título da Meta", "Secretaria", "Prazo", "Status", "Ações Vinc.", "Ações"].map(h => (
                <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: "#9ABCD4", fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {metas.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: "40px", textAlign: "center", color: "#94A3B8" }}>Nenhuma meta encontrada para os filtros selecionados.</td></tr>
            ) : metas.map((m, i) => (
              <tr key={m.id} style={{ borderBottom: "1px solid #F1F5F9", background: i % 2 === 0 ? "#FFFFFF" : "#FAFBFC" }}>
                <td style={{ padding: "11px 14px", color: "#94A3B8", fontWeight: 600 }}>{String(m.id).padStart(3, "0")}</td>
                <td style={{ padding: "11px 14px", maxWidth: "320px" }}>
                  <p style={{ color: "#1A202C", fontWeight: 600, lineHeight: 1.3 }}>{m.titulo}</p>
                  {m.descricao && <p style={{ color: "#64748B", fontSize: "11px", marginTop: "2px" }}>{m.descricao}</p>}
                </td>
                <td style={{ padding: "11px 14px" }}>
                  {m.secretaria ? (
                    <span style={{ background: "#EEF2F7", color: "#2C5282", fontSize: "10px", fontWeight: 700, padding: "2px 6px" }}>
                      {m.secretaria.sigla}
                    </span>
                  ) : "—"}
                </td>
                <td style={{ padding: "11px 14px", color: "#374151", whiteSpace: "nowrap" }}>{formatDate(m.prazo)}</td>
                <td style={{ padding: "11px 14px" }}><BadgeMeta status={m.status} /></td>
                <td style={{ padding: "11px 14px", color: "#374151", textAlign: "center" }}>{m.acoes?.length ?? 0}</td>
                <td style={{ padding: "11px 14px" }}>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button onClick={() => openEditar(m)} style={{ background: "#EEF2F7", border: "1px solid #D1D9E0", borderRadius: "2px", padding: "5px 8px", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", color: "#374151", fontSize: "11px" }}>
                      <Pencil size={12} />
                    </button>
                    <button onClick={() => handleDelete(m.id)} style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: "2px", padding: "5px 8px", cursor: "pointer", color: "#B91C1C" }}>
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
                {modal === "criar" ? "Inclusão de Meta Estratégica" : "Alteração de Meta Estratégica"}
              </p>
              <button onClick={() => setModal(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#94A3B8" }}><X size={18} /></button>
            </div>
            <div style={{ padding: "20px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                <div style={{ gridColumn: "span 2" }}>
                  <label style={labelStyle}>Título da Meta *</label>
                  <input value={form.titulo} onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))} style={inputStyle} />
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label style={labelStyle}>Descrição</label>
                  <textarea value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} rows={2} style={{ ...inputStyle, resize: "none" }} />
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label style={labelStyle}>Unidade Gestora (Secretaria) *</label>
                  <select value={form.secretaria_id} onChange={e => setForm(f => ({ ...f, secretaria_id: Number(e.target.value) }))} style={selectStyle}>
                    <option value={0}>Selecionar secretaria...</option>
                    {secretarias.map(s => <option key={s.id} value={s.id}>{s.sigla} – {s.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Situação</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as StatusMeta }))} style={selectStyle}>
                    {(Object.keys(STATUS_META_LABEL) as StatusMeta[]).map(k => <option key={k} value={k}>{STATUS_META_LABEL[k]}</option>)}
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
