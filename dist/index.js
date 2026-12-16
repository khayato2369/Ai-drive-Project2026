"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const path_1 = __importDefault(require("path"));
const app = (0, express_1.default)();
const port = 3000;
// ------------------------------
// Expressの基本設定
// ------------------------------
app.use(express_1.default.urlencoded({ extended: true }));
app.use(express_1.default.static(path_1.default.join(process.cwd(), 'public')));
app.set('view engine', 'ejs');
app.set('views', path_1.default.join(process.cwd(), 'views'));
// ------------------------------
// ルーティング
// ------------------------------
app.get('/', (req, res) => {
    res.send('Hello World!');
});
// ------------------------------
// サーバー起動
// ------------------------------
app.listen(port, () => {
    console.log(`Server started: http://localhost:${port}`);
});
