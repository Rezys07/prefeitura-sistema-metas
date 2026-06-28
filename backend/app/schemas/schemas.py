from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from app.models.prefeitura import StatusMeta, StatusAcao


# ─── Auth ───────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: str
    full_name: str
    password: str = Field(..., min_length=6)


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    full_name: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


# ─── Secretaria ─────────────────────────────────────────────────────────────

class SecretariaCreate(BaseModel):
    nome: str = Field(..., min_length=3, max_length=200)
    sigla: str = Field(..., min_length=1, max_length=20)
    descricao: Optional[str] = None
    responsavel: str = Field(..., min_length=3, max_length=200)


class SecretariaUpdate(BaseModel):
    nome: Optional[str] = None
    sigla: Optional[str] = None
    descricao: Optional[str] = None
    responsavel: Optional[str] = None


class SecretariaOut(BaseModel):
    id: int
    nome: str
    sigla: str
    descricao: Optional[str]
    responsavel: str
    created_at: datetime

    class Config:
        from_attributes = True


class SecretariaComMetas(SecretariaOut):
    metas: List["MetaOut"] = []


# ─── Meta ────────────────────────────────────────────────────────────────────

class MetaCreate(BaseModel):
    titulo: str = Field(..., min_length=3, max_length=300)
    descricao: Optional[str] = None
    status: StatusMeta = StatusMeta.nao_iniciada
    prazo: datetime
    secretaria_id: int


class MetaUpdate(BaseModel):
    titulo: Optional[str] = None
    descricao: Optional[str] = None
    status: Optional[StatusMeta] = None
    prazo: Optional[datetime] = None
    secretaria_id: Optional[int] = None


class MetaOut(BaseModel):
    id: int
    titulo: str
    descricao: Optional[str]
    status: StatusMeta
    prazo: datetime
    secretaria_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class MetaComAcoes(MetaOut):
    acoes: List["AcaoOut"] = []
    secretaria: SecretariaOut


# ─── Ação ────────────────────────────────────────────────────────────────────

class AcaoCreate(BaseModel):
    titulo: str = Field(..., min_length=3, max_length=300)
    descricao: Optional[str] = None
    responsavel: str = Field(..., min_length=3, max_length=200)
    prazo: datetime
    status: StatusAcao = StatusAcao.pendente
    meta_id: int


class AcaoUpdate(BaseModel):
    titulo: Optional[str] = None
    descricao: Optional[str] = None
    responsavel: Optional[str] = None
    prazo: Optional[datetime] = None
    status: Optional[StatusAcao] = None
    meta_id: Optional[int] = None


class AcaoOut(BaseModel):
    id: int
    titulo: str
    descricao: Optional[str]
    responsavel: str
    prazo: datetime
    status: StatusAcao
    meta_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class AcaoComMeta(AcaoOut):
    meta: MetaOut


# ─── Dashboard ───────────────────────────────────────────────────────────────

class EstatisticasSecretaria(BaseModel):
    secretaria_id: int
    secretaria_nome: str
    secretaria_sigla: str
    total_metas: int
    metas_concluidas: int
    metas_em_andamento: int
    metas_nao_iniciadas: int
    total_acoes: int
    acoes_concluidas: int
    acoes_atrasadas: int
    percentual_conclusao: float


class DashboardOut(BaseModel):
    total_secretarias: int
    total_metas: int
    total_acoes: int
    metas_por_status: dict
    acoes_por_status: dict
    por_secretaria: List[EstatisticasSecretaria]


# ─── Update forward refs ─────────────────────────────────────────────────────

SecretariaComMetas.model_rebuild()
MetaComAcoes.model_rebuild()
