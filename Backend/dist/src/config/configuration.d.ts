declare const configuration: () => {
    app: {
        nodeEnv: string;
        port: number;
        corsOrigin: string;
    };
    jwt: {
        secret: string;
        expiresIn: string;
        refreshExpiresIn: string;
    };
    security: {
        bcryptSaltRounds: number;
        rateLimitTtl: number;
        rateLimitLimit: number;
    };
    cloudinary: {
        cloudName: string;
        apiKey: string;
        apiSecret: string;
    };
    exchangeRate: {
        apiKey: string;
    };
    wompi: {
        publicKey: string;
        privateKey: string;
        eventsSecret: string;
        integritySecret: string;
    };
};
export default configuration;
