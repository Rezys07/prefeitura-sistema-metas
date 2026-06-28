"""Script para popular o banco com dados de demonstração."""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from datetime import datetime, timedelta
from app.core.database import SessionLocal, engine, Base
from app.models import user, prefeitura  # noqa: F401
from app.models.user import User
from app.models.prefeitura import Secretaria, Meta, Acao, StatusMeta, StatusAcao
from app.core.security import get_password_hash

Base.metadata.create_all(bind=engine)

db = SessionLocal()

# Limpa dados existentes
db.query(Acao).delete()
db.query(Meta).delete()
db.query(Secretaria).delete()
db.query(User).delete()
db.commit()

# Usuário admin
admin = User(
    username="admin",
    email="admin@prefeitura.gov.br",
    full_name="Administrador do Sistema",
    hashed_password=get_password_hash("admin123"),
)
db.add(admin)

# Secretarias
secretarias_data = [
    {"nome": "Secretaria de Educação", "sigla": "SEMED", "responsavel": "Ana Paula Souza", "descricao": "Responsável pela educação pública municipal"},
    {"nome": "Secretaria de Saúde", "sigla": "SEMSA", "responsavel": "Carlos Eduardo Lima", "descricao": "Gestão da saúde pública"},
    {"nome": "Secretaria de Infraestrutura", "sigla": "SEINF", "responsavel": "Roberto Alves", "descricao": "Obras e infraestrutura urbana"},
    {"nome": "Secretaria de Meio Ambiente", "sigla": "SEMA", "responsavel": "Fernanda Costa", "descricao": "Preservação ambiental e sustentabilidade"},
]

secretarias = []
for s in secretarias_data:
    sec = Secretaria(**s)
    db.add(sec)
    secretarias.append(sec)

db.flush()

now = datetime.now()

# Metas por secretaria
metas_data = [
    # Educação
    {"titulo": "Ampliar vagas na educação infantil", "secretaria_id": secretarias[0].id, "status": StatusMeta.em_andamento, "prazo": now + timedelta(days=180)},
    {"titulo": "Capacitação de professores em tecnologia", "secretaria_id": secretarias[0].id, "status": StatusMeta.nao_iniciada, "prazo": now + timedelta(days=365)},
    # Saúde
    {"titulo": "Reduzir tempo de espera nas UPAs", "secretaria_id": secretarias[1].id, "status": StatusMeta.em_andamento, "prazo": now + timedelta(days=90)},
    {"titulo": "Ampliar cobertura da vacinação infantil", "secretaria_id": secretarias[1].id, "status": StatusMeta.concluida, "prazo": now - timedelta(days=10)},
    # Infraestrutura
    {"titulo": "Recapeamento de 50 km de vias", "secretaria_id": secretarias[2].id, "status": StatusMeta.em_andamento, "prazo": now + timedelta(days=240)},
    {"titulo": "Construção de 3 pontes no interior", "secretaria_id": secretarias[2].id, "status": StatusMeta.nao_iniciada, "prazo": now + timedelta(days=730)},
    # Meio Ambiente
    {"titulo": "Plantio de 10.000 árvores", "secretaria_id": secretarias[3].id, "status": StatusMeta.em_andamento, "prazo": now + timedelta(days=300)},
    {"titulo": "Implantação de coleta seletiva", "secretaria_id": secretarias[3].id, "status": StatusMeta.concluida, "prazo": now - timedelta(days=30)},
]

metas = []
for m in metas_data:
    meta = Meta(**m)
    db.add(meta)
    metas.append(meta)

db.flush()

# Ações
acoes_data = [
    # Meta 0: vagas educação
    {"titulo": "Licitação para construção de creche Bairro Norte", "meta_id": metas[0].id, "responsavel": "Marcos Pinheiro", "status": StatusAcao.concluida, "prazo": now - timedelta(days=20)},
    {"titulo": "Contratação de 30 novos educadores", "meta_id": metas[0].id, "responsavel": "RH Municipal", "status": StatusAcao.em_andamento, "prazo": now + timedelta(days=60)},
    {"titulo": "Aquisição de mobiliário escolar", "meta_id": metas[0].id, "responsavel": "Setor de Compras", "status": StatusAcao.pendente, "prazo": now + timedelta(days=90)},
    # Meta 1: capacitação
    {"titulo": "Levantamento de necessidades de TI nas escolas", "meta_id": metas[1].id, "responsavel": "TI Educação", "status": StatusAcao.pendente, "prazo": now + timedelta(days=120)},
    # Meta 2: UPAs
    {"titulo": "Triagem digital com totem de atendimento", "meta_id": metas[2].id, "responsavel": "Dr. Paulo Menezes", "status": StatusAcao.em_andamento, "prazo": now + timedelta(days=30)},
    {"titulo": "Contratação de 10 técnicos de enfermagem", "meta_id": metas[2].id, "responsavel": "RH Saúde", "status": StatusAcao.atrasada, "prazo": now - timedelta(days=5)},
    # Meta 3: vacinação
    {"titulo": "Campanha nas escolas municipais", "meta_id": metas[3].id, "responsavel": "Coord. Vacinas", "status": StatusAcao.concluida, "prazo": now - timedelta(days=15)},
    # Meta 4: recapeamento
    {"titulo": "Recapeamento Av. Central (8 km)", "meta_id": metas[4].id, "responsavel": "Eng. Roberto Silva", "status": StatusAcao.concluida, "prazo": now - timedelta(days=30)},
    {"titulo": "Recapeamento Rua das Flores (3 km)", "meta_id": metas[4].id, "responsavel": "Eng. Roberto Silva", "status": StatusAcao.em_andamento, "prazo": now + timedelta(days=45)},
    {"titulo": "Recapeamento Bairro Industrial (10 km)", "meta_id": metas[4].id, "responsavel": "Terceirizada ABC", "status": StatusAcao.pendente, "prazo": now + timedelta(days=120)},
    # Meta 6: plantio
    {"titulo": "Plantio no Parque Linear (2000 mudas)", "meta_id": metas[6].id, "responsavel": "Equipe Verde", "status": StatusAcao.concluida, "prazo": now - timedelta(days=10)},
    {"titulo": "Plantio nas calçadas da Av. Brasil (1500 mudas)", "meta_id": metas[6].id, "responsavel": "Equipe Verde", "status": StatusAcao.em_andamento, "prazo": now + timedelta(days=60)},
    # Meta 7: coleta seletiva
    {"titulo": "Instalação de 120 ecopontos", "meta_id": metas[7].id, "responsavel": "Logística Ambiental", "status": StatusAcao.concluida, "prazo": now - timedelta(days=40)},
    {"titulo": "Capacitação de agentes de coleta", "meta_id": metas[7].id, "responsavel": "Coord. Resíduos", "status": StatusAcao.concluida, "prazo": now - timedelta(days=35)},
]

for a in acoes_data:
    acao = Acao(**a)
    db.add(acao)

db.commit()
print("Banco populado com sucesso!")
print("Usuário: admin | Senha: admin123")
db.close()
