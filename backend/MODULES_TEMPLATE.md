# Template Rápido - Novo Módulo

Use este template para criar um novo módulo rapidamente. Substitua `[NomeModulo]` pelo nome do seu módulo.

## Passo 1: Criar estrutura

```bash
mkdir -p src/modules/[nome-modulo]/dto
mkdir -p src/modules/[nome-modulo]/entities
```

## Passo 2: Criar Entity

**Arquivo:** `src/modules/[nome-modulo]/entities/[nome-modulo].entity.ts`

```typescript
import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class NomeModulo {
  @Field()
  id: string;

  @Field()
  name: string;

  @Field({ nullable: true })
  description?: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
```

## Passo 3: Criar DTO

**Arquivo:** `src/modules/[nome-modulo]/dto/create-[nome-modulo].dto.ts`

```typescript
import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsOptional } from 'class-validator';

@InputType()
export class CreateNomeModuloDto {
  @Field()
  @IsString()
  name: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;
}
```

**Arquivo:** `src/modules/[nome-modulo]/dto/update-[nome-modulo].dto.ts`

```typescript
import { InputType, PartialType } from '@nestjs/graphql';
import { CreateNomeModuloDto } from './create-[nome-modulo].dto';

@InputType()
export class UpdateNomeModuloDto extends PartialType(CreateNomeModuloDto) {}
```

## Passo 4: Criar Service

**Arquivo:** `src/modules/[nome-modulo]/[nome-modulo].service.ts`

```typescript
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { NomeModulo } from './entities/[nome-modulo].entity';
import { CreateNomeModuloDto } from './dto/create-[nome-modulo].dto';
import { UpdateNomeModuloDto } from './dto/update-[nome-modulo].dto';

@Injectable()
export class NomeModuloService {
  constructor(private databaseService: DatabaseService) {}

  async create(createDto: CreateNomeModuloDto): Promise<NomeModulo> {
    return await this.databaseService.insert('[tabela-nome]', createDto);
  }

  async findAll(): Promise<NomeModulo[]> {
    return await this.databaseService.query('[tabela-nome]');
  }

  async findOne(id: string): Promise<NomeModulo> {
    const item = await this.databaseService.queryOne('[tabela-nome]', id);
    if (!item) {
      throw new NotFoundException('Item não encontrado');
    }
    return item;
  }

  async update(id: string, updateDto: UpdateNomeModuloDto): Promise<NomeModulo> {
    await this.findOne(id);
    return await this.databaseService.update('[tabela-nome]', id, updateDto);
  }

  async delete(id: string): Promise<boolean> {
    await this.findOne(id);
    return await this.databaseService.delete('[tabela-nome]', id);
  }
}
```

## Passo 5: Criar Resolver

**Arquivo:** `src/modules/[nome-modulo]/[nome-modulo].resolver.ts`

```typescript
import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { NomeModuloService } from './[nome-modulo].service';
import { NomeModulo } from './entities/[nome-modulo].entity';
import { CreateNomeModuloDto } from './dto/create-[nome-modulo].dto';
import { UpdateNomeModuloDto } from './dto/update-[nome-modulo].dto';

@Resolver(() => NomeModulo)
export class NomeModuloResolver {
  constructor(private service: NomeModuloService) {}

  @Query(() => [NomeModulo])
  async items(): Promise<NomeModulo[]> {
    return this.service.findAll();
  }

  @Query(() => NomeModulo, { nullable: true })
  async item(@Args('id') id: string): Promise<NomeModulo> {
    return this.service.findOne(id);
  }

  @Mutation(() => NomeModulo)
  async createItem(
    @Args('createDto') createDto: CreateNomeModuloDto,
  ): Promise<NomeModulo> {
    return this.service.create(createDto);
  }

  @Mutation(() => NomeModulo)
  async updateItem(
    @Args('id') id: string,
    @Args('updateDto') updateDto: UpdateNomeModuloDto,
  ): Promise<NomeModulo> {
    return this.service.update(id, updateDto);
  }

  @Mutation(() => Boolean)
  async deleteItem(@Args('id') id: string): Promise<boolean> {
    return this.service.delete(id);
  }
}
```

## Passo 6: Criar Module

**Arquivo:** `src/modules/[nome-modulo]/[nome-modulo].module.ts`

```typescript
import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { NomeModuloService } from './[nome-modulo].service';
import { NomeModuloResolver } from './[nome-modulo].resolver';

@Module({
  imports: [DatabaseModule],
  providers: [NomeModuloService, NomeModuloResolver],
  exports: [NomeModuloService],
})
export class NomeModuloModule {}
```

## Passo 7: Registar no App Module

Adicionar ao `src/app.module.ts`:

```typescript
import { NomeModuloModule } from './modules/[nome-modulo]/[nome-modulo].module';

@Module({
  imports: [
    // ... outros módulos
    NomeModuloModule,
  ],
})
export class AppModule {}
```

## Passo 8: Testar

**Arquivo:** `src/modules/[nome-modulo]/[nome-modulo].service.spec.ts`

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { NomeModuloService } from './[nome-modulo].service';
import { DatabaseService } from '../database/database.service';

describe('NomeModuloService', () => {
  let service: NomeModuloService;
  let databaseService: DatabaseService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NomeModuloService,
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

    service = module.get<NomeModuloService>(NomeModuloService);
    databaseService = module.get<DatabaseService>(DatabaseService);
  });

  describe('create', () => {
    it('should create an item', async () => {
      const dto = { name: 'Test Item' };
      const expected = { id: '1', ...dto, createdAt: new Date(), updatedAt: new Date() };

      jest.spyOn(databaseService, 'insert').mockResolvedValue(expected);

      const result = await service.create(dto);

      expect(result).toEqual(expected);
    });
  });

  describe('findAll', () => {
    it('should return an array of items', async () => {
      const expected = [{ id: '1', name: 'Item 1' }];

      jest.spyOn(databaseService, 'query').mockResolvedValue(expected);

      const result = await service.findAll();

      expect(result).toEqual(expected);
    });
  });

  describe('findOne', () => {
    it('should return a single item', async () => {
      const expected = { id: '1', name: 'Item 1' };

      jest.spyOn(databaseService, 'queryOne').mockResolvedValue(expected);

      const result = await service.findOne('1');

      expect(result).toEqual(expected);
    });

    it('should throw if item not found', async () => {
      jest.spyOn(databaseService, 'queryOne').mockResolvedValue(null);

      await expect(service.findOne('999')).rejects.toThrow('Item não encontrado');
    });
  });
});
```

## Checklist Final

- [ ] Pasta `src/modules/[nome-modulo]` criada
- [ ] Entity criado com `@ObjectType()`
- [ ] DTOs criados com validadores
- [ ] Service implementado com CRUD
- [ ] Resolver criado com Query e Mutations
- [ ] Module criado e exporta Service
- [ ] Module registado em `app.module.ts`
- [ ] Ao menos 1 teste de Service
- [ ] Sem erros de importação
- [ ] Sem lógica no Resolver
- [ ] Documentação básica adicionada

## Próximos Passos

1. Implementar métodos específicos do módulo
2. Adicionar validações customizadas nos DTOs
3. Criar testes de Resolver (Query/Mutations)
4. Adicionar documentação no GraphQL (descrições)
5. Implementar autorização se necessário
