import { applyTheme, getSavedTheme } from "./script.js";

let cursos = [];
let quantidadeExibida = 8;
const filtrosSelecionados = new Set();

const filterForm = document.querySelector('.filters__form');
const inputBusca = document.querySelector('#busca');
const contadorCursos = document.querySelector('#contador-cursos');
const btnCarregarMais = document.querySelector('.carregar_mais');
const containerCards = document.querySelector('#cards_cursos');

const btnTodos = document.querySelector('#todos');
const btnLimpar = document.querySelector('#limpar');
const botoesFiltro = document.querySelectorAll('.btn-filtros');

function normalizarCaminhoSubpagina(caminho) {
    if (!caminho) return '';
    if (/^https?:\/\//i.test(caminho)) return caminho;
    return caminho.replace(/^\.\/assets\//, '../assets/');
}

async function carregarCursos() {
    try {
        const resposta = await fetch('../assets/js/data/cursos.json');
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        cursos = await resposta.json();

        gerarCursos(cursos.slice(0, quantidadeExibida));
        atualizarContador(cursos.length);
        atualizarBotaoCarregarMais();
    } catch (erro) {
        console.error("Erro ao carregar o JSON de minicursos:", erro);
        if (containerCards) {
            containerCards.innerHTML = `
                <div class="sem-resultados">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <h3>Não foi possível carregar os minicursos</h3>
                    <p>Verifique sua conexão ou tente recarregar a página.</p>
                </div>
            `;
        }
    }
}

function atualizarContador(qtd) {
    if (contadorCursos) {
        contadorCursos.textContent = qtd;
    }
}

function atualizarBotaoCarregarMais() {
    if (!btnCarregarMais) return;
    const buscaAtiva = inputBusca && inputBusca.value.trim() !== '';
    const filtrosAtivos = filtrosSelecionados.size > 0;

    if (buscaAtiva || filtrosAtivos || quantidadeExibida >= cursos.length) {
        btnCarregarMais.style.display = 'none';
        return;
    }

    btnCarregarMais.style.display = 'block';
}

function aplicarFiltros() {
    const termoBuscado = (inputBusca?.value || '').toLowerCase().trim();

    const cursosFiltrados = cursos.filter(curso => {
        const titulo = (curso.titulo || '').toLowerCase();
        const categoria = (curso.categoria || '').toLowerCase();

        const tituloOk = titulo.includes(termoBuscado);
        const categoriaOk =
            filtrosSelecionados.size === 0 ||
            Array.from(filtrosSelecionados).some(cat => categoria.includes(cat));

        return tituloOk && categoriaOk;
    });

    gerarCursos(cursosFiltrados);
    atualizarContador(cursosFiltrados.length);

    if (btnCarregarMais) {
        btnCarregarMais.style.display = 'none';
    }
}

function resetarFiltros() {
    filtrosSelecionados.clear();
    botoesFiltro.forEach(btn => btn.classList.remove('ativo'));

    if (inputBusca) inputBusca.value = '';
    quantidadeExibida = 8;

    gerarCursos(cursos.slice(0, quantidadeExibida));
    atualizarContador(cursos.length);
    atualizarBotaoCarregarMais();
}

function gerarCard(curso) {
    const tagColor = (curso.categoria || '')
        .toLowerCase()
        .replace(/\s+/g, '-');
    const imagem = normalizarCaminhoSubpagina(curso.imagem);

    return `
        <a href="curso_in.html?curso=${encodeURIComponent(curso.link)}" class="course-card">
            <article class="card_curso bg-senary">
                <div class="dados" style="background-image: url('${imagem}')">
                    <span class="tag ${tagColor}">
                        ${curso.categoria}
                    </span>
                </div>

                <div class="card__body">
                    <h3 class="color-primary">${curso.titulo}</h3>
                    <p class="color-primary">${curso.descricao}</p>
                    <span><i class="fa-regular fa-clock"></i> ${curso.horas} horas</span>
                </div>
            </article>
        </a>
    `;
}

function gerarCursos(listaCursos) {
    if (!containerCards) return;

    if (listaCursos.length === 0) {
        containerCards.innerHTML = `
            <div class="sem-resultados">
                <i class="fa-solid fa-play"></i>
                <h3>Nenhum minicurso encontrado</h3>
                <p>Tente buscar outro termo ou limpar os filtros selecionados.</p>
            </div>
        `;
        return;
    }

    containerCards.innerHTML = listaCursos.map(curso => gerarCard(curso)).join('');
    applyTheme(getSavedTheme());
}

inputBusca?.addEventListener('input', aplicarFiltros);

filterForm?.addEventListener('submit', (event) => {
    event.preventDefault();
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
    gerarCursos(cursos.slice(0, quantidadeExibida));
    atualizarContador(cursos.length);
    atualizarBotaoCarregarMais();
});

carregarCursos();
