from typing import Optional

from pydantic import BaseModel, EmailStr, Field

class MarcaCriar(BaseModel):
    nome: str = Field(min_length=1, max_length=80)

class MarcaAtualizar(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=1, max_length=80)

class CategoriaCriar(BaseModel):
    nome: str = Field(min_length=1, max_length=60)

class CategoriaAtualizar(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=1, max_length=60)

class ProdutoCriar(BaseModel):
    nome: str = Field(min_length=1, max_length=255)
    preco: Optional[float] = Field(default=None, ge=0)
    link: Optional[str] = None
    origem: str = Field(default="ficticio", pattern="^(scraping|ficticio)$")
    id_categoria: int
    id_marca: Optional[int] = None
    ativo: bool = True

class ProdutoAtualizar(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=1, max_length=255)
    preco: Optional[float] = Field(default=None, ge=0)
    link: Optional[str] = None
    origem: Optional[str] = Field(default=None, pattern="^(scraping|ficticio)$")
    id_categoria: Optional[int] = None
    id_marca: Optional[int] = None
    ativo: Optional[bool] = None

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
    tdp_watts: Optional[int] = None

class ProcessadorAtualizar(BaseModel):
    socket: Optional[str] = None
    nucleos: Optional[int] = None
    clock_ghz: Optional[float] = None
    tdp_watts: Optional[int] = None

class PlacaVideoCriar(BaseModel):
    id_produto: int
    vram_gb: Optional[int] = None
    tdp_watts: Optional[int] = None

class PlacaVideoAtualizar(BaseModel):
    vram_gb: Optional[int] = None
    tdp_watts: Optional[int] = None

class FonteCriar(BaseModel):
    id_produto: int
    potencia_watts: int = Field(gt=0)
    certificacao: Optional[str] = None

class FonteAtualizar(BaseModel):
    potencia_watts: Optional[int] = Field(default=None, gt=0)
    certificacao: Optional[str] = None

class PlataformaCriar(BaseModel):
    nome: str = Field(min_length=1)
    socket: Optional[str] = None
    tipo_ram: Optional[str] = None

class PlataformaAtualizar(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=1)
    socket: Optional[str] = None
    tipo_ram: Optional[str] = None

class LojaCriar(BaseModel):
    nome: str = Field(min_length=1)
    url: Optional[str] = None

class LojaAtualizar(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=1)
    url: Optional[str] = None

class ColetaCriar(BaseModel):
    id_produto: int
    id_loja: int
    preco: float = Field(ge=0)

class ColetaAtualizar(BaseModel):
    id_loja: Optional[int] = None
    preco: Optional[float] = Field(default=None, ge=0)

class UsuarioCriar(BaseModel):
    nome: str = Field(min_length=1, max_length=120)
    email: EmailStr

class UsuarioAtualizar(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=1, max_length=120)
    email: Optional[EmailStr] = None

class BuildCriar(BaseModel):
    nome: str = Field(min_length=1, max_length=120)
    id_usuario: int

class BuildAtualizar(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=1, max_length=120)
    id_usuario: Optional[int] = None

class CompatibilidadeCriar(BaseModel):
    id_produto: int
    id_plataforma: int

class CompatibilidadeAtualizar(BaseModel):
    id_plataforma: int

class ItemBuildCriar(BaseModel):
    id_build: int
    id_produto: int
    quantidade: int = Field(default=1, gt=0)

class ItemBuildAtualizar(BaseModel):
    quantidade: int = Field(gt=0)
