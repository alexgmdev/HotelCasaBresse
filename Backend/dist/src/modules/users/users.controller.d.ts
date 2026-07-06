import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(): Promise<{
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        email: string;
        firstName: string;
        lastName: string;
        isSuperAdmin: boolean;
        staffProfileId: string | null;
        phone: string | null;
        phonePrefix: string | null;
        staffProfile: {
            id: string;
            name: string;
            isActive: boolean;
        } | null;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        email: string;
        firstName: string;
        lastName: string;
        isSuperAdmin: boolean;
        staffProfileId: string | null;
        phone: string | null;
        phonePrefix: string | null;
        staffProfile: {
            id: string;
            name: string;
            isActive: boolean;
        } | null;
    }>;
    create(dto: CreateUserDto): Promise<{
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        email: string;
        firstName: string;
        lastName: string;
        isSuperAdmin: boolean;
        staffProfileId: string | null;
        phone: string | null;
        phonePrefix: string | null;
        staffProfile: {
            id: string;
            name: string;
            isActive: boolean;
        } | null;
    }>;
    update(id: string, dto: UpdateUserDto): Promise<{
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        email: string;
        firstName: string;
        lastName: string;
        isSuperAdmin: boolean;
        staffProfileId: string | null;
        phone: string | null;
        phonePrefix: string | null;
        staffProfile: {
            id: string;
            name: string;
            isActive: boolean;
        } | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        email: string;
        firstName: string;
        lastName: string;
        isSuperAdmin: boolean;
        staffProfileId: string | null;
        phone: string | null;
        phonePrefix: string | null;
        staffProfile: {
            id: string;
            name: string;
            isActive: boolean;
        } | null;
    }>;
}
