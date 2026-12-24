const express = require("express");
const mysql = require("mysql2");
const app = express();

app.use(express.json());
app.use(express.static("public"));

const db = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "geziplan",
    ssl: process.env.DB_HOST ? { rejectUnauthorized: true } : undefined
});

db.connect(function(hata) {
    if (hata) {
        console.log("MySQL bağlantı hatası:", hata);
    } else {
        console.log("MySQL veritabanına bağlanıldı!");
    }
});

app.get("/mekanlar", function(req, res) {
    db.query("SELECT * FROM mekanlar ORDER BY id DESC", function(hata, sonuclar) {
        if (hata) return res.status(500).json(hata);
        for (let i = 0; i < sonuclar.length; i++) {
            sonuclar[i].ucret = Number(sonuclar[i].ucret);
            sonuclar[i].sure = Number(sonuclar[i].sure);
        }
        res.json(sonuclar);
    });
});

app.post("/mekanlar", function(req, res) {
    const oneren = req.body.oneren && req.body.oneren.trim() !== "" ? req.body.oneren.trim() : "Anonim";

    const sql = "INSERT INTO mekanlar (ad, kategori, ucret, sure, sehir, oneren, resim) VALUES (?, ?, ?, ?, ?, ?, ?)";
    const degerler = [
        req.body.ad,
        req.body.kategori,
        Number(req.body.ucret),
        Number(req.body.sure),
        req.body.sehir,
        oneren,
        ""
    ];

    db.query(sql, degerler, function(hata, sonuc) {
        if (hata) return res.status(500).json(hata);
        res.json({ id: sonuc.insertId, durum: "eklendi" });
    });
});

app.delete("/mekanlar/:id", function(req, res) {
    const silinecekId = Number(req.params.id);
    db.query("DELETE FROM mekanlar WHERE id = ?", [silinecekId], function(hata) {
        if (hata) return res.status(500).json(hata);
        res.json({ durum: "silindi" });
    });
});

const port = process.env.PORT || 3000;
app.listen(port, function() {
    console.log("GeziPlan sunucusu çalışıyor: http://localhost:" + port);
});
