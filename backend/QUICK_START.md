# ⚡ Quick Start - Começar a Desenvolver

## 🎯 Resumo de 5 Minutos

Sua arquitetura está pronta! Use este guia para começar **agora mesmo**.

---

## 📍 Localização dos Tempos da Arquitetura

```
src/
├── common/           ← Código reutilizável (decoradores, tipos)
├── config/           ← Configurações (app, db, jwt)
├── modules/          ← Seus módulos (auth, users, etc)
```

---

## 🚀 Criar um Novo Módulo em 5 Passos

### 1. Copiar a Estrutura de Pastas

```bash
# De Users como exemplo
cp -r src/modules/users src/modules/seu-modulo
cd src/modules/seu-modulo
```

### 2. Renomear Ficheiros

```bash
mv user* seu-modulo*
mv entities/user.entity.ts entities/seu-modulo.entity.ts
```

### 3. Search & Replace no Código

```typescript
// Substituir em todos os ficheiros:
User          → SeuModulo
user          → seu-modulo
users         → seus-modulos
UsersService  → SeuModuloService
// etc
```

### 4. Adicionar ao app.module.ts

```typescript
import { SeuModuloModule } from './modules/seu-modulo/seu-modulo.module';

@Module({
  imports: [
    // ...
    SeuModuloModule,  // 👈 Adicionar
  ],
})
export class AppModule {}
```

### 5. Pronto! 🎉

Agora você tem um novo módulo funcional!

---

## 🏗️ Estrutura Um Módulo

```
seu-modulo/
├── entities/
│   └── seu-modulo.entity.ts    # @ObjectType GraphQL
├── dto/
│   ├── create-seu-modulo.dto.ts  # @InputType com validadores
│   └── update-seu-modulo.dto.ts  # @InputType partial
├── seu-modulo.service.ts         # Lógica de negócio
├── seu-modulo.resolver.ts        # GraphQL endpoints
└── seu-modulo.module.ts          # Conecta tudo
```

---

## 💻 Exemplo Completo em 30 Segs

### 1. Entity
```typescript
@ObjectType()
export class Post {
  @Field()
  id: string;

  @Field()
  title: string;
}
```

### 2. DTO
```typescript
@InputType()
export class CreatePostDto {
  @Field()
  @IsString()
  title: string;
}
```

### 3. Service
```typescript
@Injectable()
export class PostsService {
  constructor(private db: DatabaseService) {}

  async create(dto: CreatePostDto) {
    return this.db.insert('posts', dto);
  }

  async findAll() {
    return this.db.query('posts');
  }
}
```

### 4. Resolver
```typescript
@Resolver()
export class PostsResolver {
  constructor(private service: PostsService) {}

  @Query(() => [Post])
  async posts() {
    return this.service.findAll();
  }

  @Mutation(() => Post)
  async createPost(@Args('dto') dto: CreatePostDto) {
    return this.service.create(dto);
  }
}
```

### 5. Module
```typescript
@Module({
  imports: [DatabaseModule],
  providers: [PostsService, PostsResolver],
  exports: [PostsService],
})
export class PostsModule {}
```

---

## 🔐 Usar Autenticação

### Query Protegida
```typescript
@Query(() => [Post])
async myPosts(@CurrentUser() user: User) {
  return this.service.findByUser(user.id);
}
```

### Query Pública
```typescript
@Public()
@Query(() => [Post])
async publicPosts() {
  return this.service.findAll();
}
```

---

## 💾 Usar Database Service

```typescript
// Query
const items = await this.db.query('posts');

// Query um
const item = await this.db.queryOne('posts', id);

// Insert
const novo = await this.db.insert('posts', { title: '...' });

// Update
const atualizado = await this.db.update('posts', id, { title: '...' });

// Delete
await this.db.delete('posts', id);
```

---

## 🧪 Testar Um Service

