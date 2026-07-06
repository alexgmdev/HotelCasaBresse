import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from "../../prisma/prisma.service";
import { AdminLoginDto } from './dto/admin-login.dto';
import type { AuthUser } from './interfaces/auth-user.interface';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    private readonly configService;
    constructor(prisma: PrismaService, jwtService: JwtService, configService: ConfigService);
    validateAdminCredentials(loginDto: AdminLoginDto): Promise<{
        staffProfile: ({
            permissions: ({
                permission: {
                    id: string;
                    key: string;
                    label: string;
                    group: string;
                    createdAt: Date;
                };
            } & {
                profileId: string;
                permissionId: string;
            })[];
        } & {
            id: string;
            createdAt: Date;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            description: string | null;
            capabilityKeys: string[];
        }) | null;
    } & {
        id: string;
        createdAt: Date;
        isActive: boolean;
        updatedAt: Date;
        email: string;
        firstName: string;
        lastName: string;
        passwordHash: string;
        isSuperAdmin: boolean;
        staffProfileId: string | null;
        phone: string | null;
        phonePrefix: string | null;
        deletedAt: Date | null;
    }>;
    loginAdmin(loginDto: AdminLoginDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            isSuperAdmin: boolean;
            staffProfileId: string | null;
            capabilityKeys: string[];
            permissions: string[];
        };
    }>;
    getCurrentUser(user: AuthUser): {
        id: string;
        email: string;
        isSuperAdmin: boolean;
        staffProfileId: string | null;
        capabilityKeys: string[];
        permissions: string[];
    };
}
