from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, Base

# Importa todos os models para o SQLAlchemy registrá-los antes do create_all
from app.models import user, prefeitura  # noqa: F401
from app.routers import auth, secretarias, metas, acoes, dashboard

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Prefeitura – Acompanhamento de Metas",
    description="API para gerenciamento de metas estratégicas municipais",
    version="1.0.0",
    
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(secretarias.router)
app.include_router(metas.router)
app.include_router(acoes.router)
app.include_router(dashboard.router)


@app.get("/", tags=["Root"])
def root():
    return {"message": "API Prefeitura – Acompanhamento de Metas", "docs": "/docs"}
