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
    public static readonly DATABASE_NAME = 'resched.db';
    public static readonly DATABASE_VERSION = 2;

    private static _instance: Database | null;
    private static _initPromise: Promise<Database> | null;

    private readonly db: SQLite.SQLiteDatabase;

    constructor(db: SQLite.SQLiteDatabase) {
        this.db = db;
    }

    private static async initDbOnce(): Promise<Database> {
        if (Database._instance) return Database._instance;
        if (Database._initPromise) return Database._initPromise;

        Database._initPromise = (async () => {
            const sqlite = await SQLite.openDatabaseAsync(Database.DATABASE_NAME); 
            const instance = new Database(sqlite);
            // run migrations/setup
            await instance.migrateDbIfNeeded();
            Database._instance = instance;
            Database._initPromise = null;
            return Database._instance;
        })();

        return Database._initPromise;
    }

    public static async getInstanceAsync(): Promise<Database> {
        return this.initDbOnce();
    }

    async addItemAsync(name: string, done: number = 0): Promise<void> {
        const query = 'INSERT INTO items (name, done) VALUES (?, ?);';
        await this.db.runAsync(
            query,
            name,
            done,
        );
    }

    async addScheduleAsync(entity: { id: number, date: Date, interval: number }): Promise<void> {
        const query = 'INSERT INTO schedule(id, date, interval) VALUES (?,?,?);';
        await this.db.runAsync(
            query,
            entity.id,
            entity.date.toDateString(),
            entity.interval
        );
    }

    async getItemsAsync(): Promise<ItemEntity[]> {
        const query = 'SELECT id, name, done FROM items;';
        const result = await this.db.getAllAsync<ItemEntity>(
            query
        );
        return result;
    }

    async getScheduleAsync(): Promise<ScheduleEntity[]> {
        const convert = (entity: ScheduleEntity) => {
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
        await this.db.runAsync(query, item.name, item.done, item.id);
    }

    async updateScheduleAsync(schedule: ScheduleEntity): Promise<void> {
        const query = 'UPDATE schedule SET date = ?, interval = ? WHERE id = ?;';
        await this.db.runAsync(query, schedule.date.toDateString(), schedule.interval, schedule.id);
    }

    async deleteItemAsync(id: number): Promise<void> {
        const query = 'DELETE FROM items WHERE id = ?;';
        await this.db.runAsync(
            query,
            id
        );
    }

    private async migrateDbIfNeeded() {
        const userVersionRow = await this.db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
        let currentDbVersion = userVersionRow ? userVersionRow.user_version : 0;

        if (currentDbVersion >= Database.DATABASE_VERSION) {
            return;
        }
        if (currentDbVersion === 0) {
            console.log("create items");
            await this.db.execAsync(`
PRAGMA journal_mode = 'WAL';
CREATE TABLE IF NOT EXISTS items (
id INTEGER PRIMARY KEY NOT NULL, 
name TEXT,
done INTEGER);`);
            currentDbVersion = 1;
        }
        if (currentDbVersion === 1) {
            console.log("create schedule");
            await this.db.execAsync(`
PRAGMA journal_mode = 'WAL';
CREATE TABLE IF NOT EXISTS schedule (
id INTEGER PRIMARY KEY NOT NULL,
date TEXT,
interval INTEGER,
FOREIGN KEY (id) REFERENCES items(id) ON DELETE CASCADE);`);
            currentDbVersion = 2;
        }

        await this.db.execAsync(`PRAGMA user_version = ${Database.DATABASE_VERSION}`);
    }
}