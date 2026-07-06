import { AuthService } from './auth.service';
import { AdminLoginDto } from './dto/admin-login.dto';
import type { AuthUser } from './interfaces/auth-user.interface';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
    getMe(user: AuthUser): {
        id: string;
        email: string;
        isSuperAdmin: boolean;
        staffProfileId: string | null;
        capabilityKeys: string[];
        permissions: string[];
    };
}
