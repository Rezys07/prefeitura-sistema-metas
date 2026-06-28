import { useEffect, useState } from "react";
import { secretariasService } from "../api/services";
import type { Secretaria } from "../api/types";
import { Plus, Pencil, Trash2, X, Search } from "lucide-react";
import { formatDate } from "../components/ui/StatusBadge";

const EMPTY = { nome: "", sigla: "", descricao: "", responsavel: "" };

const inputStyle = {
  width: "100%", border: "1px solid #D1D9E0", borderRadius: "2px",
  padding: "8px 10px", fontSize: "13px", outline: "none",
  background: "#FAFBFC", color: "#1A202C", fontFamily: "inherit",
};
const labelStyle = {
  display: "block", color: "#374151", fontSize: "10px", fontWeight: 700,
  textTransform: "uppercase" as const, letterSpacing: "0.07em", marginBottom: "4px",
};

export default function Secretarias() {
  const [items, setItems] = useState<Secretaria[]>([]);
  const [busca, setBusca] = useState("");
  const [modal, setModal] = useState<"criar" | "editar" | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const data = await secretariasService.listar(busca || undefined);
    setItems(data);
  }
  useEffect(() => { load(); }, [busca]);

  function openCriar() { setForm(EMPTY); setError(""); setModal("criar"); }
  function openEditar(s: Secretaria) {
    setEditId(s.id);
    setForm({ nome: s.nome, sigla: s.sigla, descricao: s.descricao ?? "", responsavel: s.responsavel });
    setError(""); setModal("editar");
  }

  async function handleSubmit() {
    setLoading(true); setError("");
    try {
      if (modal === "criar") await secretariasService.criar(form);
      else if (editId) await secretariasService.atualizar(editId, form);
      setModal(null); load();
    } catch (e: any) {
      setError(e.response?.data?.detail ?? "Erro ao salvar.");
    } finally { setLoading(false); }
  }

  async function handleDelete(id: number) {
    if (!confirm("Confirma exclusão desta secretaria e de todos os registros vinculados?")) return;
    await secretariasService.deletar(id); load();
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "20px", display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <p style={{ color: "#64748B", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px" }}>Cadastro</p>
          <h1 style={{ color: "#1B2A4A", fontSize: "22px", fontWeight: 800 }}>Secretarias Municipais</h1>
        </div>
        <button onClick={openCriar} style={{
          background: "#1B2A4A", color: "#FFFFFF", border: "none",
          padding: "9px 16px", fontSize: "11px", fontWeight: 700,
          textTransform: "uppercase", letterSpacing: "0.08em", cursor: "pointer",
          display: "flex", alignItems: "center", gap: "6px", borderRadius: "2px",
        }}>
          <Plus size={14} /> Incluir Secretaria
        </button>
      </div>

      {/* Toolbar */}
      <div style={{ background: "#FFFFFF", border: "1px solid #D1D9E0", padding: "12px 16px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
        <Search size={14} style={{ color: "#94A3B8", flexShrink: 0 }} />
        <input
          type="text"
          placeholder="Filtrar por nome..."
          value={busca}
          onChange={e => setBusca(e.target.value)}
          style={{ ...inputStyle, border: "none", background: "transparent", padding: "0", flex: 1 }}
        />
        <span style={{ color: "#94A3B8", fontSize: "11px" }}>{items.length} registro(s)</span>
      </div>

      {/* Tabela */}
      <div style={{ background: "#FFFFFF", border: "1px solid #D1D9E0" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
          <thead>
            <tr style={{ background: "#1B2A4A" }}>
              {["Sigla", "Denominação", "Titular / Responsável", "Data de Cadastro", "Ações"].map(h => (
                <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: "#9ABCD4", fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: "40px", textAlign: "center", color: "#94A3B8", fontSize: "13px" }}>
                  Nenhuma secretaria cadastrada.
                </td>
              </tr>
            ) : items.map((s, i) => (
              <tr key={s.id} style={{ borderBottom: "1px solid #F1F5F9", background: i % 2 === 0 ? "#FFFFFF" : "#FAFBFC" }}>
                <td style={{ padding: "11px 14px" }}>
                  <span style={{ background: "#EEF2F7", color: "#2C5282", fontSize: "11px", fontWeight: 700, padding: "3px 8px" }}>
                    {s.sigla}
                  </span>
                </td>
                <td style={{ padding: "11px 14px", color: "#1A202C", fontWeight: 600 }}>
                  {s.nome}
                  {s.descricao && <p style={{ color: "#64748B", fontSize: "11px", fontWeight: 400, marginTop: "1px" }}>{s.descricao}</p>}
                </td>
                <td style={{ padding: "11px 14px", color: "#374151" }}>{s.responsavel}</td>
                <td style={{ padding: "11px 14px", color: "#64748B" }}>{formatDate(s.created_at)}</td>
                <td style={{ padding: "11px 14px" }}>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button onClick={() => openEditar(s)} style={{ background: "#EEF2F7", border: "1px solid #D1D9E0", borderRadius: "2px", padding: "5px 8px", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", color: "#374151", fontSize: "11px" }}>
                      <Pencil size={12} /> Editar
                    </button>
                    <button onClick={() => handleDelete(s.id)} style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: "2px", padding: "5px 8px", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", color: "#B91C1C", fontSize: "11px" }}>
                      <Trash2 size={12} /> Excluir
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
          <div style={{ background: "#FFFFFF", width: "100%", maxWidth: "480px", borderTop: "4px solid #C8A951" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #E8ECF0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <p style={{ color: "#1B2A4A", fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                {modal === "criar" ? "Inclusão de Secretaria" : "Alteração de Secretaria"}
              </p>
              <button onClick={() => setModal(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#94A3B8" }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: "20px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "14px" }}>
                <div style={{ gridColumn: "span 2" }}>
                  <label style={labelStyle}>Denominação *</label>
                  <input value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Sigla *</label>
                  <input value={form.sigla} onChange={e => setForm(f => ({ ...f, sigla: e.target.value }))} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Titular / Responsável *</label>
                  <input value={form.responsavel} onChange={e => setForm(f => ({ ...f, responsavel: e.target.value }))} style={inputStyle} />
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label style={labelStyle}>Descrição</label>
                  <textarea value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} rows={2}
                    style={{ ...inputStyle, resize: "none" }} />
                </div>
              </div>
              {error && (
                <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderLeft: "3px solid #EF4444", padding: "9px 12px", marginBottom: "14px" }}>
                  <p style={{ color: "#B91C1C", fontSize: "12px" }}>{error}</p>
                </div>
              )}
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => setModal(null)} style={{ flex: 1, background: "#F8FAFC", border: "1px solid #D1D9E0", borderRadius: "2px", padding: "9px", fontSize: "12px", fontWeight: 600, cursor: "pointer", color: "#374151" }}>
                  Cancelar
                </button>
                <button onClick={handleSubmit} disabled={loading} style={{ flex: 1, background: "#1B2A4A", border: "none", borderRadius: "2px", padding: "9px", fontSize: "12px", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", color: "#FFFFFF", textTransform: "uppercase", letterSpacing: "0.06em" }}>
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
