@echo off
echo Iniciando o ambiente virtual...
call venv\Scripts\activate.bat

echo Iniciando o servidor FastAPI...
start "" uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

echo Abrindo a aplicacao no navegador...
timeout /t 5 /nobreak > nul
start http://127.0.0.1:8000
