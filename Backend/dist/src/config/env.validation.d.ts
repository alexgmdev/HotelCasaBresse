declare class EnvironmentVariables {
    NODE_ENV: 'development' | 'test' | 'production';
    PORT: number;
    DATABASE_URL: string;
    JWT_SECRET: string;
    JWT_EXPIRES_IN: string;
    JWT_REFRESH_EXPIRES_IN: string;
    BCRYPT_SALT_ROUNDS: number;
    CORS_ORIGIN: string;
    RATE_LIMIT_TTL: number;
    RATE_LIMIT_LIMIT: number;
    CLOUDINARY_CLOUD_NAME?: string;
    CLOUDINARY_API_KEY?: string;
    CLOUDINARY_API_SECRET?: string;
    EXCHANGE_RATE_API_KEY?: string;
    WOMPI_PUBLIC_KEY?: string;
    WOMPI_PRIVATE_KEY?: string;
    WOMPI_EVENTS_SECRET?: string;
    WOMPI_INTEGRITY_SECRET?: string;
}
export declare function validate(config: Record<string, unknown>): EnvironmentVariables;
export {};
