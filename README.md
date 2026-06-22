# Calculadora de Peso Metálico

Aplicativo web responsivo para converter dimensões lineares em peso teórico para diversos metais.

## Funcionalidades
- **Tipos de Produto**: Tubo Redondo, Barra Redonda, Barra Quadrada/Retangular, Chapa.
- **Materiais**: Titânio, Aço Carbono, Aço Inox, Latão, Entre outros.
- **Unidades**: Suporte para entrada em Milímetros (mm) ou Polegadas (in).
- **Interface**: Design moderno com tema escuro e responsividade mobile.

## Estrutura do Projeto
- `app/`: Código fonte (Backend Python/FastAPI e Frontend HTML/JS).
- `requirements.txt`: Lista de dependências Python.
- `start_app.bat`: Script para execução automática no Windows.

## Como Usar

### Pré-requisitos
- Python 3.8 ou superior instalado.

### Instalação e Execução (Automática)
1. Dê um duplo clique no arquivo `start_app.bat`.
2. O script irá:
    - Criar um ambiente virtual (`venv`) se não existir.
    - Instalar as bibliotecas necessárias.
    - Abrir o servidor local.
3. Acesse `http://127.0.0.1:8000` no seu navegador.

### Instalação Manual (Terminal)
```bash
# Criar venv
python -m venv venv

# Ativar venv (Windows)
.\venv\Scripts\activate

# Instalar dependências
pip install -r requirements.txt

# Rodar o servidor
uvicorn app.main:app --reload
```

## Como Adicionar Novos Materiais
Edite o arquivo `app/calculadora.py` e adicione a nova entrada no `Enum` `MaterialType` e no dicionário `DENSITIES`.
