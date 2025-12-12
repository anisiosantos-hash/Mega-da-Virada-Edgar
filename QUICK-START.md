# ⚡ Quick Start Checklist

## 📋 Arquivos Criados

Todos os arquivos foram gerados para você. Aqui está o mapeamento:

| Arquivo | Local | Descrição |
|---------|-------|----------|
| **setup-projeto.md** | Raiz | Guia de setup inicial |
| **DEPLOYMENT-GUIDE.md** | Raiz | Guia completo de deployment |
| **RELATORIO-VALIDACAO.md** | Raiz | Relatório detalhado das correções |
| **README-final.md** | Raiz | README para GitHub (renomear para README.md) |
| **firebase-config.ts** | `lib/` | Configuração Firebase |
| **types-config.ts** | `lib/` | Tipos TypeScript (renomear para types.ts) |
| **package-json.txt** | Raiz | package.json (copiar conteúdo) |
| **tsconfig-json.txt** | Raiz | tsconfig.json (copiar conteúdo) |
| **tailwind-config.js** | Raiz | tailwind.config.js |
| **postcss-config.js** | Raiz | postcss.config.js |
| **next-config.js** | Raiz | next.config.js |
| **gitignore.txt** | Raiz | .gitignore (renomear e remover .txt) |
| **env-example.txt** | Raiz | .env.example (copiar e renomear) |
| **globals-css.txt** | `app/` | globals.css (renomear para app/globals.css) |
| **layout-tsx.txt** | `app/` | layout.tsx (renomear para app/layout.tsx) |
| **page-tsx.txt** | `app/` | page.tsx (renomear para app/page.tsx) |
| **BolaoMegaVirada-component.tsx** | `components/` | Componente principal |

---

## 🎯 Passos para Implementar (Ordem Correta)

### 1️⃣ GitHub (2 min)
```bash
# Crie um novo repositório em https://github.com/new
# Nome: bolao-mega-virada
# Descrição: Plataforma de Bolão Mega Sena 2025/2026

# Clone/Initialize localmente
git clone https://github.com/seu-usuario/bolao-mega-virada.git
cd bolao-mega-virada

# Ou se novo:
git init
git remote add origin https://github.com/seu-usuario/bolao-mega-virada.git
git branch -M main
```

### 2️⃣ Estrutura de Pastas (2 min)
```bash
# Crie as pastas necessárias
mkdir -p app lib components public
```

### 3️⃣ Copie Arquivos de Configuração (5 min)

**Na raiz do projeto (`/`):**
- [ ] `package.json` - Copie de `package-json.txt`
- [ ] `tsconfig.json` - Copie de `tsconfig-json.txt`
- [ ] `tailwind.config.js` - Copie de `tailwind-config.js`
- [ ] `postcss.config.js` - Copie de `postcss-config.js`
- [ ] `next.config.js` - Copie de `next-config.js`
- [ ] `.gitignore` - Copie de `gitignore.txt`
- [ ] `.env.example` - Copie de `env-example.txt`

**Em `app/`:**
- [ ] `layout.tsx` - Copie de `layout-tsx.txt`
- [ ] `page.tsx` - Copie de `page-tsx.txt`
- [ ] `globals.css` - Copie de `globals-css.txt`

**Em `lib/`:**
- [ ] `firebase.ts` - Copie de `firebase-config.ts`
- [ ] `types.ts` - Copie de `types-config.ts`

**Em `components/`:**
- [ ] `BolaoMegaVirada.tsx` - Copie de `BolaoMegaVirada-component.tsx`

### 4️⃣ Criar .env.local (2 min)
```bash
# Crie arquivo .env.local na raiz com o conteúdo:
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyCGXwT1KkZ2Haaxt9jV-sRT1zarRR9NuyI
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=mega-bolao-edgar.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=mega-bolao-edgar
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=mega-bolao-edgar.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=615866682764
NEXT_PUBLIC_FIREBASE_APP_ID=1:615866682764:web:2dc8be2ea24c2ff8705aa9
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XT9G8GCCNB
NEXT_PUBLIC_ADMIN_PASSWORD=megavirada2025
NEXT_PUBLIC_PIX_KEY=seu-email@example.com
```

**⚠️ NUNCA comite `.env.local` no Git!**

### 5️⃣ Instalar Dependências (3 min)
```bash
npm install
```

### 6️⃣ Firebase Console Setup (10 min)

1. Acesse https://console.firebase.google.com
2. Selecione projeto `mega-bolao-edgar`
3. Vá em **Realtime Database** (menu esquerdo)
4. Clique **Create Database**
5. Escolha **Brasil** como região
6. Selecione **Start in test mode**
7. Clique **Confirm**
8. Em **Rules**, cole:

