import { Client } from "pg";
import express from "express";
const app = express();
app.use(express.json());
const pgClient = new Client({
    user: "neondb_owner",
    host: "ep-falling-bush-ahmp96wm-pooler.c-3.us-east-1.aws.neon.tech",
    password: "npg_vsnjdHB78EFI",
    database: "neondb",
    port: 5432,
    ssl: true
});
async function connectToDatabase() {
    try {
        await pgClient.connect();
        console.log("Connected to PostgreSQL database successfully.");
        // const res = await pgClient.query("SELECT * FROM users"
        // )
        // console.log(res.rows)
    }
    catch (error) {
        console.error("Failed to connect to PostgreSQL database:", error);
    }
}
connectToDatabase();
app.post("/users", async (req, res) => {
    const { username, email } = req.body;
    const { city, country, pincode } = req.body;
    try {
        const userQuery = `INSERT INTO users (username, email) VALUES ($1, $2) RETURNING id`;
        const addressQuery = `INSERT INTO addresses (user_id, city, country, pincode) VALUES ($1, $2, $3, $4)`;
        await pgClient.query("BEGIN");
        const result = await pgClient.query(userQuery, [username, email]);
        const userId = result.rows[0].id;
        await pgClient.query(addressQuery, [userId, city, country, pincode]);
        await pgClient.query("COMMIT");
        res.status(201).json(result.rows[0]);
    }
    catch (error) {
        console.error("Error inserting user:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
    finally {
        await pgClient.end();
    }
});
app.listen(3000, () => {
    console.log("Server is running on port 3000");
});
//# sourceMappingURL=index.js.map