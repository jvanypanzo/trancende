import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersResolver {
    private usersService;
    constructor(usersService: UsersService);
    users(): Promise<User[]>;
    user(id: string): Promise<User>;
    userByUsername(username: string): Promise<User>;
    me(user: User): Promise<User>;
    following(user: User): Promise<User[]>;
    analyticsData(user: User): Promise<string>;
    updateUser(id: string, updateUserDto: UpdateUserDto, user: User): Promise<User>;
    followUser(userId: string, user: User): Promise<boolean>;
    unfollowUser(userId: string, user: User): Promise<boolean>;
    isFollowing(userId: string, user: User): Promise<boolean>;
}
