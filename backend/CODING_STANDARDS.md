# Padrões de Código - Backend

Guia de padrões e convenções para manter o código consistente e profissional.

## 📝 Convenções de Nomeação

### Pastas e Arquivos

```
src/modules/[nome-modulo]/
├── entities/
│   └── [nome-modulo].entity.ts          # Singular, .entity
├── dto/
│   ├── create-[nome-modulo].dto.ts      # create-, update-, delete-
│   ├── update-[nome-modulo].dto.ts
│   └── [nome-modulo]-query.dto.ts
├── [nome-modulo].service.ts             # Service
├── [nome-modulo].resolver.ts            # Resolver
├── [nome-modulo].module.ts              # Module
└── [nome-modulo].service.spec.ts        # Testes
```

### Classes e Interfaces

```typescript
// Services - terminam com Service
export class UserService { }

// Resolvers - terminam com Resolver
export class UserResolver { }

// Modules - terminam com Module
export class UserModule { }

// Entities (GraphQL) - terminam com Entity
export class User { }

// DTOs - começam com Create/Update/Delete
export class CreateUserDto { }
export class UpdateUserDto { }
export class DeleteUserDto { }

// Interfaces - começam com I (aqui são raras, preferir types)
export interface IUser { }

// Types - podem ser mais simples
export type UserRole = 'admin' | 'user' | 'guest';
```

### Métodos

```typescript
// Query methods - começa com find/get
findAll()
findOne(id)
findByEmail(email)
getProfile()

// Command methods - começa com create/update/delete/add/remove
create()
update()
delete()
addToPlaylist()
removeFromPlaylist()

// Helper methods
isValid()
calculateTotal()
formatDate()
```

## 🏗️ Estrutura de Módulo

### Entity (GraphQL Type)

```typescript
import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class User {
  @Field()
  id: string;

  @Field()
  email: string;

  @Field({ nullable: true })
  username?: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
```

**Regras:**
- Use `@ObjectType()` para tipos GraphQL
- Use `@Field()` para cada propriedade
- Adicione `{ nullable: true }` para opcionais
- Sempre inclua `createdAt` e `updatedAt`

### DTO (Input para GraphQL)

```typescript
import { InputType, Field } from '@nestjs/graphql';
import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';

@InputType()
export class CreateUserDto {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsString()
  @MinLength(4)
  username: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  bio?: string;
}

@InputType()
export class UpdateUserDto extends PartialType(CreateUserDto) {}
```

**Regras:**
- Use `@InputType()` para tipos de entrada
- Sempre adicione validadores (`@IsEmail()`, `@IsString()`, etc)
- Use `PartialType` para Updates
- Use `@IsOptional()` para campos opcionais

### Service (Lógica de Negócio)

```typescript
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(private databaseService: DatabaseService) {}

  /**
   * Cria um novo utilizador
   * @throws BadRequestException se email já existe
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    // Validar se já existe
    const existing = await this.findByEmail(createUserDto.email);
    if (existing) {
      throw new BadRequestException('Email já está registado');
    }

    // Inserir
    return await this.databaseService.insert('users', {
      ...createUserDto,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async findAll(): Promise<User[]> {
    return await this.databaseService.query('users');
  }

  async findOne(id: string): Promise<User> {
    const user = await this.databaseService.queryOne('users', id);

    if (!user) {
      throw new NotFoundException('Utilizador não encontrado');
    }

    return user;
  }

  async findByEmail(email: string): Promise<User> {
    const users = await this.databaseService.query('users', {
      where: { email },
    });

    return users?.[0];
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    // Verificar que existe
    await this.findOne(id);

    // Atualizar
    return await this.databaseService.update('users', id, {
      ...updateUserDto,
      updatedAt: new Date(),
    });
  }

  async delete(id: string): Promise<boolean> {
    // Verificar que existe
    await this.findOne(id);

    // Eliminar
    return await this.databaseService.delete('users', id);
  }
}
```

**Regras:**
- Toda a lógica de negócio vai em Service
- Sempre valide entrada
- Sempre lance exceções apropriadas
- Use comentários JSDoc para métodos públicos
- Injete dependências via constructor

### Resolver (GraphQL Endpoint)

```typescript
import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { CreateUserDto, UpdateUserDto } from './dto';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { Public } from '@common/decorators/public.decorator';

@Resolver(() => User)
export class UserResolver {
  constructor(private userService: UserService) {}

  @Query(() => [User])
  async users(): Promise<User[]> {
    return this.userService.findAll();
  }

  @Query(() => User, { nullable: true })
  async user(@Args('id') id: string): Promise<User> {
    return this.userService.findOne(id);
  }

  @Public()
  @Mutation(() => User)
  async signup(
    @Args('createUserDto') createUserDto: CreateUserDto,
  ): Promise<User> {
    return this.userService.create(createUserDto);
  }

  @Mutation(() => User)
  async updateUser(
    @Args('id') id: string,
    @Args('updateUserDto') updateUserDto: UpdateUserDto,
    @CurrentUser() user: User,
  ): Promise<User> {
    // Validar autorização
    if (user.id !== id) {
      throw new ForbiddenException('Só pode editar seu próprio perfil');
    }

    return this.userService.update(id, updateUserDto);
  }

  @Mutation(() => Boolean)
  async deleteUser(
    @Args('id') id: string,
    @CurrentUser() user: User,
  ): Promise<boolean> {
    // Validar autorização
    if (user.id !== id) {
      throw new ForbiddenException('Só pode deletar sua própria conta');
    }

    return this.userService.delete(id);
  }
}
```

