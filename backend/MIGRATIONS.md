# Aplicando Migrations no Supabase

Sua conexão com Supabase via **SUPABASE_ANON_KEY** e **SUPABASE_SERVICE_ROLE_KEY** está funcionando! ✅

## Status Atual
- ✅ Conexão REST API: **Sucesso**
- ✅ Tabela `profiles`: **Criada** (0 linhas)
- ⏳ Tabelas `songs`, `playlists`, `conversations`: **Pendentes**

## Opção 1: SQL Editor (Recomendado)

O jeito mais simples e visual:

1. Abra [Supabase Dashboard](https://app.supabase.com)
2. Selecione seu projeto
3. Vá em **SQL Editor** (barra esquerda)
4. Clique em **New Query**
5. Para cada arquivo de migration, copie e cole o conteúdo:
   - [002_playlists_and_songs.sql](../supabase/migrations/002_playlists_and_songs.sql)
   - [003_chat_and_messages.sql](../supabase/migrations/003_chat_and_messages.sql)
6. Clique **✓ Run** para ejecutar

## Opção 2: CLI Script (Automático)

Se quer aplicar via script Node.js:

```bash
npm run db:migrate
```

**Limitação:** O script usa endpoint RPC que pode ter restrições. SQL Editor é mais confiável.

## Opção 3: Supabase CLI (Recomendado para produção)

```bash
# Instalar
npm install -g supabase

# Login
supabase login

# Aplicar migrations
supabase db push
```

## Checklist Após Aplicar Migrations

```bash
# Verificar conexão e tabelas
npm run db:test
```

Deve retornar:
```
✓ profiles table exists (0 rows)
✓ playlists table exists (0 rows)
✓ songs table exists (0 rows)
✓ conversations table exists (0 rows)
✓ All checks passed!
```

## Próximos Passos

1. **Apply migrations** (escolha uma opção acima)
2. **Test connection** (`npm run db:test`)
3. **Create NestJS service** para user module
4. **Populate test data** (seed)
