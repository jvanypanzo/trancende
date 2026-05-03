import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards, ForbiddenException } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';

@Resolver(() => User)
export class UsersResolver {
  constructor(private usersService: UsersService) {}

  @Query(() => [User])
  async users(): Promise<User[]> {
    return this.usersService.findAll();
  }

  @Query(() => User, { nullable: true })
  async user(@Args('id') id: string): Promise<User> {
    return this.usersService.findOne(id);
  }

  @Query(() => User, { nullable: true })
  async userByUsername(@Args('username') username: string): Promise<User> {
    return this.usersService.findByUsername(username);
  }

  /** Returns the current authenticated user (with role) */
  @Query(() => User, { nullable: true })
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: User): Promise<User> {
    return this.usersService.findOne(user.id);
  }

  @Query(() => [User])
  @UseGuards(JwtAuthGuard)
  async following(@CurrentUser() user: User): Promise<User[]> {
    return this.usersService.following(user.id);
  }

  /** Admin-only: returns aggregated platform analytics */
  @Query(() => String, { description: 'Admin-only: platform analytics data as JSON' })
  @UseGuards(JwtAuthGuard)
  async analyticsData(@CurrentUser() user: User): Promise<string> {
    const fullUser = await this.usersService.findOne(user.id);
    if (fullUser.role !== 'admin') {
      throw new ForbiddenException('Acesso restrito a administradores');
    }
    const data = await this.usersService.getAnalyticsData();
    return JSON.stringify(data);
  }

  @Mutation(() => User)
  async updateUser(
    @Args('id') id: string,
    @Args('updateUserDto') updateUserDto: UpdateUserDto,
    @CurrentUser() user: User,
  ): Promise<User> {
    return this.usersService.update(id, updateUserDto);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard)
  async followUser(
    @Args('userId') userId: string,
    @CurrentUser() user: User,
  ): Promise<boolean> {
    return this.usersService.followUser(user.id, userId);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard)
  async unfollowUser(
    @Args('userId') userId: string,
    @CurrentUser() user: User,
  ): Promise<boolean> {
    return this.usersService.unfollowUser(user.id, userId);
  }

  @Query(() => Boolean)
  @UseGuards(JwtAuthGuard)
  async isFollowing(
    @Args('userId') userId: string,
    @CurrentUser() user: User,
  ): Promise<boolean> {
    return this.usersService.isFollowing(user.id, userId);
  }
}
