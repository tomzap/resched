import * as SQLite from 'expo-sqlite';
export interface ItemEntity {
    id: number;
    name: string;
    done: number;
}

export interface ScheduleEntity extends ItemEntity {
    date: Date;
    interval: number;
}


export class Database {
    readonly DATABASE_NAME = 'resched.db';
    readonly DATABASE_VERSION = 2;
    readonly db: SQLite.SQLiteDatabase;


    constructor(db: SQLite.SQLiteDatabase) {
        this.db = db;
        this.migrateDbIfNeeded();
    }

    async addItemAsync(name: string, done: number = 0): Promise<void> {
        const query = 'INSERT INTO items (name, done) VALUES (?, ?);';
        this.db.runAsync(
            query,
            name,
            done,
        );
    }

    async addScheduleAsync(entity: { id: number, date: Date, interval: number }): Promise<void> {
        const query = 'INSERT INTO schedule(id, date, interval) VALUES (?,?,?);';
        this.db.runAsync(
            query,
            entity.id,
            entity.date.toDateString(),
            entity.interval
        );
    }

    async getItemsAsync(): Promise<ItemEntity[]> {
        const query = 'SELECT id, name, done FROM items;';
        const result = this.db.getAllAsync<ItemEntity>(
            query
        );
        return result;
    }

    async getScheduleAsync(): Promise<ScheduleEntity[]> {
        const convert = (entity : ScheduleEntity) => {
            entity.date = new Date(entity.date);
            return entity;
        }
        const query = "SELECT i.id, i.name, i.done, " +
            "s.date, s.interval " + 
            "FROM items i INNER JOIN schedule s USING (id);";
        const result = await this.db.getAllAsync<ScheduleEntity>(
            query
        );
        return result.map(convert);
    }

    async updateItemAsync(item: ItemEntity): Promise<void> {
        const query = 'UPDATE items SET name = ?, done = ? WHERE id = ?;';
        this.db.runAsync(query, item.name, item.done, item.id);
    }

    async updateScheduleAsync(schedule: ScheduleEntity): Promise<void> {
        const query = 'UPDATE schedule SET date = ?, interval = ? WHERE id = ?;';
        this.db.runAsync(query, schedule.date.toDateString(), schedule.interval, schedule.id);
    }

    async deleteItemAsync(id: number): Promise<void> {
        const query = 'DELETE FROM items WHERE id = ?;';
        this.db.runAsync(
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
CREATE TABLE IF NOT EXISTS items (
id INTEGER PRIMARY KEY NOT NULL, 
name TEXT,
done INTEGER);`);
            currentDbVersion = 1;
        }
        if (currentDbVersion === 1) {
            await this.db.execAsync(`
PRAGMA journal_mode = 'wal';
CREATE TABLE IF NOT EXISTS schedule (
id INTEGER PRIMARY KEY NOT NULL,
date TEXT,
interval INTEGER,
FOREIGN KEY (id) REFERENCES items(id) ON DELETE CASCADE);`);
            currentDbVersion = 2;
        }

        await this.db.execAsync(`PRAGMA user_version = ${this.DATABASE_VERSION}`);
    }
}