```json
{
  "rules": {
    "participants": {
      ".read": true,
      ".indexOn": ["cpf", "status"],
      "$id": {
        ".write": "!root.child('isAdmin').val()",
        ".validate": "newData.hasChildren(['id', 'nome', 'cpf', 'telefone', 'jogos', 'valor', 'status', 'dataRegistro', 'dataAtualizacao'])",
        "nome": { ".validate": "newData.isString() && newData.val().length > 0" },
        "cpf": { ".validate": "newData.isString() && newData.val().length === 11" },
        "status": { ".validate": "newData.val() === 'pendente' || newData.val() === 'pago' || newData.val() === 'verificado'" }
      }
    },
    ".read": false,
    ".write": false
  }
}
```

### 7️⃣ Teste Local (5 min)
```bash
npm run dev
# Abra http://localhost:3000
# Teste o formulário, números, pagamento, admin
```

### 8️⃣ Commit e Push (2 min)
```bash
git add .
git commit -m "feat: Bolão Mega Virada - MVP completo"
git push -u origin main
```

### 9️⃣ Vercel Deploy (5 min)

1. Acesse https://vercel.com
2. Clique **Add New** > **Project**
3. Selecione seu repositório `bolao-mega-virada`
4. Clique **Import**
5. Em **Environment Variables**, copie todas as variáveis de `.env.local`:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`
   - `NEXT_PUBLIC_ADMIN_PASSWORD`
   - `NEXT_PUBLIC_PIX_KEY`
6. Clique **Deploy**
7. Aguarde ~2 minutos
8. Acesse sua URL (ex: `bolao-mega-virada.vercel.app`)

### 🔟 Teste em Produção (5 min)
- [ ] Teste formulário
- [ ] Selecione números
- [ ] Teste pagamento (não precisa pagar, só visualize)
- [ ] Teste admin (senha: megavirada2025)
- [ ] Verifique dados no Firebase

---

## ✅ Checklist de Validação

### Antes de Ir Ao Vivo
- [ ] Todos os arquivos copiados corretamente
- [ ] `.env.local` criado com credenciais certas
- [ ] `.gitignore` configurado (`.env.local` está incluído)
- [ ] `npm install` executado
- [ ] Firebase Database criado
- [ ] Regras de segurança Firebase configuradas
- [ ] `npm run dev` funciona (http://localhost:3000)
- [ ] Formulário funciona localmente
- [ ] Admin funciona localmente
- [ ] GitHub push bem-sucedido
- [ ] Vercel deploy bem-sucedido
- [ ] Site ao vivo acessível
- [ ] Dados salvam no Firebase
- [ ] Responsividade mobile OK

---

## 🚀 Seu Site Está Ao Vivo!

**URL Vercel:** `https://seu-projeto-bolao-mega-virada.vercel.app`

**Próximos Passos:**
1. ✅ Altere `NEXT_PUBLIC_PIX_KEY` para sua chave PIX real
2. ✅ Altere `NEXT_PUBLIC_ADMIN_PASSWORD` para senha forte
3. ✅ Compartilhe URL com participantes
4. ✅ Monitore estatísticas
5. ✅ Verifique pagamentos

---

## ⏱️ Tempo Total

| Etapa | Tempo |
|-------|-------|
| 1. GitHub Setup | 2 min |
| 2. Estrutura Pastas | 2 min |
| 3. Copiar Arquivos | 5 min |
| 4. .env.local | 2 min |
| 5. npm install | 3 min |
| 6. Firebase Setup | 10 min |
| 7. Teste Local | 5 min |
| 8. Git Push | 2 min |
| 9. Vercel Deploy | 5 min |
| 10. Teste Produção | 5 min |
| **TOTAL** | **~41 min** |

---

## 🆘 Se Algo Não Funcionar

### Erro: "Firebase not initialized"
```bash
# Verifique .env.local está na raiz
# Reinicie o servidor: npm run dev
```

### Erro: "Module not found"
```bash
rm -rf node_modules .next
npm install
npm run build
```

### Porta 3000 em uso
```bash
npm run dev -- -p 3001
```

### Build falha no Vercel
1. Verifique variáveis de ambiente no Vercel
2. Tente fazer rebuild: `Vercel Dashboard > Deployments > Rebuild`

---

## 📞 Dúvidas?

- 📖 Leia: `DEPLOYMENT-GUIDE.md`
- 📊 Detalhes: `RELATORIO-VALIDACAO.md`
- 🔥 Firebase: https://firebase.google.com/docs
- ▲ Vercel: https://vercel.com/docs
- ⚡ Next.js: https://nextjs.org/docs

---

**🎉 Pronto! Seu Bolão Mega Virada está ao vivo!**

Tempo de setup: ~40 minutos do zero ao vivo ⚡
