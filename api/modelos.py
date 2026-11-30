"""Modelos Pydantic de validação. Para cada recurso há um modelo *Criar (campos
obrigatórios no POST) e um *Atualizar (todos opcionais, para o PUT parcial)."""
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


# --- Marca ---
class MarcaCriar(BaseModel):
    nome: str = Field(min_length=1, max_length=80)
class MarcaAtualizar(BaseModel):
    nome: Optional[str] = Field(default=None, max_length=80)

# --- Categoria ---
class CategoriaCriar(BaseModel):
    nome: str = Field(min_length=1, max_length=60)
class CategoriaAtualizar(BaseModel):
    nome: Optional[str] = None

# --- Produto ---
class ProdutoCriar(BaseModel):
    nome: str
    preco: Optional[float] = None
    link: Optional[str] = None
    origem: str = Field(default="ficticio", pattern="^(scraping|ficticio)$")
    id_categoria: int
    id_marca: Optional[int] = None
class ProdutoAtualizar(BaseModel):
    nome: Optional[str] = None
    preco: Optional[float] = None
    link: Optional[str] = None
    origem: Optional[str] = Field(default=None, pattern="^(scraping|ficticio)$")
    id_categoria: Optional[int] = None
    id_marca: Optional[int] = None
    ativo: Optional[bool] = None

# --- Subtipos (especialização 1-1) ---
class MemoriaRamCriar(BaseModel):
    id_produto: int
    capacidade_gb: Optional[int] = None
    frequencia_mhz: Optional[int] = None
    tipo_ddr: Optional[str] = None
    para_notebook: bool = False
class MemoriaRamAtualizar(BaseModel):
    capacidade_gb: Optional[int] = None
    frequencia_mhz: Optional[int] = None
    tipo_ddr: Optional[str] = None
    para_notebook: Optional[bool] = None

class ProcessadorCriar(BaseModel):
    id_produto: int
    socket: Optional[str] = None
    nucleos: Optional[int] = None
    clock_ghz: Optional[float] = None
class ProcessadorAtualizar(BaseModel):
    socket: Optional[str] = None
    nucleos: Optional[int] = None
    clock_ghz: Optional[float] = None

class PlacaVideoCriar(BaseModel):
    id_produto: int
    vram_gb: Optional[int] = None
    tdp_watts: Optional[int] = None
class PlacaVideoAtualizar(BaseModel):
    vram_gb: Optional[int] = None
    tdp_watts: Optional[int] = None

# --- Plataforma / Loja / Coleta / Usuario / Build ---
class PlataformaCriar(BaseModel):
    nome: str
    socket: Optional[str] = None
    tipo_ram: Optional[str] = None
class PlataformaAtualizar(BaseModel):
    nome: Optional[str] = None
    socket: Optional[str] = None
    tipo_ram: Optional[str] = None

class LojaCriar(BaseModel):
    nome: str
    url: Optional[str] = None
class LojaAtualizar(BaseModel):
    nome: Optional[str] = None
    url: Optional[str] = None

class ColetaCriar(BaseModel):
    id_produto: int
    id_loja: int
    preco: float
class ColetaAtualizar(BaseModel):
    preco: Optional[float] = None

class UsuarioCriar(BaseModel):
    nome: str
    email: EmailStr
class UsuarioAtualizar(BaseModel):
    nome: Optional[str] = None
    email: Optional[EmailStr] = None

class BuildCriar(BaseModel):
    nome: str
    id_usuario: int
class BuildAtualizar(BaseModel):
    nome: Optional[str] = None
    id_usuario: Optional[int] = None

# --- Associativas (PK composta) ---
class CompatibilidadeCriar(BaseModel):
    id_produto: int
    id_plataforma: int

class ItemBuildCriar(BaseModel):
    id_build: int
    id_produto: int
    quantidade: int = Field(default=1, gt=0)
class ItemBuildAtualizar(BaseModel):
    quantidade: int = Field(gt=0)
