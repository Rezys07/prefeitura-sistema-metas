from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.prefeitura import Secretaria, Meta, Acao, StatusMeta, StatusAcao
from app.schemas.schemas import DashboardOut, EstatisticasSecretaria

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/", response_model=DashboardOut)
def dashboard(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """Painel geral com estatísticas consolidadas."""

    total_secretarias = db.query(func.count(Secretaria.id)).scalar()
    total_metas = db.query(func.count(Meta.id)).scalar()
    total_acoes = db.query(func.count(Acao.id)).scalar()

    # Metas por status
    metas_por_status = {}
    for status in StatusMeta:
        count = db.query(func.count(Meta.id)).filter(Meta.status == status).scalar()
        metas_por_status[status.value] = count

    # Ações por status
    acoes_por_status = {}
    for status in StatusAcao:
        count = db.query(func.count(Acao.id)).filter(Acao.status == status).scalar()
        acoes_por_status[status.value] = count

    # Estatísticas por secretaria
    secretarias = db.query(Secretaria).all()
    por_secretaria = []

    for sec in secretarias:
        metas = db.query(Meta).filter(Meta.secretaria_id == sec.id).all()
        meta_ids = [m.id for m in metas]

        total_m = len(metas)
        concluidas_m = sum(1 for m in metas if m.status == StatusMeta.concluida)
        em_andamento_m = sum(1 for m in metas if m.status == StatusMeta.em_andamento)
        nao_iniciadas_m = sum(1 for m in metas if m.status == StatusMeta.nao_iniciada)

        acoes = db.query(Acao).filter(Acao.meta_id.in_(meta_ids)).all() if meta_ids else []
        total_a = len(acoes)
        concluidas_a = sum(1 for a in acoes if a.status == StatusAcao.concluida)
        atrasadas_a = sum(1 for a in acoes if a.status == StatusAcao.atrasada)

        percentual = round((concluidas_m / total_m * 100) if total_m > 0 else 0.0, 1)

        por_secretaria.append(EstatisticasSecretaria(
            secretaria_id=sec.id,
            secretaria_nome=sec.nome,
            secretaria_sigla=sec.sigla,
            total_metas=total_m,
            metas_concluidas=concluidas_m,
            metas_em_andamento=em_andamento_m,
            metas_nao_iniciadas=nao_iniciadas_m,
            total_acoes=total_a,
            acoes_concluidas=concluidas_a,
            acoes_atrasadas=atrasadas_a,
            percentual_conclusao=percentual,
        ))

    return DashboardOut(
        total_secretarias=total_secretarias,
        total_metas=total_metas,
        total_acoes=total_acoes,
        metas_por_status=metas_por_status,
        acoes_por_status=acoes_por_status,
        por_secretaria=por_secretaria,
    )
