
const WA_NUMBER = "55SEUNUMEROAQUI"; 
const SABORES_INIT = [
    {id:"s1", nome: "Tradicional", preco: 5.00, img: "tradicionalcook.jpeg", desc: "Massa amanteigada com gotas de chocolate meio amargo."},
    {id:"s2", nome: "Ao Leite", preco: 7.00, img: "aoleite.jpeg", desc: "Chocolate suave que derrete na boca."},
    {id:"s3", nome: "Red Velvet", preco: 8.00, img: "redcachorrasauh.jpeg", desc: "Massa aveludada com recheio de cream cheese."},
    {id:"s4", nome: "Morango (Glinda)", preco: 7.00, img: "glinda.jpeg", desc: "Massa rosa frutada com chocolate branco."},
    {id:"s5", nome: "Limão (Elphaba)", preco: 6.50, img: "alfaba.jpeg", desc: "Refrescante com raspas de limão siciliano."}
];

const COMBOS_INIT = [
    {id:"c1", nome: "Combo 3 Sabores", preco: 13.00, img: "combode3.jpeg"},
    {id:"c2", nome: "Caixa 8 Sabores", preco: 48.00, img: "caixade6.jpeg"},
    {id:"c3", nome: "2 Caixas com 10 Sabores", preco: 110.00, img: "caixade10.jpeg"}
];


const getSorage = (key, fallback) => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : fallback;
    } catch(e) { return fallback; }
};
const setSorage = (key, value) => localStorage.setItem(key, JSON.stringify(value));

let favoritos = getSorage("favoritos", []);
let carrinho = getSorage("carrinho", []);


function toast(msg) {
    const t = document.createElement("div");
    t.textContent = msg;
    Object.assign(t.style, {
        position:"fixed", top: "18px", left:"50%", transform: "translateX(-50%)",
        background:"#4A5D23", color: "#F5E6D3", padding: "10px 20px",
        borderRadius: "25px", zIndex: 99999, boxShadow: "0 4px 10px rgba(0,0,0,0.3)"
    });
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2000);
}


function initdarkMode(){
    if (localStorage.getItem("ch_dark") === "true") document.body.classList.add("dark");
    document.getElementById("modoEscuroBtn")?.addEventListener("click", () => {
        document.body.classList.toggle("dark");
        localStorage.setItem("ch_dark", document.body.classList.contains("dark"));
    });
}


function renderSaboreslist(filter = ""){
    const lista = document.getElementById("listaSabores");
    if (!lista) return;

    const currentFavs = getSorage("favoritos", []);
    lista.innerHTML = "";
    
    const items = SABORES_INIT.filter(s => {
        if (!filter) return true;
        if (filter === "fav") return currentFavs.includes(s.id);
        return s.nome.toLowerCase().includes(filter.toLowerCase());
    });

    items.forEach(s => {
        const isFav = currentFavs.includes(s.id);
        const div = document.createElement("div");
        div.className = "card";
        div.innerHTML = `
            <img src="${s.img}" alt="${s.nome}">
            <h3>${s.nome}</h3>
            <p><strong>R$ ${s.preco.toFixed(2)}</strong></p>
            <div style="display:flex; gap:8px; justify-content:center">
                <button class="icon-btn" onclick='togglefav("${s.id}")'>${isFav ? "💋" : "👄"}</button>
                <button class="btn" onclick='adicionarAoCarrinho("${s.nome}", ${s.preco}, "${s.img}", "${s.id}")'>Comprar</button>
            </div>`;
        lista.appendChild(div); 
    });
}

function renderCombosList() {
    const lista = document.getElementById("listaCombos");
    if (!lista) return;
    lista.innerHTML = "";
    COMBOS_INIT.forEach(c => {
        const div = document.createElement("div");
        div.className = "card";
        div.innerHTML = `
            <img src="${c.img}" alt="${c.nome}">
            <h3>${c.nome}</h3>
            <p><strong>R$ ${c.preco.toFixed(2)}</strong></p>
            <div style="display:flex; justify-content:center">
                <button class="btn" onclick='adicionarAoCarrinho("${c.nome}", ${c.preco}, "${c.img}", "${c.id}", true)'>Adicionar Combo</button>
            </div>`;
        lista.appendChild(div);
    });
}