```typescript
describe('PostsService', () => {
  let service: PostsService;
  let db: DatabaseService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        PostsService,
        {
          provide: DatabaseService,
          useValue: { insert: jest.fn(), query: jest.fn() },
        },
      ],
    }).compile();

    service = module.get(PostsService);
    db = module.get(DatabaseService);
  });

  it('should create', async () => {
    jest.spyOn(db, 'insert').mockResolvedValue({ id: '1', title: 'Test' });
    const result = await service.create({ title: 'Test' });
    expect(result.id).toBe('1');
  });
});
```

---

## 🎨 Validadores Comuns

```typescript
@IsString()
@IsEmail()
@IsNumber()
@IsArray()
@IsOptional()
@MinLength(4)
@MaxLength(100)
@IsEnum(['value1', 'value2'])
@ValidateNested()
```

---

## 🚦 Erros Comuns

### ❌ Lógica em Resolver
```typescript
// ERRADO
@Query()
async users() {
  const users = await sql.query('SELECT * FROM users');
  return users.map(u => ({ ...u, role: 'admin' }));
}
```

### ✅ Lógica em Service
```typescript
// CERTO
@Query()
async users() {
  return this.userService.findAll();
}

// No Service:
async findAll() {
  const users = await this.db.query('users');
  return users.map(u => ({ ...u, role: 'admin' }));
}
```

---

## 📖 Documentos Importantes

```
ARCHITECTURE.md        ← Guia completo (ler 1º)
README_DEV.md         ← Como desenvolverar
MODULES_TEMPLATE.md   ← Template passo-a-passo
CODING_STANDARDS.md   ← Padrões (obrigatório)
PROJECT_STRUCTURE.md  ← Visão geral
```

---

## 🎯 Workflow Diário

1. **Criar Nova Feature**
   ```bash
   cp -r src/modules/users src/modules/sua-feature
   ```

2. **Editar Entity** (tipos GraphQL)

3. **Editar DTOs** (validação)

4. **Implementar Service** (lógica)

5. **Criar Resolver** (endpoints)

6. **Testar Service**

7. **Adicionar Module ao app.module.ts**

8. **Testar Resolver** (Postman/Apollo Studio)

---

## 🔄 Fluxo de Dados

```
Frontend Query
      ↓
GraphQL Resolver  @Resolver()
      ↓
Service           Lógica de negócio
      ↓
DatabaseService   CRUD genérico
      ↓
Supabase          Persistência
```

---

## 💡 Tips

1. **Copiar e Adaptar** - Use Users como template
2. **Sempre Testar** - Testes são obrigatórios
3. **Validar DTOs** - Use class-validator
4. **Documentação** - Adicione comentários JSDoc
5. **Imports** - Organize bem as imports
6. **Erros** - Use exceções apropriadas

---

## 📚 Referências Rápidas

| Feito | Procurar em |
|------|------------|
| Criar módulo | MODULES_TEMPLATE.md |
| Padrão de código | CODING_STANDARDS.md |
| Entender fluxo gráfico | ARCHITECTURE.md |
| Validadores | CODING_STANDARDS.md |
| Testes | ARCHITECTURE.md |
| Decoradores | README_DEV.md |

---

## 🚀 Seu Primeiro Módulo

### Tempo: ~10 minutos

```bash
# 1. Copiar template
cp -r src/modules/users src/modules/posts

# 2. Editar entity, dto, service, resolver
# (Procurar "user", substituir por "post")

# 3. Testar no GraphQL Playground
npm run start:dev

# 4. Executar mutations
mutation {
  createPost(createPostDto: { title: "Hello" }) {
    id
    title
  }
}

# Pronto! 🎉
```

---

## ✅ Checklist

- [ ] Li ARCHITECTURE.md
- [ ] Copiei template de Users
- [ ] Criei Entity com @ObjectType
- [ ] Criei DTO com validadores
- [ ] Implementei Service
- [ ] Criar Resolver
- [ ] Adicionar Module ao app.module.ts
- [ ] Testei no GraphQL Playground
- [ ] Escrevi testes para Service
- [ ] Documentei mudanças

---

## 🎉 Parabéns!

**Você está pronto para começar a desenvolver!**

Lembre-se:
- Siga os padrões
- Teste sempre
- Documente
- Reutilize código

**Boa sorte! 🚀**
