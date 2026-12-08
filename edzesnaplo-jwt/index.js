import express from "express";
import jwt from "jsonwebtoken";
const app = express();
const PORT = 3000;
const JWT_TITOK = "titkos_kulcs";


const adatok = {
kovetkezoId: 7,
felhasznalok: [
{ id: 1, nev: "Kiss Anna", email: "anna@pelda.hu", jelszo: "futas123" },
{ id: 2, nev: "Nagy Béla", email: "bela@pelda.hu", jelszo: "uszas123" },
],
edzesek: [
{ id: 1, felhasznaloId: 1, datum: "2026-12-01", tipus: "futás", perc: 30 },
{ id: 2, felhasznaloId: 2, datum: "2026-12-01", tipus: "úszás", perc: 45 },
{ id: 3, felhasznaloId: 1, datum: "2026-12-03", tipus: "jóga", perc: 60 },
{ id: 4, felhasznaloId: 2, datum: "2026-12-04", tipus: "kerékpár", perc: 90 },
{ id: 5, felhasznaloId: 1, datum: "2026-12-05", tipus: "futás", perc: 40 },
{ id: 6, felhasznaloId: 2, datum: "2026-12-06", tipus: "úszás", perc: 50 },
],
};

function naplozo(req, res, next) {
    const ido = new Date().toLocaleDateString("hu-HU");
    console.log(`[${ido}] ${req.method} ${req.originalurl}`);
    next();
}

function nemTalalhato(req,res){
    res.status(404).json({ hiba: "Nincs ilyen végpont!" });
}
app.use(naplozo);
app.use(express.json());

function hitelesites(req, res, next) {
const fejlec = req.get("Authorization");
if (!fejlec || !fejlec.startsWith("Bearer ")) {
return res.status(401).json({ hiba: "Hiányzik a token." });
}
const token = fejlec.slice(7);
try{
    req.felhasznalo = jwt.verify(token, JWT_TITOK, { algorithms: ["HS256"] });
} catch (hiba) {
    return res.status(401).json({ hiba: "Érvénytelen token." });
}
next();
}


// app.get("/api/edzesek", (req, res) => {
//     res.json(adatok.edzesek);
// });

app.post("/api/login", (req, res) => {
    const { email, jelszo } = req.body;
    const felhasznalo = adatok.felhasznalok.find(f => f.email === email && f.jelszo === jelszo);
    if (!felhasznalo) {
        return res.status(401).json({ hiba: "Hibás email vagy jelszó!" });
    }
    const tartalom = { id: felhasznalo.id, nev: felhasznalo.nev, szerepkor: "admin" };
    const token = jwt.sign(tartalom, JWT_TITOK, {expiresIn: "1m"});
    res.json({ token });
})

app.get("/api/edzesek", hitelesites, (req, res) => {
    const sajatAdat = adatok.edzesek.filter(e => e.felhasznaloId === req.felhasznalo.id);
    res.json(sajatAdat);
})


app.use(nemTalalhato);

app.listen(PORT, (hiba) => {
    if (hiba) {
        throw hiba;
    }
    else console.log(`Server is running on http://localhost:${PORT}`);
});