INSERT OR IGNORE INTO Artikal (Naziv, Jedinica, CenaPoJm) VALUES
('Mleveno meso', 'kg', 800),
('Kupus', 'kg', 100),
('Luk', 'kg', 120),
('Brašno', 'kg', 60),
('Ulje', 'l', 500),
('Sir', 'kg', 700);

INSERT OR IGNORE INTO Jelo (Naziv, Opis, Jedinica, KolicinaPorcije) VALUES
('Sarma', 'Tradicionalno jelo sa kupusom i mesom', 'porcija', 350),
('Burek', 'Jednostavan burek sa sirom', 'porcija', 250);


INSERT INTO Receptura (JeloID, ArtikalID, Kolicina) VALUES
(1, 1, 150), 
(1, 2, 150),  
(1, 3, 20),  
(2, 4, 100),  
(2, 5, 20),   
(2, 6, 50);   