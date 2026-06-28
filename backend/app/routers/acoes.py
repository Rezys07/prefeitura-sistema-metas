from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.prefeitura import Acao, Meta, StatusAcao
from app.schemas.schemas import AcaoCreate, AcaoUpdate, AcaoOut, AcaoComMeta

router = APIRouter(prefix="/acoes", tags=["Ações"])


@router.get("/", response_model=List[AcaoComMeta])
def listar(
    meta_id: Optional[int] = Query(None),
    status: Optional[StatusAcao] = Query(None),
    responsavel: Optional[str] = Query(None),
    secretaria_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = db.query(Acao).options(joinedload(Acao.meta).joinedload(Meta.secretaria))
    if meta_id:
        query = query.filter(Acao.meta_id == meta_id)
    if status:
        query = query.filter(Acao.status == status)
    if responsavel:
        query = query.filter(Acao.responsavel.ilike(f"%{responsavel}%"))
    if secretaria_id:
        query = query.join(Meta).filter(Meta.secretaria_id == secretaria_id)
    return query.order_by(Acao.prazo).all()


@router.post("/", response_model=AcaoOut, status_code=201)
def criar(
    data: AcaoCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    if not db.query(Meta).filter(Meta.id == data.meta_id).first():
        raise HTTPException(status_code=404, detail="Meta não encontrada")
    acao = Acao(**data.model_dump())
    db.add(acao)
    db.commit()
    db.refresh(acao)
    return acao


@router.get("/{acao_id}", response_model=AcaoComMeta)
def detalhar(
    acao_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    acao = db.query(Acao).options(
        joinedload(Acao.meta).joinedload(Meta.secretaria)
    ).filter(Acao.id == acao_id).first()
    if not acao:
        raise HTTPException(status_code=404, detail="Ação não encontrada")
    return acao


@router.put("/{acao_id}", response_model=AcaoOut)
def atualizar(
    acao_id: int,
    data: AcaoUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    acao = db.query(Acao).filter(Acao.id == acao_id).first()
    if not acao:
        raise HTTPException(status_code=404, detail="Ação não encontrada")
    if data.meta_id:
        if not db.query(Meta).filter(Meta.id == data.meta_id).first():
            raise HTTPException(status_code=404, detail="Meta não encontrada")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(acao, field, value)
    db.commit()
    db.refresh(acao)
    return acao


@router.delete("/{acao_id}", status_code=204)
def deletar(
    acao_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    acao = db.query(Acao).filter(Acao.id == acao_id).first()
    if not acao:
        raise HTTPException(status_code=404, detail="Ação não encontrada")
    db.delete(acao)
    db.commit()
