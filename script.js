const PASTA = "assets/labstocker/";

// Cada tela do LabStocker: o print do computador, o do celular que combina e a legenda.
const TELAS = [
    { nome: "Painel", tela: "painel", celular: "painel", alt: "Painel inicial do LabStocker", legenda: "O que precisa de atenção hoje: frascos vencidos, pedidos e resíduos abertos." },
    { nome: "Estoque", tela: "estoque", celular: "estoque", alt: "Lista de frascos em estoque", legenda: "Cada frasco tem código, local, saldo e validade, com busca por nome, CAS ou lote." },
    { nome: "Pedidos", tela: "pedidos", celular: "frasco", alt: "Pedido de hidróxido de sódio entre laboratórios", legenda: "Um laboratório pede, o outro aprova, e a entrega é confirmada no sistema." },
    { nome: "Resíduos", tela: "residuos", celular: "frasco", alt: "Recipiente de resíduo e seus componentes", legenda: "O que foi usado vira resíduo identificado, até a coleta." },
    { nome: "Etiquetas com QR", tela: "etiquetas-qr", celular: "frasco", alt: "Folha de etiquetas com QR Code", legenda: "O frasco ganha uma etiqueta que abre a ficha dele pelo celular." },
    { nome: "Visão da rede", tela: "rede", celular: "painel", alt: "Painel da administração", legenda: "A administração acompanha o uso e os pedidos de todos os laboratórios." },
];
const CELULARES = { painel: "Painel do LabStocker no celular", estoque: "Estoque no celular", frasco: "Ficha de um frasco no celular" };

const $ = (seletor) => document.querySelector(seletor);
const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");

function criarImagem(arquivo, alt) {
    const img = new Image();
    img.src = PASTA + arquivo + ".webp";
    img.alt = alt;
    return img;
}

function montarLabstocker() {
    const monitor = $(".monitor");
    const celular = $(".celular");

    const telas = TELAS.map((t) => monitor.appendChild(criarImagem(t.tela, t.alt)));
    const celulares = Object.entries(CELULARES).map(([nome, alt]) => {
        const img = celular.appendChild(criarImagem("celular-" + nome, alt));
        img.dataset.nome = nome;
        return img;
    });
    const botoes = TELAS.map((t, i) => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.textContent = t.nome;
        botao.addEventListener("click", () => mostrar(i));
        return $(".abas").appendChild(botao);
    });

    function ligar(img, ativa) {
        img.classList.toggle("ativa", ativa);
        img.setAttribute("aria-hidden", String(!ativa));
    }

    function mostrar(escolhida) {
        telas.forEach((img, i) => ligar(img, i === escolhida));
        celulares.forEach((img) => ligar(img, img.dataset.nome === TELAS[escolhida].celular));
        botoes.forEach((botao, i) => botao.setAttribute("aria-pressed", String(i === escolhida)));
        $(".legenda").textContent = TELAS[escolhida].legenda;
    }
    mostrar(0);

    // Profundidade: o monitor e o celular se movem de leve, em sentidos opostos, com o mouse.
    const secao = $("#labstocker");
    function mover(x, y) {
        monitor.style.transform = `translate(${x * -8}px, ${y * -5}px)`;
        celular.style.transform = `translate(${x * 14}px, ${y * 9}px)`;
    }
    secao.addEventListener("pointermove", (e) => {
        if (semMovimento.matches || e.pointerType !== "mouse") return;
        const area = secao.getBoundingClientRect();
        mover(((e.clientX - area.left) / area.width) * 2 - 1, ((e.clientY - area.top) / area.height) * 2 - 1);
    });
    secao.addEventListener("pointerleave", () => mover(0, 0));
}

// Cada parte aparece quando a rolagem chega nela, uma vez só.
const ENTRADAS = {
    ".surge": [{ opacity: 0, transform: "translateY(32px)" }, { opacity: 1, transform: "none" }],
    ".abre": [{ clipPath: "inset(0 0 99% 0)" }, { clipPath: "inset(0)" }],
    ".celular": [{ transform: "translateY(45%)" }, { transform: "none" }],
};

function animarAoRolar() {
    if (semMovimento.matches || !("IntersectionObserver" in window)) return;
    const animacoes = new Map();

    // Quem entra na tela junto aparece em sequência, com um pequeno atraso entre um e outro.
    const observador = new IntersectionObserver((itens) => {
        itens.filter((item) => item.isIntersecting).forEach(({ target }, ordem) => {
            observador.unobserve(target);
            setTimeout(() => animacoes.get(target).play(), ordem * 110);
        });
    }, { rootMargin: "0px 0px -12% 0px" });

    for (const [seletor, quadros] of Object.entries(ENTRADAS)) {
        for (const elemento of document.querySelectorAll(seletor)) {
            // O que já está na tela ao abrir (ou ficou para cima) não se esconde.
            if (elemento.getBoundingClientRect().top < window.innerHeight) continue;
            const animacao = elemento.animate(quadros, { duration: 700, easing: "cubic-bezier(.2, .8, .3, 1)", fill: "backwards" });
            animacao.pause();
            animacoes.set(elemento, animacao);
            observador.observe(elemento);
        }
    }

    // Quem navega pelo teclado ou imprime a página vê tudo.
    const mostrarTudo = (dentro) => animacoes.forEach((animacao, el) => { if (!dentro || el.contains(dentro)) animacao.finish(); });
    document.addEventListener("focusin", (e) => mostrarTudo(e.target));
    window.addEventListener("beforeprint", () => mostrarTudo());
}

function ligarMemoria() {
    const memoria = $(".memoria");
    $("#compactar").addEventListener("click", (e) => {
        const compacta = memoria.classList.toggle("compacta");
        e.currentTarget.textContent = compacta ? "Espalhar de novo" : "Compactar memória";
        $("#memoria-estado").textContent = compacta ? "32 bytes livres num espaço só" : "32 bytes livres em 3 buracos";
    });
}

function ligarCopia() {
    const botao = $("#copiar");
    let espera;
    botao.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText($(".email").textContent);
            botao.textContent = "E-mail copiado";
        } catch {
            botao.textContent = "Selecione e copie o endereço";
        }
        clearTimeout(espera);
        espera = setTimeout(() => (botao.textContent = "Copiar e-mail"), 2500);
    });
}

montarLabstocker();
animarAoRolar();
ligarMemoria();
ligarCopia();
