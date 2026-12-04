const fs = require("fs");
const path = require("path");
const mysql = require("mysql2");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

function resolveCaCertificate() {
    if (process.env.MYSQL_CA) {
        return process.env.MYSQL_CA.replace(/\\n/g, "\n");
    }

    const candidates = [];
    if (process.env.MYSQL_CA_FILE) {
        candidates.push(
            path.isAbsolute(process.env.MYSQL_CA_FILE)
                ? process.env.MYSQL_CA_FILE
                : path.resolve(__dirname, "..", process.env.MYSQL_CA_FILE)
        );
    }
    candidates.push(path.resolve(__dirname, "../isrgrootx1.pem"));

    for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
            return fs.readFileSync(candidate, "utf8");
        }
    }

    return undefined;
}

const host = process.env.MYSQL_HOST || process.env.DB_HOST;
const useTls =
    process.env.MYSQL_TLS === "true" ||
    process.env.DB_SSL === "true" ||
    Boolean(host && host.includes("tidbcloud.com"));

const poolConfig = {
    host,
    user: process.env.MYSQL_USER || process.env.DB_USER,
    password: process.env.MYSQL_PASSWORD || process.env.DB_PASSWORD,
    database: process.env.MYSQL_DATABASE || process.env.DB_NAME,
    port: Number(process.env.MYSQL_PORT || process.env.DB_PORT || (useTls ? 4000 : 3306)),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

if (useTls) {
    const ca = resolveCaCertificate();
    poolConfig.ssl = {
        minVersion: "TLSv1.2",
        rejectUnauthorized: true,
        ...(ca ? { ca } : {})
    };
}

const db = mysql.createPool(poolConfig);

module.exports = db;
