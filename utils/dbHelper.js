const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../db');

class DBHelper {
    static readDB(filename) {
        try {
            const filePath = path.join(DB_PATH, `${filename}.json`);
            const data = fs.readFileSync(filePath, 'utf-8');
            return JSON.parse(data);
        } catch (err) {
            console.error(`Ошибка чтения ${filename}.json:`, err.message);
            return { [filename]: [] };
        }
    }

    static writeDB(filename, data) {
        try {
            const filePath = path.join(DB_PATH, `${filename}.json`);
            fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
            return true;
        } catch (err) {
            console.error(`Ошибка записи ${filename}.json:`, err.message);
            return false;
        }
    }

    static generateId(prefix) {
        return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
    }
}

module.exports = DBHelper;