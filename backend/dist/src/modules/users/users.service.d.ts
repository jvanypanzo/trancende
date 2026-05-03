import { DatabaseService } from '../database/database.service';
import { User } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersService {
    private databaseService;
    constructor(databaseService: DatabaseService);
    findAll(): Promise<User[]>;
    findOne(id: string): Promise<User>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<User>;
    delete(id: string): Promise<boolean>;
    findByUsername(username: string): Promise<User>;
    following(userId: string): Promise<User[]>;
    private mapProfileToUser;
    followUser(followerId: string, followingId: string): Promise<boolean>;
    unfollowUser(followerId: string, followingId: string): Promise<boolean>;
    isFollowing(followerId: string, followingId: string): Promise<boolean>;
    getAnalyticsData(): Promise<any>;
}
