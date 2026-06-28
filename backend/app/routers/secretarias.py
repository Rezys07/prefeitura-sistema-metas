from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.prefeitura import Secretaria
from app.schemas.schemas import SecretariaCreate, SecretariaUpdate, SecretariaOut, SecretariaComMetas

router = APIRouter(prefix="/secretarias", tags=["Secretarias"])


@router.get("/", response_model=List[SecretariaOut])
def listar(
    busca: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = db.query(Secretaria)
    if busca:
        query = query.filter(Secretaria.nome.ilike(f"%{busca}%"))
    return query.order_by(Secretaria.nome).all()


@router.post("/", response_model=SecretariaOut, status_code=201)
def criar(
    data: SecretariaCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    if db.query(Secretaria).filter(Secretaria.nome == data.nome).first():
        raise HTTPException(status_code=400, detail="Secretaria já cadastrada com esse nome")
    secretaria = Secretaria(**data.model_dump())
    db.add(secretaria)
    db.commit()
    db.refresh(secretaria)
    return secretaria


@router.get("/{secretaria_id}", response_model=SecretariaComMetas)
def detalhar(
    secretaria_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    secretaria = db.query(Secretaria).filter(Secretaria.id == secretaria_id).first()
    if not secretaria:
        raise HTTPException(status_code=404, detail="Secretaria não encontrada")
    return secretaria


@router.put("/{secretaria_id}", response_model=SecretariaOut)
def atualizar(
    secretaria_id: int,
    data: SecretariaUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    secretaria = db.query(Secretaria).filter(Secretaria.id == secretaria_id).first()
    if not secretaria:
        raise HTTPException(status_code=404, detail="Secretaria não encontrada")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(secretaria, field, value)
    db.commit()
    db.refresh(secretaria)
    return secretaria


@router.delete("/{secretaria_id}", status_code=204)
def deletar(
    secretaria_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    secretaria = db.query(Secretaria).filter(Secretaria.id == secretaria_id).first()
    if not secretaria:
        raise HTTPException(status_code=404, detail="Secretaria não encontrada")
    db.delete(secretaria)
    db.commit()
