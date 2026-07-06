"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const configuration = () => ({
    app: {
        nodeEnv: process.env.NODE_ENV || 'development',
        port: parseInt(process.env.PORT || '4000', 10),
        corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    },
    jwt: {
        secret: process.env.JWT_SECRET || 'change_this_secret',
        expiresIn: process.env.JWT_EXPIRES_IN || '1h',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    },
    security: {
        bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10),
        rateLimitTtl: parseInt(process.env.RATE_LIMIT_TTL || '60', 10),
        rateLimitLimit: parseInt(process.env.RATE_LIMIT_LIMIT || '100', 10),
    },
    cloudinary: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
        apiKey: process.env.CLOUDINARY_API_KEY || '',
        apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    },
    exchangeRate: {
        apiKey: process.env.EXCHANGE_RATE_API_KEY || '',
    },
    wompi: {
        publicKey: process.env.WOMPI_PUBLIC_KEY || '',
        privateKey: process.env.WOMPI_PRIVATE_KEY || '',
        eventsSecret: process.env.WOMPI_EVENTS_SECRET || '',
        integritySecret: process.env.WOMPI_INTEGRITY_SECRET || '',
    },
});
exports.default = configuration;
//# sourceMappingURL=configuration.js.map