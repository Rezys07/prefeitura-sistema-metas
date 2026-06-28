import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard, Building2, Target, CheckSquare,
  LogOut, Menu, ChevronRight, Landmark
} from "lucide-react";
import { useState } from "react";

const NAV = [
  { to: "/dashboard",   icon: LayoutDashboard, label: "Painel Geral",    sub: "Visão consolidada" },
  { to: "/secretarias", icon: Building2,        label: "Secretarias",    sub: "Unidades gestoras" },
  { to: "/metas",       icon: Target,           label: "Metas",          sub: "Objetivos estratégicos" },
  { to: "/acoes",       icon: CheckSquare,      label: "Ações",          sub: "Execução e responsáveis" },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function handleLogout() { logout(); navigate("/login"); }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#F0F2F5" }}>
      {open && (
        <div className="fixed inset-0 bg-black/50 z-20 md:hidden" onClick={() => setOpen(false)} />
      )}

    
      <aside
        className={`fixed md:static z-30 h-full flex flex-col transition-transform duration-200
          ${open ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
        style={{ width: "260px", background: "#1B2A4A", borderRight: "1px solid #142039" }}
      >
        
        <div style={{ borderBottom: "1px solid #243855", padding: "0" }}>
          
          <div style={{ height: "4px", background: "linear-gradient(90deg, #C8A951, #E8C96A, #C8A951)" }} />
          <div style={{ padding: "16px 20px 14px" }}>
            <div className="flex items-center gap-3">
              <div style={{
                width: "36px", height: "36px", background: "#C8A951",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "18px", flexShrink: 0
              }}>
                <Landmark className="text-white"/>
              </div>
              <div>
                <p style={{ color: "#C8A951", fontSize: "9px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "2px" }}>
                  Sistema Municipal
                </p>
                <p style={{ color: "#FFFFFF", fontSize: "12px", fontWeight: 700, lineHeight: 1.2 }}>
                  Acompanhamento de Metas
                </p>
              </div>
            </div>
          </div>
        </div>
        <div style={{ padding: "16px 20px 6px" }}>
          <p style={{ color: "#5A7BA8", fontSize: "9px", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>
            Módulos do Sistema
          </p>
        </div>
        <nav style={{ flex: 1, padding: "4px 12px", overflowY: "auto" }}>
          {NAV.map(({ to, icon: Icon, label, sub }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 w-full text-left transition-colors group mb-0.5
                ${isActive ? "nav-active" : "nav-inactive"}`
              }
              style={({ isActive }) => ({
                padding: "9px 10px",
                borderRadius: "2px",
                background: isActive ? "#243855" : "transparent",
                borderLeft: isActive ? "3px solid #C8A951" : "3px solid transparent",
                textDecoration: "none",
              })}
            >
              <Icon size={16} style={{ color: "#7FA3C8", flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ color: "#E2ECF5", fontSize: "12px", fontWeight: 600, lineHeight: 1.2 }}>{label}</p>
                <p style={{ color: "#5A7BA8", fontSize: "10px", lineHeight: 1.2, marginTop: "1px" }}>{sub}</p>
              </div>
              <ChevronRight size={12} style={{ color: "#3A5A7A", flexShrink: 0 }} />
            </NavLink>
          ))}
        </nav>
        <div style={{ borderTop: "1px solid #243855", padding: "14px 20px" }}>
          <p style={{ color: "#9ABCD4", fontSize: "10px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "2px" }}>
            Usuário conectado
          </p>
          <p style={{ color: "#E2ECF5", fontSize: "12px", fontWeight: 600, marginBottom: "1px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {user?.full_name}
          </p>
          <p style={{ color: "#5A7BA8", fontSize: "10px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: "10px" }}>
            {user?.email}
          </p>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 transition-colors"
            style={{ color: "#5A7BA8", fontSize: "11px", background: "none", border: "none", cursor: "pointer", padding: 0 }}
            onMouseEnter={e => (e.currentTarget.style.color = "#EF4444")}
            onMouseLeave={e => (e.currentTarget.style.color = "#5A7BA8")}
          >
            <LogOut size={13} />
            Encerrar sessão
          </button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header style={{
          background: "#FFFFFF",
          borderBottom: "1px solid #D1D9E0",
          padding: "0 24px",
          height: "48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}>
          <div className="flex items-center gap-3">
            <button className="md:hidden" onClick={() => setOpen(true)}>
              <Menu size={20} style={{ color: "#64748B" }} />
            </button>
            <div style={{ height: "24px", width: "3px", background: "#C8A951", marginRight: "4px" }} className="hidden md:block" />
            <span style={{ color: "#64748B", fontSize: "12px" }}>
              Prefeitura Municipal — Sistema de Planejamento Estratégico
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{
              width: "28px", height: "28px", background: "#1B2A4A",
              borderRadius: "2px", display: "flex", alignItems: "center", justifyContent: "center",
              color: "#C8A951", fontWeight: 700, fontSize: "12px"
            }}>
              {user?.full_name?.charAt(0).toUpperCase()}
            </div>
            <span style={{ color: "#374151", fontSize: "12px", fontWeight: 600 }}>
              {user?.full_name?.split(" ")[0]}
            </span>
          </div>
        </header>
        <main style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
          {children}
        </main>
      </div>
    </div>
  );
}
