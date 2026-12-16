"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const path_1 = __importDefault(require("path"));
const db_1 = require("./db");
const app = (0, express_1.default)();
const port = 3000;
// Expressの基本設定
app.use(express_1.default.urlencoded({ extended: true }));
app.use(express_1.default.static(path_1.default.join(process.cwd(), 'public')));
app.set('view engine', 'ejs');
app.set('views', path_1.default.join(process.cwd(), 'views'));
// ルーティング
app.get('/', (req, res) => {
    res.send('テスト！２');
});
app.get('/api/db-check', async (_req, res) => {
    try {
        const result = await db_1.pool.query('SELECT 1 AS connection_test');
        res.json({
            status: 'ok',
            database: result.rows[0].connection_test === 1 ? 'connected' : 'error',
        });
    }
    catch (error) {
        console.error('DB接続確認に失敗しました', error);
        res.status(503).json({ status: 'error', database: 'unavailable' });
    }
});
// サーバー起動
app.listen(port, () => {
    console.log(`Server started: http://localhost:${port}`);
});
