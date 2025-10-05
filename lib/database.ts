import * as SQLite from 'expo-sqlite';
export interface ItemEntity {
    id: number;
    name: string;
}


export class Database {
    readonly DATABASE_NAME = 'resched.db';
    readonly DATABASE_VERSION = 1;
    readonly db : SQLite.SQLiteDatabase;


    constructor(db : SQLite.SQLiteDatabase) {
        this.db = db;
        this.migrateDbIfNeeded();
    }

    async addItemAsync(item: ItemEntity): Promise<void> {
        const query = 'INSERT INTO items (id, name) VALUES (?, ?);';
        await this.db.runAsync(
            query,
            item.id, item.name,
        );
    }


    async getItemsAsync(): Promise<ItemEntity[]> {
        const query = 'SELECT * FROM items;';
        const result = this.db.getAllAsync<ItemEntity>(
            query
        );
        return result;
    }

    async updateItemAsync(item: ItemEntity): Promise<void> {
        const query = 'UPDATE items SET name = ? WHERE id = ?;';
        await this.db.runAsync(query, item.name, item.id);
    }

    async deleteItemAsync(id: number): Promise<void> {
        const query = 'DELETE FROM items WHERE id = ?;';
        await this.db.runAsync(
            query,
            id
        );
    }

    async migrateDbIfNeeded() {
        const userVersionRow = await this.db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
        let currentDbVersion = userVersionRow ? userVersionRow.user_version : 0;

        if (currentDbVersion >= this.DATABASE_VERSION) {
            return;
        }
        if (currentDbVersion === 0) {
            await this.db.execAsync(`
PRAGMA journal_mode = 'wal';
CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY NOT NULL, name TEXT);
`);
            currentDbVersion = 1;
        }
        // if (currentDbVersion === 1) {
        //   Add more migrations
        // }
        await this.db.execAsync(`PRAGMA user_version = ${this.DATABASE_VERSION}`);
    }
}