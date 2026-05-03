# Arquitetura Limpa - Guia de Projeto Backend

## Estrutura do Projeto

```
src/
├── common/                          # Código compartilhado em toda aplicação
│   ├── constants/                   # Constantes globais (erros, mensagens, etc)
│   ├── decorators/                  # Decoradores customizados (@Public, @CurrentUser)
│   ├── filters/                     # Global exception filters
│   ├── guards/                      # Guards de autenticação e rotas
│   ├── interceptors/                # Interceptores (logging, transformação de resposta)
│   ├── pipes/                       # Validation pipes
│   ├── types/                       # Tipos TypeScript compartilhados
│   └── utils/                       # Funções utilitárias
│
├── config/                          # Configuração centralizada
│   ├── app.config.ts               # Config da aplicação
│   ├── database.config.ts          # Config do banco dados
│   ├── jwt.config.ts               # Config JWT
│   └── [...]                       # Outras configurações
│
├── modules/                         # Funcionalidades organizadas por feature
│   ├── auth/                        # Autenticação
│   │   ├── auth.module.ts          # Módulo principal
│   │   ├── auth.service.ts         # Lógica de negócio
│   │   ├── auth.resolver.ts        # GraphQL resolver
│   │   ├── strategies/             # Passport strategies
│   │   └── dto/                    # Data Transfer Objects
│   │
│   ├── health/                      # Health checks
│   │   ├── health.module.ts
│   │   ├── health.service.ts
│   │   ├── health.resolver.ts
│   │   └── dto/
│   │
│   ├── database/                    # Serviços de base de dados
│   │   ├── database.module.ts
│   │   ├── database.service.ts
│   │   ├── database.resolver.ts
│   │   └── types/
│   │
│   ├── users/                       # Gestão de utilizadores
│   │   ├── users.module.ts
│   │   ├── users.service.ts
│   │   ├── users.resolver.ts
│   │   ├── entities/               # Entidades GraphQL
│   │   └── dto/                    # DTOs (CreateUserDto, UpdateUserDto)
│   │
│   ├── playlists/                  # Gestão de playlists
│   │   ├── playlists.module.ts
│   │   ├── playlists.service.ts
│   │   ├── playlists.resolver.ts
│   │   ├── entities/
│   │   └── dto/
│   │
│   ├── songs/                      # Gestão de canções
│   │   ├── songs.module.ts
│   │   ├── songs.service.ts
│   │   ├── songs.resolver.ts
│   │   ├── entities/
│   │   └── dto/
│   │
│   ├── chat/                       # Chat em tempo real
│   │   ├── chat.module.ts
│   │   ├── chat.service.ts
│   │   ├── chat.gateway.ts         # WebSocket gateway
│   │   ├── entities/
│   │   └── dto/
│   │
│   └── messages/                   # Mensagens
│       ├── messages.module.ts
│       ├── messages.service.ts
│       ├── messages.resolver.ts
│       ├── entities/
│       └── dto/
│
├── app.module.ts                    # Módulo raiz
└── main.ts                          # Ponto de entrada
```

## Princípios de Arquitetura Limpa

### 1. **Separação de Responsabilidades**
- **Service**: Contém toda a lógica de negócio
- **Resolver/Controller**: Só trata de entrada/saída de dados
- **DTO**: Define a forma dos dados que entram/saem
- **Entity**: Representa a estrutura dos dados no GraphQL

### 2. **Dependência Injectável**
```typescript
// ✅ BOM
@Injectable()
export class UserService {
  constructor(private databaseService: DatabaseService) {}
}

// ❌ RUIM
export class UserService {
  private database = new DatabaseService();
}
```

### 3. **Isolamento de Camadas**
- Não chamar Resolvers diretamente em Services
- Services não dependem de Controllers/Resolvers
- Cada módulo é independente e reutilizável

## Padrões de Código

### Criar um novo módulo (ex: Products)

#### 1. **Entity** - Representa dados no GraphQL
```typescript
// src/modules/products/entities/product.entity.ts
import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class Product {
  @Field()
  id: string;

  @Field()
  name: string;

  @Field()
  price: number;
}
```

#### 2. **DTO** - Validação de entrada
```typescript
// src/modules/products/dto/create-product.dto.ts
import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsNumber, IsOptional } from 'class-validator';

@InputType()
export class CreateProductDto {
  @Field()
  @IsString()
  name: string;

  @Field()
  @IsNumber()
  price: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;
}
```

