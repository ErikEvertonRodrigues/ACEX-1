const pistaCursos = document.querySelector('#carrossel-cursos');
const pistaEbooks = document.querySelector('#carrossel-ebooks');

const estadoCursos = { indice: 0, pausado: false };
const estadoEbooks = { indice: 0, pausado: false };

function normalizarCaminhoRaiz(caminho) {
    if (!caminho) return '';
    if (/^https?:\/\//i.test(caminho)) return caminho;
    return caminho.replace(/^\.\.\/assets\//, './assets/');
}

function configurarPausaCarrossel(pista, estado) {
    if (!pista) return;
    pista.addEventListener('mouseenter', () => { estado.pausado = true; });
    pista.addEventListener('mouseleave', () => { estado.pausado = false; });
    pista.addEventListener('touchstart', () => { estado.pausado = true; }, { passive: true });
    pista.addEventListener('touchend', () => { estado.pausado = false; }, { passive: true });
}

async function carregarCursos() {
    try {
        const resposta = await fetch('./assets/js/data/cursos.json');
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        const cursos = await resposta.json();

        gerarCarrosselCursos(cursos);
        configurarPausaCarrossel(pistaCursos, estadoCursos);
        setInterval(() => moverCarrossel(pistaCursos, '.img-container', estadoCursos), 3000);
    } catch (erro) {
        console.error("Erro ao carregar o JSON de cursos:", erro);
    }
}

async function carregarEbooks() {
    try {
        const resposta = await fetch('./assets/js/data/ebooks.json');
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        const ebooks = await resposta.json();

        gerarCarrosselEbooks(ebooks);
        configurarPausaCarrossel(pistaEbooks, estadoEbooks);
        setInterval(() => moverCarrossel(pistaEbooks, '.ebook-card', estadoEbooks), 3500);
    } catch (erro) {
        console.error("Erro ao carregar o JSON de e-books:", erro);
    }
}

function gerarCardCurso(curso) {
    const tagColor = (curso.categoria || '')
        .toLowerCase()
        .replace(/\s+/g, '-');
    const imagem = normalizarCaminhoRaiz(curso.imagem);
    const horas = curso.horas ? `<span class="horas">${curso.horas}h</span>` : '';

    return `
        <a class="img-container" href="./minicursos/curso_in.html?curso=${encodeURIComponent(curso.link)}">
            <img src="${imagem}" alt="Capa do curso ${curso.titulo}">
            ${horas}
            <p class="title">${curso.titulo}</p>
            <span class="tag ${tagColor}">${curso.categoria}</span>
        </a>
    `;
}

function gerarCardEbook(ebook) {
    const tagColor = (ebook.categoria || '')
        .toLowerCase()
        .replace(/\s+/g, '-');
    const imagem = normalizarCaminhoRaiz(ebook.imagem);

    return `
        <a class="img-container ebook-card" href="./ebooks/ebooks.html">
            <img src="${imagem}" alt="Capa do E-book: ${ebook.titulo}">
            <span class="tag ${tagColor}">${ebook.categoria}</span>
        </a>
    `;
}

function gerarCarrosselCursos(listaCursos) {
    if (!pistaCursos) return;
    pistaCursos.innerHTML = listaCursos
        .filter(curso => curso.destaque === true)
        .map(curso => gerarCardCurso(curso))
        .join('');
}

function gerarCarrosselEbooks(listaEbooks) {
    if (!pistaEbooks) return;
    pistaEbooks.innerHTML = listaEbooks
        .filter(ebook => ebook.destaque === true)
        .map(ebook => gerarCardEbook(ebook))
        .join('');
}

function moverCarrossel(pista, classeCard, estado) {
    if (!pista || estado.pausado) return;

    const cards = pista.querySelectorAll(classeCard);
    if (cards.length === 0) return;

    const espacoEntreCards = 18;
    const larguraCard = cards[0].offsetWidth + espacoEntreCards;
    if (larguraCard <= espacoEntreCards) return;

    const cardsVisiveis = Math.max(1, Math.floor((pista.offsetWidth + espacoEntreCards) / larguraCard));
    if (cards.length <= cardsVisiveis) return;

    const indiceMaximo = Math.max(0, cards.length - cardsVisiveis);
    estado.indice = Math.round(pista.scrollLeft / larguraCard) + 1;

    if (estado.indice > indiceMaximo) {
        estado.indice = 0;
    }

    pista.scrollTo({
        left: estado.indice * larguraCard,
        behavior: 'smooth'
    });
}

carregarCursos();
carregarEbooks();
