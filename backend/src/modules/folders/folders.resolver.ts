import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { FoldersService } from './folders.service';
import { Folder } from './entities/folder.entity';
import { CreateFolderDto, UpdateFolderDto, AddPlaylistToFolderDto } from './dto/create-folder.dto';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { CurrentUser } from '@common/decorators/current-user.decorator';

@Resolver(() => Folder)
@UseGuards(JwtAuthGuard)
export class FoldersResolver {
  constructor(private foldersService: FoldersService) {}

  @Query(() => [Folder])
  async myFolders(@CurrentUser() user: any): Promise<Folder[]> {
    return this.foldersService.findAll(user.id);
  }

  @Query(() => Folder, { nullable: true })
  async folder(@Args('id') id: string): Promise<Folder | null> {
    return this.foldersService.findOne(id);
  }

  @Query(() => [Folder])
  async foldersByParent(@Args('parentFolderId') parentFolderId: string): Promise<Folder[]> {
    return this.foldersService.findByParent(parentFolderId);
  }

  @Mutation(() => Folder)
  async createFolder(
    @CurrentUser() user: any,
    @Args('input') input: CreateFolderDto,
  ): Promise<Folder> {
    return this.foldersService.create(user.id, input);
  }

  @Mutation(() => Folder)
  async updateFolder(
    @Args('id') id: string,
    @Args('input') input: UpdateFolderDto,
  ): Promise<Folder> {
    return this.foldersService.update(id, input);
  }

  @Mutation(() => Boolean)
  async deleteFolder(@Args('id') id: string): Promise<boolean> {
    return this.foldersService.delete(id);
  }

  @Mutation(() => Boolean)
  async addPlaylistToFolder(
    @Args('folderId') folderId: string,
    @Args('input') input: AddPlaylistToFolderDto,
  ): Promise<boolean> {
    await this.foldersService.addPlaylistToFolder(folderId, input);
    return true;
  }

  @Mutation(() => Boolean)
  async removePlaylistFromFolder(
    @Args('folderId') folderId: string,
    @Args('playlistId') playlistId: string,
  ): Promise<boolean> {
    return this.foldersService.removePlaylistFromFolder(folderId, playlistId);
  }
}
