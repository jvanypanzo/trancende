"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
let UsersService = class UsersService {
    constructor(databaseService) {
        this.databaseService = databaseService;
    }
    async findAll() {
        try {
            const client = this.databaseService.getClient();
            const { data, error } = await client
                .from('users')
                .select('id, email, username, display_name, avatar_url, role, created_at, updated_at');
            if (error) {
                console.error('[UsersService] findAll error:', error.message);
                return [];
            }
            return (data || []).map((p) => this.mapProfileToUser(p));
        }
        catch (err) {
            console.error('[UsersService] findAll exception:', err.message);
            return [];
        }
    }
    async findOne(id) {
        const client = this.databaseService.getClient();
        const { data, error } = await client
            .from('users')
            .select('id, email, username, display_name, avatar_url, role, created_at, updated_at')
            .eq('id', id)
            .single();
        if (error || !data)
            throw new common_1.NotFoundException('Utilizador não encontrado');
        return this.mapProfileToUser(data);
    }
    async update(id, updateUserDto) {
        await this.findOne(id);
        const profileUpdate = {
            display_name: updateUserDto.username || undefined,
            avatar_url: updateUserDto.avatar || undefined,
        };
        const updated = await this.databaseService.update('profiles', id, profileUpdate);
        return this.mapProfileToUser(updated);
    }
    async delete(id) {
        await this.findOne(id);
        throw new common_1.BadRequestException('Use Supabase Auth para deletar um utilizador');
    }
    async findByUsername(username) {
        const client = this.databaseService.getClient();
        const { data, error } = await client
            .from('users')
            .select('id, email, username, display_name, avatar_url, role, created_at, updated_at')
            .eq('username', username)
            .single();
        if (error || !data)
            throw new common_1.NotFoundException('Utilizador não encontrado');
        return this.mapProfileToUser(data);
    }
    async following(userId) {
        const client = this.databaseService.getClient();
        const { data: follows, error: followErr } = await client
            .from('user_follows')
            .select('following_id')
            .eq('follower_id', userId);
        if (followErr)
            throw new Error(`Error fetching follows: ${followErr.message}`);
        if (!follows || follows.length === 0)
            return [];
        const ids = follows.map((f) => f.following_id);
        const { data: users, error: usersErr } = await client
            .from('users')
            .select('id, email, username, display_name, avatar_url, created_at, updated_at')
            .in('id', ids);
        if (usersErr)
            throw new Error(`Error fetching following users: ${usersErr.message}`);
        return (users || []).map(this.mapProfileToUser);
    }
    mapProfileToUser(profile) {
        if (!profile)
            return null;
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
    async followUser(followerId, followingId) {
        if (followerId === followingId) {
            throw new common_1.BadRequestException('Não podes seguir-te a ti mesmo');
        }
        const client = this.databaseService.getClient();
        try {
            const { data: existing, error: checkError } = await client
                .from('user_follows')
                .select('follower_id, following_id')
                .eq('follower_id', followerId)
                .eq('following_id', followingId);
            if (checkError) {
                console.error('[UsersService] followUser check error:', checkError);
                throw new common_1.BadRequestException('Erro ao verificar seguimento: ' + checkError.message);
            }
            if (existing && existing.length > 0) {
                return true;
            }
            const { error: insertError } = await client
                .from('user_follows')
                .insert({
                follower_id: followerId,
                following_id: followingId,
            });
            if (insertError) {
                console.error('[UsersService] followUser insert error:', insertError);
                throw new common_1.BadRequestException('Erro ao seguir utilizador: ' + insertError.message);
            }
            return true;
        }
        catch (error) {
            console.error('[UsersService] followUser exception:', error);
            throw new common_1.BadRequestException(error.message || 'Erro ao seguir utilizador');
        }
    }
    async unfollowUser(followerId, followingId) {
        const client = this.databaseService.getClient();
        try {
            const { error } = await client
                .from('user_follows')
                .delete()
                .eq('follower_id', followerId)
                .eq('following_id', followingId);
            if (error) {
                console.error('[UsersService] unfollowUser error:', error);
                throw new common_1.BadRequestException('Erro ao deixar de seguir: ' + error.message);
            }
            return true;
        }
        catch (error) {
            console.error('[UsersService] unfollowUser exception:', error);
            throw new common_1.BadRequestException(error.message || 'Erro ao deixar de seguir utilizador');
        }
    }
    async isFollowing(followerId, followingId) {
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
        }
        catch (error) {
            console.error('[UsersService] isFollowing exception:', error);
            return false;
        }
    }
    async getAnalyticsData() {
        const client = this.databaseService.getClient();
        const [usersResult, playlistsResult, songsResult, followsResult, recentUsersResult] = await Promise.allSettled([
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
        const totalUsers = usersResult.status === 'fulfilled' ? (usersResult.value.count ?? 0) : 0;
        const totalPlaylists = playlistsResult.status === 'fulfilled' ? (playlistsResult.value.count ?? 0) : 0;
        const totalSongs = songsResult.status === 'fulfilled' ? (songsResult.value.count ?? 0) : 0;
        const totalFollows = followsResult.status === 'fulfilled' ? (followsResult.value.count ?? 0) : 0;
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        const allUsers = usersResult.status === 'fulfilled' ? (usersResult.value.data ?? []) : [];
        const newUsersThisWeek = allUsers.filter((u) => new Date(u.created_at) >= oneWeekAgo).length;
        const weeklyData = [0, 0, 0, 0];
        allUsers.forEach((u) => {
            const createdAt = new Date(u.created_at);
            const daysAgo = Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
            if (daysAgo < 7)
                weeklyData[3]++;
            else if (daysAgo < 14)
                weeklyData[2]++;
            else if (daysAgo < 21)
                weeklyData[1]++;
            else if (daysAgo < 28)
                weeklyData[0]++;
        });
        const recentUsers = recentUsersResult.status === 'fulfilled'
            ? (recentUsersResult.value.data ?? []).map((u) => ({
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
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], UsersService);
//# sourceMappingURL=users.service.js.map