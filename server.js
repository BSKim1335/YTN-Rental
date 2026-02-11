const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// 설정: 데이터 저장용 JSON 파일 및 이미지 폴더
const DATA_FILE = 'data.json';
const UPLOADS_DIR = 'uploads';

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(UPLOADS_DIR)); // 이미지 접근 가능하게 설정

// 이미지 업로드 설정 (multer)
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage: storage });

// 데이터 로드 함수
const loadData = () => {
    if (!fs.existsSync(DATA_FILE)) return { adminPw: "admin", equipment: [], rentals: [], config: { start: "2024-01-01", end: "2026-12-31" } };
    return JSON.parse(fs.readFileSync(DATA_FILE));
};

// 데이터 저장 함수
const saveData = (data) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

// [API] 전체 데이터 가져오기
app.get('/api/data', (req, res) => res.json(loadData()));

// [API] 데이터 업데이트 (공통)
app.post('/api/save', (req, res) => {
    saveData(req.body);
    res.json({ success: true });
});

// [API] 장비 추가 (이미지 포함)
app.post('/api/equipment', upload.single('image'), (req, res) => {
    const data = loadData();
    const newEquip = {
        id: Date.now(),
        name: req.body.name,
        status: "대여 가능",
        image: req.file ? `/uploads/${req.file.filename}` : null
    };
    data.equipment.push(newEquip);
    saveData(data);
    res.json(newEquip);
});

app.listen(PORT, () => console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`));