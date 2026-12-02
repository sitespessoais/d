# Carta da Dayanne 💜

Página web interativa: um envelope que se abre e revela uma carta de amor.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `index.html` | Página e texto da carta |
| `style.css` | Tema roxo (`#9D4EDD`), animações e responsividade |
| `script.js` | Abrir envelope, carta, corações |
| `favicon.svg` / `.ico` / `.png` | Ícone da aba |
| `server.py` | Servidor local para testes |
| `iniciar-servidor.bat` | Atalho para abrir o servidor no Windows |

## Como testar localmente

**Opção 1 — Atalho (mais fácil):**
Dê dois cliques em `iniciar-servidor.bat` e abra `http://localhost:8000`.

**Opção 2 — Terminal:**
```
python server.py
```

**Testar no celular** (mesma rede Wi-Fi):
```
python server.py 8000 --lan
```
Use o endereço `http://SEU-IP:8000` mostrado no terminal.

## Como publicar

É um site estático — basta enviar estes arquivos para qualquer hospedagem
(Netlify, Vercel, GitHub Pages, Hostinger...). O `server.py` e o `.bat`
não precisam ser enviados, são só para teste local.
