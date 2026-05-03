import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private databaseService: DatabaseService) {}

  /**
   * Obtém todos os utilizadores (profiles)
   */
  async findAll(): Promise<User[]> {
    try {
      const client = this.databaseService.getClient();
      const { data, error } = await client
        .from('users')
        .select('id, email, username, display_name, avatar_url, role, created_at, updated_at');
      if (error) {
        console.error('[UsersService] findAll error:', error.message);
        return [];
      }
      return (data || []).map((p: any) => this.mapProfileToUser(p));
    } catch (err: any) {
      console.error('[UsersService] findAll exception:', err.message);
      return [];
    }
  }

  /**
   * Obtém um utilizador por ID
   */
  async findOne(id: string): Promise<User> {
    const client = this.databaseService.getClient();
    const { data, error } = await client
      .from('users')
      .select('id, email, username, display_name, avatar_url, role, created_at, updated_at')
      .eq('id', id)
      .single();
    if (error || !data) throw new NotFoundException('Utilizador não encontrado');
    return this.mapProfileToUser(data);
  }

  /**
   * Atualiza um utilizador (profile)
   */
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    // Verificar se existe
    await this.findOne(id);

    // Mapear UpdateUserDto para profile fields
    const profileUpdate = {
      display_name: updateUserDto.username || undefined,
      avatar_url: updateUserDto.avatar || undefined,
    };

    const updated = await this.databaseService.update(
      'profiles',
      id,
      profileUpdate,
    );

    return this.mapProfileToUser(updated);
  }

  /**
   * Elimina um utilizador (não implementado - usar auth para deletar)
   */
  async delete(id: string): Promise<boolean> {
    // Nota: Deletar em auth.users fará cascade delete em profiles
    await this.findOne(id);
    throw new BadRequestException(
      'Use Supabase Auth para deletar um utilizador',
    );
  }

  /**
   * Encontra utilizador por username
   */
  async findByUsername(username: string): Promise<User> {
    const client = this.databaseService.getClient();
    const { data, error } = await client
      .from('users')
      .select('id, email, username, display_name, avatar_url, role, created_at, updated_at')
      .eq('username', username)
      .single();
    if (error || !data) throw new NotFoundException('Utilizador não encontrado');
    return this.mapProfileToUser(data);
  }

  /**
   * Obtém os utilizadores que o utilizador atual segue
   */
  async following(userId: string): Promise<User[]> {
    const client = this.databaseService.getClient();

    // Step 1: get the IDs of users being followed
    const { data: follows, error: followErr } = await client
      .from('user_follows')
      .select('following_id')
      .eq('follower_id', userId);

    if (followErr) throw new Error(`Error fetching follows: ${followErr.message}`);
    if (!follows || follows.length === 0) return [];

    const ids = follows.map((f: any) => f.following_id);

    // Step 2: get the user records for those IDs
    const { data: users, error: usersErr } = await client
      .from('users')
      .select('id, email, username, display_name, avatar_url, created_at, updated_at')
      .in('id', ids);

    if (usersErr) throw new Error(`Error fetching following users: ${usersErr.message}`);
    return (users || []).map(this.mapProfileToUser);
  }

  /**
   * Mapeia profile do banco para User entity
   */
  private mapProfileToUser(profile: any): User {
    if (!profile) return null as any;
    return {
      id: profile.id,
      email: profile.email,
      username: profile.username,
      avatar: profile.avatar_url,
      role: profile.role || 'user',
      createdAt: new Date(profile.created_at),
      updatedAt: new Date(profile.updated_at),
    };
  }

  /**
   * Segue um utilizador
   */
  async followUser(followerId: string, followingId: string): Promise<boolean> {
    if (followerId === followingId) {
      throw new BadRequestException('Não podes seguir-te a ti mesmo');
    }

    const client = this.databaseService.getClient();

    try {
      // Verifica se já segue
      const { data: existing, error: checkError } = await client
        .from('user_follows')
        .select('follower_id, following_id')
        .eq('follower_id', followerId)
        .eq('following_id', followingId);

      if (checkError) {
        console.error('[UsersService] followUser check error:', checkError);
        throw new BadRequestException('Erro ao verificar seguimento: ' + checkError.message);
      }

      if (existing && existing.length > 0) {
        return true; // Já segue
      }

      // Adiciona o seguimento
      const { error: insertError } = await client
        .from('user_follows')
        .insert({
          follower_id: followerId,
          following_id: followingId,
        });

      if (insertError) {
        console.error('[UsersService] followUser insert error:', insertError);
        throw new BadRequestException('Erro ao seguir utilizador: ' + insertError.message);
      }

      return true;
    } catch (error: any) {
      console.error('[UsersService] followUser exception:', error);
      throw new BadRequestException(
        error.message || 'Erro ao seguir utilizador'
      );
    }
  }

  /**
   * Para de seguir um utilizador
   */
  async unfollowUser(followerId: string, followingId: string): Promise<boolean> {
    const client = this.databaseService.getClient();

    try {
      const { error } = await client
        .from('user_follows')
        .delete()
        .eq('follower_id', followerId)
        .eq('following_id', followingId);

      if (error) {
        console.error('[UsersService] unfollowUser error:', error);
        throw new BadRequestException('Erro ao deixar de seguir: ' + error.message);
      }

      return true;
    } catch (error: any) {
      console.error('[UsersService] unfollowUser exception:', error);
      throw new BadRequestException(
        error.message || 'Erro ao deixar de seguir utilizador'
      );
    }
  }

  /**
   * Verifica se segue um utilizador
   */
  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const client = this.databaseService.getClient();

    try {
      const { data, error } = await client
        .from('user_follows')
        .select('follower_id, following_id')
        .eq('follower_id', followerId)
        .eq('following_id', followingId);

      if (error) {
        console.error('[UsersService] isFollowing error:', error);
        return false;
      }

      return data && data.length > 0;
    } catch (error: any) {
      console.error('[UsersService] isFollowing exception:', error);
      return false;
    }
  }
  /**
   * Get analytics data for the admin dashboard
   */
  async getAnalyticsData(): Promise<any> {
    const client = this.databaseService.getClient();

    // Run all queries in parallel for performance
    const [usersResult, playlistsResult, songsResult, followsResult, recentUsersResult] =
      await Promise.allSettled([
        client.from('users').select('id, email, username, avatar_url, role, created_at', { count: 'exact' }),
        client.from('playlists').select('id', { count: 'exact' }),
        client.from('songs').select('id', { count: 'exact' }),
        client.from('user_follows').select('follower_id', { count: 'exact' }),
        client
          .from('users')
          .select('id, email, username, avatar_url, role, created_at')
          .order('created_at', { ascending: false })
          .limit(10),
      ]);

    const totalUsers =
      usersResult.status === 'fulfilled' ? (usersResult.value.count ?? 0) : 0;
    const totalPlaylists =
      playlistsResult.status === 'fulfilled' ? (playlistsResult.value.count ?? 0) : 0;
    const totalSongs =
      songsResult.status === 'fulfilled' ? (songsResult.value.count ?? 0) : 0;
    const totalFollows =
      followsResult.status === 'fulfilled' ? (followsResult.value.count ?? 0) : 0;

    // Calculate new users in the last 7 days
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const allUsers =
      usersResult.status === 'fulfilled' ? (usersResult.value.data ?? []) : [];
    const newUsersThisWeek = allUsers.filter(
      (u: any) => new Date(u.created_at) >= oneWeekAgo,
    ).length;

    // Weekly growth data (last 4 weeks)
    const weeklyData = [0, 0, 0, 0];
    allUsers.forEach((u: any) => {
      const createdAt = new Date(u.created_at);
      const daysAgo = Math.floor(
        (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24),
      );
      if (daysAgo < 7) weeklyData[3]++;
      else if (daysAgo < 14) weeklyData[2]++;
      else if (daysAgo < 21) weeklyData[1]++;
      else if (daysAgo < 28) weeklyData[0]++;
    });

    const recentUsers =
      recentUsersResult.status === 'fulfilled'
        ? (recentUsersResult.value.data ?? []).map((u: any) => ({
            id: u.id,
            email: u.email,
            username: u.username || u.email.split('@')[0],
            avatar: u.avatar_url,
            role: u.role || 'user',
            createdAt: u.created_at,
          }))
        : [];

    return {
      totalUsers,
      totalPlaylists,
      totalSongs,
      totalFollows,
      newUsersThisWeek,
      weeklyGrowth: weeklyData,
      recentUsers,
    };
  }
}