#### 3. **Service** - Lógica de negócio
```typescript
// src/modules/products/products.service.ts
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateProductDto } from './dto/create-product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(private databaseService: DatabaseService) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    // Lógica de negócio aqui
    return this.databaseService.query('products', createProductDto);
  }

  async findAll(): Promise<Product[]> {
    return this.databaseService.query('products');
  }

  async findOne(id: string): Promise<Product> {
    return this.databaseService.queryOne('products', id);
  }

  async update(id: string, updateProductDto: CreateProductDto): Promise<Product> {
    return this.databaseService.update('products', id, updateProductDto);
  }

  async delete(id: string): Promise<boolean> {
    return this.databaseService.delete('products', id);
  }
}
```

#### 4. **Resolver** - Expõe dados via GraphQL
```typescript
// src/modules/products/products.resolver.ts
import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { ProductsService } from './products.service';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { User } from '@common/types';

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
    @CurrentUser() user: User,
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

#### 5. **Module** - Conecta tudo
```typescript
// src/modules/products/products.module.ts
import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { ProductsService } from './products.service';
import { ProductsResolver } from './products.resolver';

@Module({
  imports: [DatabaseModule],
  providers: [ProductsService, ProductsResolver],
  exports: [ProductsService], // Exporte se outras features precisarem
})
export class ProductsModule {}
```

## Boas Práticas

### ✅ Faça

1. **Centralize a lógica de negócio em Services**
   ```typescript
   // Services contêm toda a lógica
   async createUser(dto: CreateUserDto) {
     // Validações, transformações, regras de negócio
     // Chamadas ao banco de dados
   }
   ```

2. **Use DTOs para validação**
   ```typescript
   // Validação declarativa
   @Field()
   @IsEmail()
   email: string;
   ```

3. **Injete dependências**
   ```typescript
   constructor(
     private service1: Service1,
     private service2: Service2,
   ) {}
   ```

4. **Use decoradores customizados**
   ```typescript
   @CurrentUser() user: User
   @Public() // Para rotas públicas
   ```

5. **Trate erros globalmente**
   ```typescript
   // Filters globais capturam exceções
   throw new BadRequestException('Mensagem de erro');
   ```

### ❌ Não Faça

1. **Lógica em Resolvers**
   ```typescript
   // ❌ RUIM
   @Query()
   async users() {
     const data = await db.query('SELECT * FROM users');
     return data.map(/* transformações */);
   }
   ```

2. **Dependências hardcoded**
   ```typescript
   // ❌ RUIM
   const db = new DatabaseService();
   ```

3. **Chamadas ao banco direto em Resolvers**
   ```typescript
   // ❌ RUIM
   @Query()
   async user(@Args('id') id: string) {
     return await supabase.from('users').select().eq('id', id);
   }
   ```

4. **Misturar responsabilidades**
   ```typescript
   // ❌ RUIM - Service com lógica de HTTP
   return res.status(200).json(data);
   ```

## Fluxo de Dados

```
GraphQL Query/Mutation
    ↓
Resolver (valida args via decoradores)
    ↓
Service (executa lógica de negócio)
    ↓
DatabaseService (acessa dados)
    ↓
Supabase
```

## Escalabilidade Futura

Quando o projeto crescer:

1. **Use Repository Pattern**
   ```typescript
   // Para abstrair a lógica de base de dados
   interface IUserRepository {
     create(dto): Promise<User>;
     findById(id): Promise<User>;
   }
   ```

2. **Adicione Use Cases (SOLID)**
   ```typescript
   // Para lógica complexa isolada por caso de uso
   CreateUserUseCase
   DeleteUserUseCase
   ```

3. **Crie adapters e interfaces**
   ```typescript
   // Para permitir múltiplas implementações
   DatabaseAdapter
   CacheAdapter
   EmailAdapter
   ```

4. **Use Event-Driven Architecture**
   ```typescript
   // Desacopla módulos
   UserCreatedEvent
   PlaylistUpdatedEvent
   ```

## Checklist para Novos Módulos

- [ ] Criar pasta em `src/modules/`
- [ ] Criar subpastas: `dto/`, `entities/`
- [ ] Criar Entity com `@ObjectType()`
- [ ] Criar DTO com `@InputType()` e validadores
- [ ] Criar Service com lógica de negócio
- [ ] Criar Resolver com `@Query()` e `@Mutation()`
- [ ] Criar Module e registrar providers/imports
- [ ] Adicionar Module ao `app.module.ts`
- [ ] Adicionar testes unitários para Service
- [ ] Documentar endpoints no GraphQL schema
