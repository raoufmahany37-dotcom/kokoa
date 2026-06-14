const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3000;
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 🔒 قاعدة البيانات السرية للإجابات الصحيحة للمسابقة
const officialAnswers = {
    0: 1, 1: 1, 2: 1, 3: 2, 4: 0, 5: 1, 6: 1, 7: 2, 8: 2, 9: 1, 10: 1, 11: 1, 12: 2
};

app.post('/api/v1/quiz/submit', async (req, res) => {
    try {
        const { username, userAnswers } = req.body;
        if (!username || !userAnswers) {
            return res.status(400).json({ success: false, message: "بيانات ناقصة!" });
        }

        // حساب النتيجة داخل السيرفر بأمان لمنع الغش والتلاعب بالدرجات
        let calculatedScore = 0;
        userAnswers.forEach((ans, idx) => {
            if (ans !== null && ans === officialAnswers[idx]) { calculatedScore++; }
        });

        let results = [];
        try {
            const fileData = await fs.readFile(DATA_FILE, 'utf8');
            results = JSON.parse(fileData);
        } catch (e) {}

        const newRecord = {
            username,
            score: `${calculatedScore} / 13`,
            time: new Date().toLocaleString("ar-EG")
        };
        results.push(newRecord);
        await fs.writeFile(DATA_FILE, JSON.stringify(results, null, 2), 'utf8');

        res.json({ success: true, score: calculatedScore, total: 13 });
    } catch (err) {
        res.status(500).json({ success: false, message: "خطأ داخلي" });
    }
});

app.listen(PORT, () => console.log(`🚀 الخادم الاحترافي يعمل بنجاح الآن على المنفذ ${PORT}`));