import {
    type SQLiteDatabase
} from 'expo-sqlite';

interface ItemEntity {
    id: number;
    name: string;
}

const DATABASE_NAME = 'resched.db';

async function addItemAsync(db: SQLiteDatabase, name: string): Promise<void> {
    if (name !== '') {
        const query = 'INSERT INTO items (name) VALUES (?);';
        await db.runAsync(
            query,
            name
        );
    }
}

async function getItemsAsync(db: SQLiteDatabase): Promise<ItemEntity[]> {
    const query = 'SELECT * FROM items;';
    const result = await db.getAllAsync<ItemEntity>(
        query
    );
    return result;
}

async function updateItemAsync(db: SQLiteDatabase, id: number, name: string): Promise<void> {
    const query = 'UPDATE items SET name = ? WHERE id = ?;';
    await db.runAsync(query, name, id);
}

async function deleteItemAsync(db: SQLiteDatabase, id: number): Promise<void> {
    const query = 'DELETE FROM items WHERE id = ?;';
    await db.runAsync(
        query,
        id
    );
}

async function migrateDbIfNeeded(db: SQLiteDatabase) {
    const DATABASE_VERSION = 1;
    const userVersionRow = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    let currentDbVersion = userVersionRow ? userVersionRow.user_version : 0;

    if (currentDbVersion >= DATABASE_VERSION) {
        return;
    }
    if (currentDbVersion === 0) {
        await db.execAsync(`
PRAGMA journal_mode = 'wal';
CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY NOT NULL, name TEXT);
`);
        currentDbVersion = 1;
    }
    // if (currentDbVersion === 1) {
    //   Add more migrations
    // }
    await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}