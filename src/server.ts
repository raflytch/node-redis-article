import { createApp } from "./app";
import { connectDatabase } from "./config/database.config";
import { connectRedis } from "./config/redis.config";
import { envConfig } from "./config/env.config";

const bootstrap = async (): Promise<void> => {
  try {
    await connectDatabase();
    await connectRedis();

    const app = createApp();

    app.listen(envConfig.port, () => {
      console.log(`Server running on http://localhost:${envConfig.port}`);
      console.log(`Environment: ${envConfig.nodeEnv}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

bootstrap();