function togglefav(id) {
    let favs = getSorage("favoritos", []);
    if (favs.includes(id)) {
        favs = favs.filter(x => x !== id);
        toast("Removido dos favoritos 💔");
    } else {
        favs.push(id);
        toast("Beijinho de DomDom! 💋");
    }
    setSorage("favoritos", favs);
    renderSaboreslist(); 
}


function adicionarAoCarrinho(nome, preco, img, id, isCombo = false) {
    carrinho = getSorage("carrinho", []);
    let index = carrinho.findIndex(x => x.id === id);
    if (index > -1) carrinho[index].quantidade++;
    else carrinho.push({ id, nome, preco: Number(preco), quantidade: 1, img, isCombo });
    
    setSorage("carrinho", carrinho);
    atualizarContadoresGlobais();
    toast("🍪 Adicionado ao carrinho!");
}

function carregarPedido() {
    const lista = document.getElementById("listaPedidos");
    const subtotalEl = document.getElementById("subtotal");
    const totalEl = document.getElementById("totalValor");
    const promoTextEl = document.getElementById("promoText");

    if (!lista) return;

    carrinho = getSorage("carrinho", []);
    lista.innerHTML = "";

    let sub = 0;
    carrinho.forEach((it, idx) => {
        sub += it.preco * it.quantidade;
        const div = document.createElement("div");
        div.className = "card";
        div.style.marginBottom = "10px";
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <b>${it.nome}</b>
                <div class="cart-actions">
                    <button onclick="alterarQtd(${idx}, -1)">-</button>
                    <span>${it.quantidade}</span>
                    <button onclick="alterarQtd(${idx}, 1)">+</button>
                    <button onclick="removerItem(${idx})" style="background:#8B4513; margin-left:10px;">🗑️</button>
                </div>
            </div>`;
        lista.appendChild(div);
    });

    if(subtotalEl) subtotalEl.textContent = sub.toFixed(2);
    
    const totalItens = carrinho.reduce((acc, i) => acc + i.quantidade, 0);
    let final = sub;
    if (totalItens >= 3) {
        final = sub * 0.9;
        if (promoTextEl) promoTextEl.style.display = "block";
    } else {
        if (promoTextEl) promoTextEl.style.display = "none";
    }
    if(totalEl) totalEl.textContent = final.toFixed(2);
}

function alterarQtd(idx, delta) {
    carrinho[idx].quantidade = Math.max(1, carrinho[idx].quantidade + delta);
    setSorage("carrinho", carrinho);
    carregarPedido();
    atualizarContadoresGlobais();
}

function removerItem(idx) {
    carrinho.splice(idx, 1);
    setSorage("carrinho", carrinho);
    carregarPedido();
    atualizarContadoresGlobais();
}

function atualizarContadoresGlobais() {
    const qty = getSorage("carrinho", []).reduce((acc, it) => acc + it.quantidade, 0);
    document.querySelectorAll("#contadorCarrinho, #contadorCarrinho_b, #contadorCarrinho_d, #floatingCount, #floatingCount_b, #floatingCount_c")
    .forEach(el => el && (el.textContent = qty));
}


function aplicarCupom() {
    const code = document.getElementById("cupom").value.trim().toUpperCase();
    const subtotal = parseFloat(document.getElementById("subtotal").textContent);
    const totalEl = document.getElementById("totalValor");

    if (subtotal <= 0) return toast("Carrinho vazio!");
    if (code === "COOKIE10") {
        totalEl.textContent = (subtotal * 0.9).toFixed(2);
        toast("Cupom COOKIE10 aplicado!");
    } else { alert("Cupom inválido!"); }
}

function limparCarrinhocomfirm() {
    if (confirm("Deseja realmente limpar todo o seu carrinho? 🍪")) {
        carrinho = [];
        setSorage("carrinho", carrinho);
        if (document.getElementById("listaPedidos")) carregarPedido();
        atualizarContadoresGlobais();
        toast("Carrinho limpo!");
    }
}


function enviarWhatsapp() {
    carrinho = getSorage("carrinho", []);
    if (carrinho.length === 0) return toast("Carrinho vazio!");
    let total = document.getElementById("totalValor").textContent;
    let msg = `*NOVO PEDIDO - COOKIE HOUSE*%0A------------------%0A`;
    carrinho.forEach(it => msg += `🍪 ${it.quantidade}x ${it.nome} - R$ ${(it.preco * it.quantidade).toFixed(2)}%0A`);
    msg += `------------------%0A*TOTAL: R$ ${total}*`;
    window.open(`https://wa.me/${WA_NUMBER}?text=${msg}`, "_blank");
}

/* --- MINI GAME NINJA --- */
let gameOn = false, score = 0, timeLeft = 45;
let spawnTimer, animId, timerInterval;
let goodCookies = [], badCookies = [];

function initminiGame() {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const secret = document.getElementById("secretCookie");
    const gameDiv = document.getElementById("cookieGame");

    function spawn() {
        if(!gameOn) return;
        const obj = { x: Math.random() * (canvas.width - 40) + 20, y: -20, r: 18, speed: 2 + Math.random() * 3 };
        if (Math.random() < 0.2) badCookies.push(obj); else goodCookies.push(obj);
    }

    function update() {
        if (!gameOn) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#8B4513";
        goodCookies.forEach((g, i) => {
            g.y += g.speed;
            ctx.beginPath();
            ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
            ctx.fill();
            if (g.y > canvas.height) goodCookies.splice(i,1);
        });
        ctx.fillStyle = "#333";
        badCookies.forEach((b, i) => {
            b.y += b.speed;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fill();
            if (b.y > canvas.height) badCookies.splice(i,1);
        });
        animId = requestAnimationFrame(update);
    }

    canvas.onclick = (e) => {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left, my = e.clientY - rect.top;
        goodCookies.forEach((g, i) => { if (Math.hypot(mx-g.x, my-g.y) < g.r + 10) { score++; goodCookies.splice(i,1); document.getElementById("score").textContent = score; }});
        badCookies.forEach((b, i) => { if (Math.hypot(mx-b.x, my-b.y) < b.r + 10) { timeLeft -= 5; badCookies.splice(i,1); toast("-5 seg! 😱"); }});
    };

    secret?.addEventListener("click", () => {
        let clicks = parseInt(secret.dataset.clicks || 0) + 1;
        secret.dataset.clicks = clicks;
        if (clicks >= 5) { secret.dataset.clicks = 0; startGame(); }
    });

    function startGame() {
        gameOn = true; score = 0; timeLeft = 45; goodCookies = []; badCookies = [];
        gameDiv.classList.remove("hidden");
        spawnTimer = setInterval(spawn, 700);
        timerInterval = setInterval(() => { timeLeft--; if(timeLeft <= 0) stopGame(); }, 1000);
        update();
    }

    function stopGame() {
        gameOn = false; gameDiv.classList.add("hidden");
        clearInterval(spawnTimer); clearInterval(timerInterval);
        toast(`Fim de jogo! Pontos: ${score}`);
    }
    document.getElementById("CloseGame")?.addEventListener("click", stopGame);
}


document.addEventListener("DOMContentLoaded", () => {
    initdarkMode();
    if (document.getElementById("listaSabores")) renderSaboreslist();
    if (document.getElementById("listaCombos")) renderCombosList();
    if (document.getElementById("listaPedidos")) carregarPedido();
    atualizarContadoresGlobais();
    initminiGame();
    
    document.getElementById("buscaInput")?.addEventListener("input", e => renderSaboreslist(e.target.value.trim()));
    
    document.getElementById("showFavs")?.addEventListener("click", function() {
        const active = this.dataset.active === "1";
        this.dataset.active = active ? "0" : "1";
        this.textContent = active ? "Filtrar Favoritos 👄" : "Mostrar Todos 🍪";
        renderSaboreslist(active ? "" : "fav");
    });
});