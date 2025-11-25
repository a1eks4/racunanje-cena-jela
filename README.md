# Aplikacija za obračun cene koštanja gotovih jela

Ova web aplikacija omogućava vođenje evidencije i obračun cene koštanja jela u restoranu. Korisnik može unositi jela, artikle (sastojke), kreirati recepture i automatski računati cenu porcije.

---

## Tehnologije

- Node.js
- Express.js
- SQLite
- HTML / CSS / JavaScript

---

## Funkcionalnosti

1. **Unos jela**
   - Naziv jela
   - Opis (opcionalno)
   - Jedinica mere (porcija, kg, komad…)
   - Planirana količina jedne porcije

2. **Unos artikala**
   - Naziv artikla
   - Cena po jedinici (kg, l, komad…)
   - Jedinica mere

3. **Receptura**
   - Definisanje količina artikala po porciji jela

4. **Obračun cene porcije**
   - Automatski računa cenu na osnovu količina i cena artikala
   - Podržava gram i mililitar (količine u recepturi se pretvaraju u kg/l)

5. **Brisanje i izmena**
   - Mogućnost brisanja i izmene jela, artikala i receptura

---

## Pokretanje projekta lokalno

1. Kloniraj repo:

```bash
git clone https://github.com/a1eks4/cena-jela.git
```

2. Instaliraj potrebne pakete:

```bash
cd cena-jela
npm install
```

3. Pokreni server:

```bash
node app.js
```

4. Otvori frontend u browser-u:

```
http://localhost:3000
```

---

## SQL skripte

- `create_tables.sql` → kreira tabele: `Jelo`, `Artikal`, `Receptura`  
- Importuj `create_tables.sql` u svoj SQL Server ili SQLite bazu pre prvog pokretanja


---

## Uputstvo za unos jela i artikala

1. Kliknite na link **“Jelo”**
2. Unesite naziv, opis (opcionalno), jedinicu mere i količinu porcije → **Dodaj jelo**
3. Kliknite na link **“Artikal”**
4. Unesite naziv, cenu po kg/l i jedinicu mere → **Dodaj artikal**
5. U recepturi dodajte količine artikala po porciji za svako jelo

---

## Napomene

- Količine u recepturi se unose u gramima/ml, a backend automatski preračunava u kg/l za računanje cene.

---

## Autor

Aleksa Vuković
