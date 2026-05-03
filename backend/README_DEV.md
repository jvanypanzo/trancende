# Backend - Guia de Desenvolvimento

## 🎯 Arquitetura Limpa e Escalável

Este projeto segue os princípios de **Arquitetura Limpa** com separação clara de responsabilidades e isolamento de camadas.

**Documentação completa**: Ver [ARCHITECTURE.md](./ARCHITECTURE.md)

## 📁 Estrutura do Projeto

```
src/
├── common/                  # Código compartilhado
│   ├── constants/          # Constantes globais
│   ├── decorators/         # Decoradores customizados
│   ├── filters/            # Exception filters
│   ├── guards/             # Guards de autenticação
│   ├── interceptors/       # Interceptadores
│   ├── pipes/              # Validation pipes
│   ├── types/              # Tipos compartilhados
│   └── utils/              # Funções utilitárias
│
├── config/                 # Configurações centralizadas
│   ├── app.config.ts
│   ├── database.config.ts
│   └── jwt.config.ts
│
├── modules/                # Funcionalidades por feature
│   ├── auth/              # Autenticação
│   ├── health/            # Health checks
│   ├── database/          # Serviços de BD
│   ├── users/             # Gestão de utilizadores
│   ├── playlists/         # Gestão de playlists
│   ├── songs/             # Gestão de canções
│   ├── chat/              # Chat em tempo real
│   └── messages/          # Gestão de mensagens
│
├── app.module.ts          # Módulo raiz
└── main.ts                # Ponto de entrada
```

## 🚀 Começar um Novo Módulo

### 1. Criar a estrutura de pastas

```bash
mkdir -p src/modules/[nome]/dto
mkdir -p src/modules/[nome]/entities
```

### 2. Arquivos necessários

#### **Entity** (`entities/[nome].entity.ts`)
```typescript
import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class Product {
  @Field()
  id: string;

  @Field()
  name: string;
}
```

#### **DTO** (`dto/create-[nome].dto.ts`)
```typescript
import { InputType, Field } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@InputType()
export class CreateProductDto {
  @Field()
  @IsString()
  name: string;
}
```

#### **Service** (`[nome].service.ts`)
```typescript
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductsService {
  constructor(private databaseService: DatabaseService) {}

  async create(dto: CreateProductDto): Promise<Product> {
    return this.databaseService.insert('products', dto);
  }

  async findAll(): Promise<Product[]> {
    return this.databaseService.query('products');
  }

  async findOne(id: string): Promise<Product> {
    return this.databaseService.queryOne('products', id);
  }

  async update(id: string, dto: CreateProductDto): Promise<Product> {
    return this.databaseService.update('products', id, dto);
  }

  async delete(id: string): Promise<boolean> {
    return this.databaseService.delete('products', id);
  }
}
```

#### **Resolver** (`[nome].resolver.ts`)
```typescript
import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { ProductsService } from './products.service';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';

@Resolver(() => Product)
export class ProductsResolver {
  constructor(private productsService: ProductsService) {}

  @Query(() => [Product])
  async products(): Promise<Product[]> {
    return this.productsService.findAll();
  }

  @Query(() => Product, { nullable: true })
  async product(@Args('id') id: string): Promise<Product> {
    return this.productsService.findOne(id);
  }

  @Mutation(() => Product)
  async createProduct(
    @Args('createProductDto') createProductDto: CreateProductDto,
  ): Promise<Product> {
    return this.productsService.create(createProductDto);
  }

  @Mutation(() => Product)
  async updateProduct(
    @Args('id') id: string,
    @Args('updateProductDto') updateProductDto: CreateProductDto,
  ): Promise<Product> {
    return this.productsService.update(id, updateProductDto);
  }

  @Mutation(() => Boolean)
  async deleteProduct(@Args('id') id: string): Promise<boolean> {
    return this.productsService.delete(id);
  }
}
```

#### **Module** (`[nome].module.ts`)
```typescript
import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { ProductsService } from './products.service';
import { ProductsResolver } from './products.resolver';

@Module({
  imports: [DatabaseModule],
  providers: [ProductsService, ProductsResolver],
  exports: [ProductsService],
})
export class ProductsModule {}
```

### 3. Registar no `app.module.ts`

```typescript
import { ProductsModule } from './modules/products/products.module';

@Module({
  imports: [
    // ... outros módulos
    ProductsModule,
  ],
})
export class AppModule {}
```

## 📝 Usar Decoradores Customizados