**Regras:**
- Apenas chame Service
- Apenas trate autorização/autenticação
- Não contains lógica de negócio
- Use decoradores para input validation
- Use `@Public()` para rotas públicas

### Module (Conecta tudo)

```typescript
import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { UserService } from './user.service';
import { UserResolver } from './user.resolver';

@Module({
  imports: [DatabaseModule],
  providers: [UserService, UserResolver],
  exports: [UserService],
})
export class UserModule {}
```

**Regras:**
- Exporte Services que outros módulos precisam
- Importe módulos que precisar
- Sempre inclua providers e exports

## 🛡️ Tratamento de Erros

```typescript
import { BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';

// Para validação
throw new BadRequestException('Email já registado');

// Para recurso não encontrado
throw new NotFoundException('Utilizador não encontrado');

// Para autorização
throw new ForbiddenException('Não tem permissão');

// Para erros internos
throw new InternalServerErrorException('Erro ao processar');

// Com detalhes
throw new BadRequestException({
  statusCode: 400,
  message: 'Validação falhou',
  errors: {
    email: 'Email é obrigatório',
  },
});
```

## 📝 Validadores

```typescript
import {
  IsString,
  IsEmail,
  IsOptional,
  MinLength,
  MaxLength,
  IsEnum,
  IsArray,
  ValidateNested,
  IsDate,
  IsUUID,
} from 'class-validator';

@InputType()
export class ComplexDto {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsString()
  @MinLength(4)
  @MaxLength(50)
  username: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @Field()
  @IsEnum(['user', 'admin', 'guest'])
  role: string;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  tags?: string[];
}
```

## 📦 Importações

```typescript
// Ordenar imports:
// 1. Node modules
// 2. NestJS
// 3. Terceiros
// 4. Locais (common/)
// 5. Locais (módulo atual)

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database/database.service';
import { User } from './entities/user.entity';
```

## 🧪 Testes

```typescript
describe('UserService', () => {
  let service: UserService;
  let databaseService: DatabaseService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: DatabaseService,
          useValue: {
            insert: jest.fn(),
            query: jest.fn(),
            queryOne: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    databaseService = module.get<DatabaseService>(DatabaseService);
  });

  describe('create', () => {
    it('should create a user', async () => {
      const dto = { email: 'test@example.com', username: 'test' };
      const expected = { id: '1', ...dto, createdAt: new Date(), updatedAt: new Date() };

      jest.spyOn(databaseService, 'insert').mockResolvedValue(expected);

      const result = await service.create(dto);

      expect(result).toEqual(expected);
      expect(databaseService.insert).toHaveBeenCalledWith('users', expect.anything());
    });

    it('should throw if email already exists', async () => {
      const dto = { email: 'test@example.com', username: 'test' };

      jest.spyOn(databaseService, 'query').mockResolvedValue([{ id: '1', ...dto }]);

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('findOne', () => {
    it('should return a user', async () => {
      const expected = { id: '1', email: 'test@example.com', username: 'test' };

      jest.spyOn(databaseService, 'queryOne').mockResolvedValue(expected);

      const result = await service.findOne('1');

      expect(result).toEqual(expected);
    });

    it('should throw if user not found', async () => {
      jest.spyOn(databaseService, 'queryOne').mockResolvedValue(null);

      await expect(service.findOne('999')).rejects.toThrow(NotFoundException);
    });
  });
});
```

## 🎨 Formatação

```typescript
// Use Prettier
// Configuração recomendada:
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "all",
  "printWidth": 100,
  "arrowParens": "always"
}

// Na linha de comando:
npm run lint
```

## ✅ Checklist de PR

- [ ] Padrão Entity → DTO → Service → Resolver → Module seguido
- [ ] Sem lógica em Resolver
- [ ] DTOs têm validadores
- [ ] Services têm comentários JSDoc
- [ ] Exports apropriados em Module
- [ ] Tests cobrindo Service
- [ ] Sem dependências hardcoded
- [ ] Sem `any` types
- [ ] Importações ordenadas
- [ ] Sem código comentado
- [ ] Mensagens de erro em Português
- [ ] Sem console.log em prod

## 📚 Referências

- [NestJS Docs](https://docs.nestjs.com)
- [GraphQL Docs](https://graphql.org)
- [class-validator Docs](https://github.com/typestack/class-validator)
