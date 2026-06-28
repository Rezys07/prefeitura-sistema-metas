from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class StatusMeta(str, enum.Enum):
    nao_iniciada = "nao_iniciada"
    em_andamento = "em_andamento"
    concluida = "concluida"
    cancelada = "cancelada"


class StatusAcao(str, enum.Enum):
    pendente = "pendente"
    em_andamento = "em_andamento"
    concluida = "concluida"
    atrasada = "atrasada"
    cancelada = "cancelada"


class Secretaria(Base):
    """Secretaria municipal."""
    __tablename__ = "secretarias"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(200), nullable=False, unique=True)
    sigla = Column(String(20), nullable=False)
    descricao = Column(Text, nullable=True)
    responsavel = Column(String(200), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    metas = relationship("Meta", back_populates="secretaria", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Secretaria(id={self.id}, nome='{self.nome}')>"


class Meta(Base):
    """Meta estratégica vinculada a uma secretaria."""
    __tablename__ = "metas"

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(300), nullable=False)
    descricao = Column(Text, nullable=True)
    status = Column(Enum(StatusMeta), default=StatusMeta.nao_iniciada, nullable=False)
    prazo = Column(DateTime(timezone=True), nullable=False)
    secretaria_id = Column(Integer, ForeignKey("secretarias.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    secretaria = relationship("Secretaria", back_populates="metas")
    acoes = relationship("Acao", back_populates="meta", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Meta(id={self.id}, titulo='{self.titulo}')>"


class Acao(Base):
    """Ação vinculada a uma meta."""
    __tablename__ = "acoes"

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(300), nullable=False)
    descricao = Column(Text, nullable=True)
    responsavel = Column(String(200), nullable=False)
    prazo = Column(DateTime(timezone=True), nullable=False)
    status = Column(Enum(StatusAcao), default=StatusAcao.pendente, nullable=False)
    meta_id = Column(Integer, ForeignKey("metas.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    meta = relationship("Meta", back_populates="acoes")

    def __repr__(self):
        return f"<Acao(id={self.id}, titulo='{self.titulo}')>"
