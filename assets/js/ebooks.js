import { applyTheme, getSavedTheme } from "./script.js";

let ebooks = [];
let quantidadeExibida = 8;

const filtrosSelecionados = new Set();

const filterForm = document.querySelector('.filters__form');
const inputBusca = document.querySelector('#busca');

const btnTodos = document.querySelector('#todos');
const btnLimpar = document.querySelector('#limpar');
const btnCarregarMais = document.querySelector('.carregar_mais');
const containerCards = document.querySelector('.content');
const contadorEbooks = document.querySelector('#contador-ebooks');
const botoesFiltro = document.querySelectorAll('.btn-filtros');

function normalizarCaminhoSubpagina(caminho) {
    if (!caminho) return '';
    if (/^https?:\/\//i.test(caminho)) return caminho;
    return caminho.replace(/^\.\/assets\//, '../assets/');
}

async function carregarEbooks() {
    try {
        const resposta = await fetch('../assets/js/data/ebooks.json');
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        ebooks = await resposta.json();

        gerarEbooks(ebooks.slice(0, quantidadeExibida));
        atualizarContador(ebooks.length);
        atualizarBotaoCarregarMais();
    } catch (erro) {
        console.error('Erro ao carregar o JSON de e-books:', erro);
        if (containerCards) {
            containerCards.innerHTML = `
                <div class="sem-resultados">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <h3>Não foi possível carregar os e-books</h3>
                    <p>Verifique sua conexão ou tente recarregar a página.</p>
                </div>
            `;
        }
    }
}

function atualizarContador(quantidade) {
    if (contadorEbooks) {
        contadorEbooks.textContent = quantidade;
    }
}

function atualizarBotaoCarregarMais() {
    if (!btnCarregarMais) return;
    const buscaAtiva = inputBusca && inputBusca.value.trim() !== '';
    const filtrosAtivos = filtrosSelecionados.size > 0;

    if (buscaAtiva || filtrosAtivos || quantidadeExibida >= ebooks.length) {
        btnCarregarMais.style.display = 'none';
        return;
    }

    btnCarregarMais.style.display = 'block';
}

function aplicarFiltros() {
    const termoBuscado = (inputBusca?.value || '').toLowerCase().trim();

    const ebooksFiltrados = ebooks.filter(ebook => {
        const tituloOk = (ebook.titulo || '').toLowerCase().includes(termoBuscado);
        const categoriaEbook = (ebook.categoria || '').toLowerCase();
        const categoriaOk =
            filtrosSelecionados.size === 0 ||
            filtrosSelecionados.has(categoriaEbook);

        return tituloOk && categoriaOk;
    });

    gerarEbooks(ebooksFiltrados);
    atualizarContador(ebooksFiltrados.length);

    if (btnCarregarMais) {
        btnCarregarMais.style.display = 'none';
    }
}

function resetarFiltros() {
    filtrosSelecionados.clear();
    botoesFiltro.forEach(botao => botao.classList.remove('ativo'));

    if (inputBusca) inputBusca.value = '';
    quantidadeExibida = 8;

    gerarEbooks(ebooks.slice(0, quantidadeExibida));
    atualizarContador(ebooks.length);
    atualizarBotaoCarregarMais();
}

function gerarCard(ebook) {
    const tagColor = (ebook.categoria || '')
        .toLowerCase()
        .replace(/\s+/g, '-');

    const caminhoImagem = normalizarCaminhoSubpagina(ebook.imagem);
    const caminhoPdf = normalizarCaminhoSubpagina(ebook.pdf);

    return `
        <div class="card bg-senary" data-pdf="${caminhoPdf}">
            <span class="tag ${tagColor}">
                ${ebook.categoria}
            </span>

            <img
                class="card-image"
                src="${caminhoImagem}"
                alt="${ebook.titulo}"
            >

            <div class="card-info">
                <h2 class="color-primary">${ebook.titulo}</h2>

                <p class="autor color-primary">${ebook.autor}</p>

                <p class="color-primary">
                    <i class="fa-regular fa-file-lines"></i>
                    ${ebook.paginas} páginas
                </p>

                <a class="download" href="${caminhoPdf}" download="${ebook.titulo}.pdf">
                    <i class="fa-solid fa-download"></i>
                    Baixar PDF
                </a>
            </div>
        </div>
    `;
}

function gerarEbooks(lista) {
    if (!containerCards) return;

    if (lista.length === 0) {
        containerCards.innerHTML = `
            <div class="sem-resultados">
                <i class="fa-solid fa-book-open"></i>
                <h3>Nenhum e-book encontrado</h3>
                <p>Tente buscar outro termo ou limpar os filtros selecionados.</p>
            </div>
        `;
        return;
    }

    containerCards.innerHTML = lista.map(ebook => gerarCard(ebook)).join('');
    applyTheme(getSavedTheme());
}

inputBusca?.addEventListener('input', aplicarFiltros);

filterForm?.addEventListener('submit', (event) => {
    event.preventDefault();
});

// Clicar no card abre o e-book online; o botão "Baixar PDF" segue baixando direto
containerCards?.addEventListener('click', (evento) => {
    if (evento.target.closest('.download')) return;

    const card = evento.target.closest('.card[data-pdf]');
    if (card && card.dataset.pdf) {
        window.open(card.dataset.pdf, '_blank', 'noopener,noreferrer');
    }
});

botoesFiltro.forEach(botao => {
    botao.addEventListener('click', () => {
        if (botao.id === 'todos' || botao.id === 'limpar') return;

        const categoria = (botao.dataset.categoria || botao.textContent)
            .trim()
            .toLowerCase();

        if (filtrosSelecionados.has(categoria)) {
            filtrosSelecionados.delete(categoria);
            botao.classList.remove('ativo');
        } else {
            filtrosSelecionados.add(categoria);
            botao.classList.add('ativo');
        }

        aplicarFiltros();
    });
});

btnTodos?.addEventListener('click', resetarFiltros);
btnLimpar?.addEventListener('click', resetarFiltros);

btnCarregarMais?.addEventListener('click', () => {
    quantidadeExibida += 8;
    gerarEbooks(ebooks.slice(0, quantidadeExibida));
    atualizarContador(ebooks.length);
    atualizarBotaoCarregarMais();
});

carregarEbooks();
