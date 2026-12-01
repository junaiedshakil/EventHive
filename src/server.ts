
import app from "./app";
import config from "./config/env";
import { initDB, pool } from "./config/db";

const startServer = async () => {
    try {
        await initDB();

        app.listen(config.port, () => {
            console.log(
                `EventHive server running on http://localhost:${config.port}`
            );
        });

    } catch (error) {
        console.error("Server startup failed:", error);

        await pool.end();

        process.exit(1);
    }
};

startServer();
