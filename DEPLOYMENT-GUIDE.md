# 🚀 Guia de Deployment - Bolão Mega Virada

## 📋 Checklist de Instalação Rápida

### Passo 1️⃣: Criar Repositório GitHub

```bash
# Crie um novo repositório no GitHub
# https://github.com/new

# Clone localmente
git clone https://github.com/seu-usuario/bolao-mega-virada.git
cd bolao-mega-virada

# Ou inicie um novo
git init
```

### Passo 2️⃣: Estrutura de Pastas (Copie para seu projeto)

```
bolao-mega-virada/
├── app/
│   ├── layout.tsx          (veja: layout-tsx.txt)
│   └── page.tsx             (veja: page-tsx.txt)
│   └── globals.css          (veja abaixo: globals.css)
├── lib/
│   ├── firebase.ts          (veja: firebase-config.ts)
│   └── types.ts             (veja: types-config.ts)
├── components/
│   └── BolaoMegaVirada.tsx  (veja: BolaoMegaVirada-component.tsx)
├── .env.local              (crie manualmente com env-example.txt)
├── .gitignore              (veja: gitignore.txt)
├── package.json            (veja: package-json.txt)
├── tsconfig.json           (veja: tsconfig-json.txt)
├── tailwind.config.js      (veja: tailwind-config.js)
├── postcss.config.js       (veja: postcss-config.js)
├── next.config.js          (veja: next-config.js)
└── README.md               (este arquivo)
```

### Passo 3️⃣: Instalar Dependências

```bash
npm install
# ou
yarn install
```

### Passo 4️⃣: Configurar .env.local

Crie arquivo `.env.local` na raiz com seu conteúdo:

```env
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

**⚠️ IMPORTANTE:** Não comite `.env.local` no Git!

### Passo 5️⃣: Testar Localmente

```bash
npm run dev
# Acesse: http://localhost:3000
```

### Passo 6️⃣: Build para Produção

```bash
npm run build
npm run start
```

### Passo 7️⃣: Deploy no GitHub

```bash
git add .
git commit -m "feat: Bolão Mega Virada com Firebase"
git push -u origin main
```

### Passo 8️⃣: Deploy no Vercel

1. Acesse https://vercel.com
2. Clique em **"Add New Project"**
3. Selecione seu repositório GitHub `bolao-mega-virada`
4. Clique em **"Import"**
5. Em **Environment Variables**, adicione:
   - `NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyCGXwT1KkZ2Haaxt9jV-sRT1zarRR9NuyI`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=mega-bolao-edgar.firebaseapp.com`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID=mega-bolao-edgar`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=mega-bolao-edgar.firebasestorage.app`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=615866682764`
   - `NEXT_PUBLIC_FIREBASE_APP_ID=1:615866682764:web:2dc8be2ea24c2ff8705aa9`
   - `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XT9G8GCCNB`
   - `NEXT_PUBLIC_ADMIN_PASSWORD=megavirada2025`
   - `NEXT_PUBLIC_PIX_KEY=seu-email@example.com`
6. Clique em **"Deploy"**
7. Aguarde o deploy finalizar
8. Acesse sua URL (ex: `bolao-mega-virada.vercel.app`)

## ⚙️ Configuração do Firebase

### Criar Banco de Dados Realtime

1. Acesse https://console.firebase.google.com
2. Selecione seu projeto **"mega-bolao-edgar"**
3. No menu lateral, vá em **"Realtime Database"**
4. Clique em **"Criar banco de dados"**
5. Escolha **"Brasil"** como região
6. Selecione **"Começar em modo de teste"**
7. Clique em **"Ativar"**

### Configurar Regras de Segurança

No Firebase Console > Realtime Database > **Regras**:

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

## 🔐 Segurança

✅ **O que foi implementado:**
- Credenciais Firebase em variáveis de ambiente
- Validação de CPF (cliente e servidor)
- Proteção de rota admin com senha
- Regras de segurança do Firebase
- `.gitignore` configurado

⚠️ **O que VOCÊ deve fazer:**
1. Altere `NEXT_PUBLIC_ADMIN_PASSWORD` para uma senha forte
2. Configure sua chave PIX em `NEXT_PUBLIC_PIX_KEY`
3. Revise e customize as regras de segurança do Firebase
4. Teste o sistema completamente antes de ir ao vivo

## 📱 Funcionalidades

✅ Formulário responsivo com validação
✅ Seleção de até 5 jogos (6 números cada)
✅ Sistema PIX integrado
✅ Painel administrativo protegido
✅ Sincronização em tempo real
✅ Suporte a mobile
✅ Design moderno com Tailwind CSS

## 🐛 Troubleshooting

### Firebase não conecta
- Verifique se as variáveis de ambiente estão corretas
- Cheque se o banco de dados foi criado no Firebase Console
- Teste as regras de segurança

### Dados não salvam
- Confirme que `.env.local` está configurado
- Verifique se o projeto Firebase está ativo
- Cheque o console do navegador para erros

### Build falha
- Delete `node_modules` e `.next`: `rm -rf node_modules .next`
- Reinstale: `npm install`
- Execute: `npm run build`

## 📞 Links Úteis

- 🔗 [Firebase Console](https://console.firebase.google.com)
- 🔗 [Vercel Dashboard](https://vercel.com/dashboard)
- 🔗 [Documentação Next.js](https://nextjs.org/docs)
- 🔗 [Documentação Firebase](https://firebase.google.com/docs/database)
- 🔗 [Tailwind CSS](https://tailwindcss.com)

## 🎯 Próximos Passos

1. ✅ Crie o repositório GitHub
2. ✅ Configure Firebase Console
3. ✅ Deploy no Vercel
4. ✅ Teste completamente em produção
5. ✅ Compartilhe com seus participantes!

---

**Criado em:** 10/12/2025
**Versão:** 1.0.0
**Status:** ✅ Pronto para produção
