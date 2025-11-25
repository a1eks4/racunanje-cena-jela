const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// INICIJALIZACIJA BAZE
const db = new sqlite3.Database("./database.db", (err) => {
    if (err) console.error(err.message);
    else console.log("Baza uspešno povezana!");
});

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS Artikal (
        ArtikalID INTEGER PRIMARY KEY AUTOINCREMENT,
        Naziv TEXT NOT NULL COLLATE NOCASE,
        Jedinica TEXT NOT NULL COLLATE NOCASE,
        CenaPoJm REAL NOT NULL,
        UNIQUE (Naziv, Jedinica)
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS Jelo (
        JeloID INTEGER PRIMARY KEY AUTOINCREMENT,
        Naziv TEXT NOT NULL COLLATE NOCASE,
        Opis TEXT,
        Jedinica TEXT NOT NULL COLLATE NOCASE,
        KolicinaPorcije REAL NOT NULL,
        UNIQUE (Naziv, Jedinica)
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS Receptura (
        RecepturaID INTEGER PRIMARY KEY AUTOINCREMENT,
        JeloID INTEGER NOT NULL,
        ArtikalID INTEGER NOT NULL,
        Kolicina REAL NOT NULL,
        FOREIGN KEY(JeloID) REFERENCES Jelo(JeloID),
        FOREIGN KEY(ArtikalID) REFERENCES Artikal(ArtikalID)
    )`);
    console.log("Tabele kreirane ili već postoje.");

    db.get("SELECT COUNT(*) AS br FROM Artikal", (err, row) => {
        if (err) return console.error("Greška pri proveri baze:", err.message);
        if (row.br === 0) {
            if (fs.existsSync("sql/insert.sql")) {
                const insertSQL = fs.readFileSync("sql/insert.sql", "utf8");
                db.exec(insertSQL, (err) => {
                    if (err) console.error("Greška pri ubacivanju inicijalnih podataka:", err.message);
                    else console.log("Inicijalni podaci uspešno ubačeni!");
                });
            }
        } else {
            console.log("Baza već ima podatke, preskačem inicijalno ubacivanje.");
        }
    });
});

// ARTIKLI
app.get("/api/artikli", (req, res) => {
    db.all("SELECT * FROM Artikal", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post("/api/artikli", (req, res) => {
    const { Naziv, Jedinica, CenaPoJm } = req.body;
    db.run(
        "INSERT OR IGNORE INTO Artikal (Naziv, Jedinica, CenaPoJm) VALUES (?, ?, ?)",
        [Naziv, Jedinica, CenaPoJm],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(400).json({ error: "Artikal već postoji sa tom jedinicom!" });
            res.json({ ArtikalID: this.lastID });
        }
    );
});

//  JELA
app.get("/api/jela", (req,res) => {
    db.all("SELECT * FROM Jelo", [], (err, rows) => {
        if(err) return res.status(500).json({error: err.message});
        res.json(rows);
    });
});

app.post("/api/jela", (req, res) => {
    const { Naziv, Opis, Jedinica, KolicinaPorcije } = req.body;
    db.run(
        "INSERT OR IGNORE INTO Jelo (Naziv, Opis, Jedinica, KolicinaPorcije) VALUES (?, ?, ?, ?)",
        [Naziv, Opis, Jedinica, KolicinaPorcije],
        function(err){
            if(err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(400).json({ error: "Jelo već postoji sa tom jedinicom!" });
            res.json({ JeloID: this.lastID });
        }
    );
});
// RECEPTURA
app.get("/api/receptura/:jeloId", (req,res) => {
    const jeloId = req.params.jeloId;
    const query = `
        SELECT r.RecepturaID, r.Kolicina, a.ArtikalID, a.Naziv, a.Jedinica, a.CenaPoJm
        FROM Receptura r
        JOIN Artikal a ON r.ArtikalID = a.ArtikalID
        WHERE r.JeloID = ?
    `;
    db.all(query, [jeloId], (err, rows) => {
        if(err) return res.status(500).json({error: err.message});
        res.json(rows);
    });
});

app.post("/api/receptura", (req,res) => {
    const {JeloID, ArtikalID, Kolicina} = req.body;
    db.run(
        "INSERT INTO Receptura (JeloID, ArtikalID, Kolicina) VALUES (?, ?, ?)",
        [JeloID, ArtikalID, Kolicina],
        function(err){
            if(err) return res.status(500).json({error: err.message});
            res.json({RecepturaID: this.lastID});
        }
    );
});

// CENA PORCIJE
app.get("/api/cena/:jeloId", (req,res) => {
    const jeloId = req.params.jeloId;
    const query = `
        SELECT r.Kolicina, a.CenaPoJm, a.Jedinica
        FROM Receptura r
        JOIN Artikal a ON r.ArtikalID = a.ArtikalID
        WHERE r.JeloID = ?
    `;
    db.all(query, [jeloId], (err, rows) => {
        if(err) return res.status(500).json({error: err.message});
        let ukupnaCena = 0;
        rows.forEach(r => {
            let cena = 0;
            switch(r.Jedinica){
                case "kg": cena = (r.Kolicina / 1000) * r.CenaPoJm; break;
                case "g":  cena = r.Kolicina * r.CenaPoJm; break;
                case "l":  cena = (r.Kolicina / 1000) * r.CenaPoJm; break;
                case "ml": cena = r.Kolicina * r.CenaPoJm; break;
                case "kom": cena = r.Kolicina * r.CenaPoJm; break;
                default: cena = (r.Kolicina / 1000) * r.CenaPoJm;
            }
            ukupnaCena += cena;
        });
        res.json({CenaPorcije: parseFloat(ukupnaCena.toFixed(2))});
    });
});

// BRISANJE
app.delete("/api/jela/:id", (req, res) => {
    const jeloId = req.params.id;
    db.run("DELETE FROM Receptura WHERE JeloID = ?", [jeloId], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        db.run("DELETE FROM Jelo WHERE JeloID = ?", [jeloId], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Jelo i receptura obrisani!" });
        });
    });
});

app.delete("/api/artikli/:id", (req, res) => {
    const artikalId = req.params.id;
    db.run("DELETE FROM Receptura WHERE ArtikalID = ?", [artikalId], function(err) {
        if(err) return res.status(500).json({ error: err.message });
        db.run("DELETE FROM Artikal WHERE ArtikalID = ?", [artikalId], function(err) {
            if(err) return res.status(500).json({ error: err.message });
            res.json({ message: "Artikal i svi njegovi unosi u recepturi obrisani!" });
        });
    });
});

app.delete("/api/receptura/:id", (req, res) => {
    const recepturaId = req.params.id;
    db.run("DELETE FROM Receptura WHERE RecepturaID = ?", [recepturaId], function(err) {
        if(err) return res.status(500).json({ error: err.message });
        res.json({ message: "Sastojak obrisan iz recepture!" });
    });
});

app.listen(PORT, () => {
    console.log(`Server radi na http://localhost:${PORT}`);
});
