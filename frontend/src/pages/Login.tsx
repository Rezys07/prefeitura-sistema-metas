import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Landmark } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await login(username, password);
      navigate("/dashboard");
    } catch {
      setError("Credenciais inválidas. Verifique usuário e senha.");
    } finally { setLoading(false); }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0F1C30", display: "flex", flexDirection: "column" }}>
      
      <div style={{ height: "5px", background: "linear-gradient(90deg, #C8A951, #E8C96A, #C8A951)" }} />

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
        <div style={{ width: "100%", maxWidth: "400px" }}>

          {/* Header institucional */}
          <div style={{ textAlign: "center", marginBottom: "32px" }}>
            <div style={{
              width: "64px", height: "64px", background: "#C8A951",
              margin: "0 auto 16px", display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: "28px"
            }}>
              <Landmark className="text-white"/>
            </div>
            <p style={{ color: "#C8A951", fontSize: "10px", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: "6px" }}>
              Prefeitura Municipal
            </p>
            <h1 style={{ color: "#FFFFFF", fontSize: "20px", fontWeight: 700, lineHeight: 1.3, marginBottom: "4px" }}>
              Sistema de Acompanhamento<br />de Metas Estratégicas
            </h1>
            <p style={{ color: "#5A7BA8", fontSize: "12px" }}>
              Acesso restrito a servidores autorizados
            </p>
          </div>

          {/* Card de login */}
          <div style={{
            background: "#FFFFFF",
            borderTop: "3px solid #C8A951",
            padding: "28px",
          }}>
            <p style={{ color: "#1B2A4A", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "20px", borderBottom: "1px solid #E8ECF0", paddingBottom: "10px" }}>
              Identificação do Usuário
            </p>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: "14px" }}>
                <label style={{ display: "block", color: "#374151", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "5px" }}>
                  Matrícula / Login
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  style={{
                    width: "100%", border: "1px solid #D1D9E0", borderRadius: "2px",
                    padding: "9px 12px", fontSize: "13px", outline: "none",
                    background: "#FAFBFC", color: "#1A202C",
                  }}
                  required
                />
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", color: "#374151", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "5px" }}>
                  Senha
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={{
                    width: "100%", border: "1px solid #D1D9E0", borderRadius: "2px",
                    padding: "9px 12px", fontSize: "13px", outline: "none",
                    background: "#FAFBFC", color: "#1A202C",
                  }}
                  required
                />
              </div>

              {error && (
                <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderLeft: "3px solid #EF4444", padding: "10px 12px", marginBottom: "16px" }}>
                  <p style={{ color: "#B91C1C", fontSize: "12px" }}>{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%", background: loading ? "#9ABCD4" : "#1B2A4A",
                  color: "#FFFFFF", border: "none", padding: "11px",
                  fontSize: "12px", fontWeight: 700, textTransform: "uppercase",
                  letterSpacing: "0.1em", cursor: loading ? "not-allowed" : "pointer",
                  borderRadius: "2px", transition: "background 0.15s",
                }}
              >
                {loading ? "Autenticando..." : "Acessar Sistema"}
              </button>
            </form>
          </div>

          <p style={{ textAlign: "center", color: "#3A5A7A", fontSize: "11px", marginTop: "16px" }}>
            Em caso de problemas de acesso, contate o suporte de TI municipal.
          </p>
        </div>
      </div>

      
      <div style={{ borderTop: "1px solid #1E3050", padding: "12px 24px", display: "flex", justifyContent: "center" }}>
        <p style={{ color: "#3A5A7A", fontSize: "10px", textAlign: "center" }}>
          Sistema de Gestão Municipal — Todos os acessos são registrados e monitorados
        </p>
      </div>
    </div>
  );
}
