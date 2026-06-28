from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.prefeitura import Meta, Secretaria, StatusMeta
from app.schemas.schemas import MetaCreate, MetaUpdate, MetaOut, MetaComAcoes

router = APIRouter(prefix="/metas", tags=["Metas"])


@router.get("/", response_model=List[MetaComAcoes])
def listar(
    secretaria_id: Optional[int] = Query(None),
    status: Optional[StatusMeta] = Query(None),
    busca: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = db.query(Meta).options(
        joinedload(Meta.secretaria),
        joinedload(Meta.acoes),
    )
    if secretaria_id:
        query = query.filter(Meta.secretaria_id == secretaria_id)
    if status:
        query = query.filter(Meta.status == status)
    if busca:
        query = query.filter(Meta.titulo.ilike(f"%{busca}%"))
    return query.order_by(Meta.prazo).all()


@router.post("/", response_model=MetaOut, status_code=201)
def criar(
    data: MetaCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    if not db.query(Secretaria).filter(Secretaria.id == data.secretaria_id).first():
        raise HTTPException(status_code=404, detail="Secretaria não encontrada")
    meta = Meta(**data.model_dump())
    db.add(meta)
    db.commit()
    db.refresh(meta)
    return meta


@router.get("/{meta_id}", response_model=MetaComAcoes)
def detalhar(
    meta_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    meta = db.query(Meta).options(
        joinedload(Meta.secretaria),
        joinedload(Meta.acoes),
    ).filter(Meta.id == meta_id).first()
    if not meta:
        raise HTTPException(status_code=404, detail="Meta não encontrada")
    return meta


@router.put("/{meta_id}", response_model=MetaOut)
def atualizar(
    meta_id: int,
    data: MetaUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    meta = db.query(Meta).filter(Meta.id == meta_id).first()
    if not meta:
        raise HTTPException(status_code=404, detail="Meta não encontrada")
    if data.secretaria_id:
        if not db.query(Secretaria).filter(Secretaria.id == data.secretaria_id).first():
            raise HTTPException(status_code=404, detail="Secretaria não encontrada")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(meta, field, value)
    db.commit()
    db.refresh(meta)
    return meta


@router.delete("/{meta_id}", status_code=204)
def deletar(
    meta_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    meta = db.query(Meta).filter(Meta.id == meta_id).first()
    if not meta:
        raise HTTPException(status_code=404, detail="Meta não encontrada")
    db.delete(meta)
    db.commit()