### `@Public()` - Rotas públicas
```typescript
import { Public } from '@common/decorators/public.decorator';

@Public()
@Query(() => String)
async publicData(): Promise<string> {
  return 'dados públicos';
}
```

### `@CurrentUser()` - Usar utilizador autenticado
```typescript
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { User } from '@common/types';

@Query(() => String)
async myData(@CurrentUser() user: User): Promise<string> {
  return `Hello ${user.email}`;
}
```

## 🔐 Autenticação

### Fluxo de Login
```typescript
// 1. Login
mutation {
  login(loginDto: { email: "user@example.com", password: "password" }) {
    access_token
    user_id
    email
  }
}

// 2. Usar token (header)
Authorization: Bearer <access_token>

// 3. Fazer queries autenticadas
@Query()
async myProfile(@CurrentUser() user: User) {
  // ...
}
```

## 💾 Base de Dados

### DatabaseService - Métodos disponíveis

```typescript
// Query
await this.databaseService.query(table, filters);

// Query um
await this.databaseService.queryOne(table, id);

// Insert
await this.databaseService.insert(table, data);

// Update
await this.databaseService.update(table, id, data);

// Delete
await this.databaseService.delete(table, id);

// Relações
await this.databaseService.addRelation(table, id, relationTable, relationId);
await this.databaseService.removeRelation(table, id, relationTable, relationId);
```

## 📚 Padrões de Código

### ✅ BOM

```typescript
// 1. Service com lógica de negócio
@Injectable()
export class UserService {
  async create(dto: CreateUserDto): Promise<User> {
    // Validações, transformações...
    return this.databaseService.insert('users', dto);
  }
}

// 2. Resolver apenas expõe dados
@Resolver()
export class UserResolver {
  @Mutation(() => User)
  async createUser(@Args('dto') dto: CreateUserDto): Promise<User> {
    return this.userService.create(dto);
  }
}

// 3. Tipos compartilhados
export interface User {
  id: string;
  email: string;
}
```

### ❌ RUIM

```typescript
// Lógica em Resolver
@Query()
async users() {
  const data = await supabase.from('users').select();
  return data.map(user => ({ ...user, name: user.first_name }));
}

// Dependências hardcoded
const db = new DatabaseService();

// Misturar responsabilidades
return res.status(200).json(data);
```

## 🧪 Testes

### Teste de Service
```typescript
describe('ProductsService', () => {
  let service: ProductsService;
  let databaseService: DatabaseService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: DatabaseService,
          useValue: {
            query: jest.fn(),
            insert: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    databaseService = module.get<DatabaseService>(DatabaseService);
  });

  it('should create a product', async () => {
    const dto = { name: 'Test Product' };
    jest.spyOn(databaseService, 'insert').mockResolvedValue({ id: '1', ...dto });

    const result = await service.create(dto);

    expect(result).toEqual({ id: '1', ...dto });
  });
});
```

## 🔄 Fluxo de Desenvolvimento

1. **Criar estrutura de pastas** para o novo módulo
2. **Definir Entity** (GraphQL `@ObjectType`)
3. **Criar DTO** com validadores (`@InputType`)
4. **Implementar Service** com lógica de negócio
5. **Criar Resolver** para expor dados via GraphQL
6. **Criar Module** e registar providers
7. **Testar** com testes unitários
8. **Adicionar ao app.module.ts**

## 🎯 Checklist para PR

- [ ] Novos módulos seguem padrão (Entity → DTO → Service → Resolver → Module)
- [ ] Lógica está em Service, não em Resolver
- [ ] DTOs têm validadores (`@IsEmail()`, `@IsString()`, etc)
- [ ] Erros são tratados com `try/catch` ou `throws`
- [ ] Código é testado (pelo menos Service)
- [ ] Documentação é atualizada
- [ ] Sem dependências hardcoded (tudo é injetado)
- [ ] Sem lógica GraphQL-específica em Services

## 📦 Dependências Principais

- **NestJS** - Framework
- **GraphQL + Apollo** - API
- **Supabase** - Base de dados
- **JWT** - Autenticação
- **Passport** - Estratégias de autenticação
- **class-validator** - Validação de DTOs
- **Socket.io** - WebSocket para Chat

## 🚀 Deploy

```bash
# Build
npm run build

# Start production
npm run start:prod
```

## 📞 Suporte

Para dúvidas sobre arquitetura, ver [ARCHITECTURE.md](./ARCHITECTURE.md)
