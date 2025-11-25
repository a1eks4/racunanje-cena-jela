// ARTIKLI 
const artForm = document.getElementById("artForm");
if(artForm){
    artForm.addEventListener("submit", e=>{
        e.preventDefault();
        const naziv = document.getElementById("naziv").value;
        const jedinica = document.getElementById("jedinica").value;
        const cena = parseFloat(document.getElementById("cena").value);
        fetch("/api/artikli", {
            method: "POST",
            headers: {"Content-Type":"application/json"},
            body: JSON.stringify({Naziv:naziv, Jedinica:jedinica, CenaPoJm:cena})
        })
        .then(res=>{
            if(!res.ok){
                return res.json().then(data=>{
                    alert(data.error || "Greška pri dodavanju!");
                    throw new Error(data.error);
                });
            }
            return res.json();
        })
        .then(() => {
            artForm.reset(); 
            loadArtikli();
        })
        .catch(() => {});
    });
    loadArtikli();
}

// Prikaz svih artikala
function loadArtikli(){
    fetch("/api/artikli")
    .then(res=>res.json())
    .then(data=>{
        const tabela = document.getElementById("tabelaArtikli");
        tabela.innerHTML = "";
        data.forEach(a=>{
            const tr = document.createElement("tr");
            tr.innerHTML = `<td>${a.Naziv}</td>
                            <td>${a.Jedinica}</td>
                            <td>${a.CenaPoJm}</td>
                            <td><button onclick="obrisiArtikal(${a.ArtikalID})">Obriši</button></td>`;
            tabela.appendChild(tr);
        });
    });
}

function obrisiArtikal(id){
    if(confirm("Da li ste sigurni?")){
        fetch(`/api/artikli/${id}`, {method:"DELETE"})
        .then(()=>loadArtikli());
    }
}

// JELA
const jeloForm = document.getElementById("jeloForm");
if(jeloForm){
    jeloForm.addEventListener("submit", e=>{
        e.preventDefault();
        const naziv = document.getElementById("nazivJela").value;
        const opis = document.getElementById("opis").value;
        const jedinica = document.getElementById("jedinicaJela").value;
        const kolicina = parseFloat(document.getElementById("kolicinaPorcije").value);
        fetch("/api/jela", {
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body: JSON.stringify({Naziv:naziv, Opis:opis, Jedinica:jedinica, KolicinaPorcije:kolicina})
        }).then(()=>{ jeloForm.reset(); loadJela(); });
    });
    loadJela();
}

function loadJela(){
    fetch("/api/jela")
    .then(res=>res.json())
    .then(data=>{
        const tabela = document.getElementById("tabelaJela");
        tabela.innerHTML = "";
        data.forEach(j=>{
            const tr = document.createElement("tr");
            tr.innerHTML = `<td>${j.Naziv}</td>
                            <td>${j.Opis}</td>
                            <td>${j.Jedinica}</td>
                            <td>${j.KolicinaPorcije}</td>
                            <td><button onclick="obrisiJelo(${j.JeloID})">Obriši</button></td>`;
            tabela.appendChild(tr);
        });
    });
}

function obrisiJelo(id){
    if(confirm("Da li ste sigurni?")){
        fetch(`/api/jela/${id}`, {method:"DELETE"})
        .then(()=>loadJela());
    }
}

// RECEPTURA
const receptForm = document.getElementById("receptForm");
const jeloSelect = document.getElementById("jeloSelect");
const artikalSelect = document.getElementById("artikalSelect");
let trenutnoJeloId = null;

if(jeloSelect && artikalSelect && receptForm){
    loadJelaSelect();
    loadArtikliSelect();

    jeloSelect.addEventListener("change", ()=>{
        trenutnoJeloId = jeloSelect.value;
        loadReceptura(trenutnoJeloId);
    });

    receptForm.addEventListener("submit", e=>{
        e.preventDefault();
        const artikalId = artikalSelect.value;
        const kolicina = parseFloat(document.getElementById("kolicina").value);
        fetch("/api/receptura", {
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({JeloID:trenutnoJeloId, ArtikalID:artikalId, Kolicina:kolicina})
        }).then(()=>{ receptForm.reset(); loadReceptura(trenutnoJeloId); });
    });
}

function loadJelaSelect(){
    fetch("/api/jela")
    .then(res=>res.json())
    .then(data=>{
        jeloSelect.innerHTML = "";
        data.forEach(j=> jeloSelect.innerHTML += `<option value="${j.JeloID}">${j.Naziv}</option>`);
        trenutnoJeloId = jeloSelect.value;
        loadReceptura(trenutnoJeloId);
    });
}

function loadArtikliSelect(){
    fetch("/api/artikli")
    .then(res=>res.json())
    .then(data=>{
        artikalSelect.innerHTML = "";
        data.forEach(a=> artikalSelect.innerHTML += `<option value="${a.ArtikalID}">${a.Naziv}</option>`);
    });
}

function loadReceptura(jeloId){
    if(!jeloId) return;
    fetch(`/api/receptura/${jeloId}`)
    .then(res=>res.json())
    .then(data=>{
        const tabela = document.getElementById("tabelaReceptura");
        tabela.innerHTML = "";
        data.forEach(r=>{
            const tr = document.createElement("tr");
            tr.innerHTML = `<td>${r.Naziv}</td>
                            <td>${r.Kolicina}</td>
                            <td>${r.Jedinica}</td>
                            <td>${r.CenaPoJm}</td>
                            <td><button onclick="obrisiReceptura(${r.RecepturaID})">Obriši</button></td>`;
            tabela.appendChild(tr);
        });
        fetch(`/api/cena/${jeloId}`)
        .then(res=>res.json())
        .then(cena=>{
            document.getElementById("cenaPorcije").innerText = cena.CenaPorcije.toFixed(2);
        });
    });
}

function obrisiReceptura(id){
    if(confirm("Da li ste sigurni?")){
        fetch(`/api/receptura/${id}`, {method:"DELETE"})
        .then(()=>loadReceptura(trenutnoJeloId));
    }
}