import { applyTheme, getSavedTheme } from "./script.js";

document.addEventListener("DOMContentLoaded", () => {
    const urlParams = new URLSearchParams(window.location.search);
    const cursoChave = urlParams.get("curso") || "python";

    const cursoTituloPrincipal = document.getElementById("curso-titulo-principal");
    const playlistContainer = document.getElementById("playlist-dinamica");
    const videoPlayer = document.getElementById("video-player");
    const videoContainer = document.querySelector(".video-container");
    const tituloAula = document.getElementById("titulo-aula");
    const conteudoAula = document.getElementById("conteudo-aula");
    const btnProximaAula = document.getElementById("btn-proxima-aula");
    const areaConteudo = document.querySelector(".conteudo");
    const sidebar = document.querySelector(".sidebar");
    const openSidebarBtn = document.querySelector(".open-sidebar");

    let aulas = [];
    let aulaAtual = 0;

    function fecharSidebarMobile() {
        if (sidebar?.classList.contains("open")) {
            sidebar.classList.remove("open");
            openSidebarBtn?.classList.remove("hidden");
        }
    }

    function atualizarBotaoProxima() {
        if (!btnProximaAula) return;
        btnProximaAula.disabled = aulas.length === 0 || aulaAtual >= aulas.length - 1;
    }

    function exibirEstadoIndisponivel(titulo, mensagem) {
        if (cursoTituloPrincipal) cursoTituloPrincipal.textContent = titulo;
        if (tituloAula) tituloAula.textContent = titulo;
        if (videoContainer) videoContainer.style.display = "none";
        if (conteudoAula) {
            conteudoAula.innerHTML = `<p class="color-primary">${mensagem}</p>`;
        }
        atualizarBotaoProxima();
        applyTheme(getSavedTheme());
    }

    function atualizarPlayer(aula, index) {
        aulaAtual = index;

        if (videoContainer) {
            videoContainer.style.display = aula.videoUrl ? "block" : "none";
        }

        if (videoPlayer) {
            videoPlayer.src = aula.videoUrl || "";
        }

        if (tituloAula) {
            tituloAula.textContent = `${index + 1}. ${aula.titulo || "Aula sem título"}`;
        }

        if (conteudoAula) {
            const materiaisHTML = aula.materiais && aula.materiais.length > 0
                ? aula.materiais.map(material => `
                    <li>
                        <a href="${material.link}" target="_blank" rel="noopener noreferrer">
                            <i class="fa-solid fa-file-arrow-down"></i> ${material.nome}
                        </a>
                    </li>
                `).join("")
                : "<li>Nenhum material disponível.</li>";

            conteudoAula.innerHTML = `
                <div class="tabs">
                    <button class="tab-btn active color-primary" type="button" data-tab="sobre">
                        Sobre esta aula
                    </button>

                    <button class="tab-btn color-primary" type="button" data-tab="materiais">
                        Materiais de apoio
                    </button>
                </div>

                <div class="tab-content active" id="sobre">
                    ${aula.conteudo || "<p>Conteúdo não disponível.</p>"}
                </div>

                <div class="tab-content" id="materiais">
                    <ul class="lista-materiais">
                        ${materiaisHTML}
                    </ul>
                </div>
            `;

            applyContentTheme(conteudoAula);
            applyTheme(getSavedTheme());

            const botoes = conteudoAula.querySelectorAll(".tab-btn");
            botoes.forEach(botao => {
                botao.addEventListener("click", () => {
                    conteudoAula.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
                    conteudoAula.querySelectorAll(".tab-content").forEach(tab => tab.classList.remove("active"));

                    botao.classList.add("active");
                    const aba = botao.dataset.tab;
                    conteudoAula.querySelector(`#${aba}`)?.classList.add("active");
                });
            });
        }

        document.querySelectorAll(".playlist-item").forEach(item => {
            item.classList.remove("active");
        });

        const itemAtual = document.querySelector(`.playlist-item[data-index="${index}"]`);
        if (itemAtual) {
            itemAtual.classList.add("active");
        }

        atualizarBotaoProxima();
        fecharSidebarMobile();
        areaConteudo?.scrollTo({ top: 0, behavior: "smooth" });
    }

    fetch("../assets/js/data/minicurso.json")
        .then(response => {
            if (!response.ok) {
                throw new Error("Não foi possível carregar o arquivo JSON.");
            }
            return response.json();
        })
        .then(dados => {
            const cursoSelecionado = dados[cursoChave];

            if (!cursoSelecionado || !Array.isArray(cursoSelecionado.aulas) || cursoSelecionado.aulas.length === 0) {
                exibirEstadoIndisponivel(
                    "Curso não encontrado",
                    "Este minicurso não está disponível no momento. Volte ao catálogo para explorar os cursos publicados."
                );
                return;
            }

            aulas = cursoSelecionado.aulas;

            if (cursoTituloPrincipal) {
                cursoTituloPrincipal.textContent = cursoSelecionado.nomeCurso;
            }

            if (playlistContainer) {
                playlistContainer.innerHTML = "";

                aulas.forEach((aula, index) => {
                    const li = document.createElement("li");
                    li.classList.add("playlist-item");
                    li.dataset.index = index;

                    const tempoLimpo = (aula.tempo || "").replace(/^Dura[cç][aã]o:\s*/i, "").trim() || "--:--";

                    li.innerHTML = `
                        <span class="item-title color-primary">
                            ${aula.titulo || "Aula sem título"}
                        </span>
                        <span class="item-time color-primary">
                            ${tempoLimpo}
                        </span>
                    `;

                    li.addEventListener("click", () => atualizarPlayer(aula, index));
                    playlistContainer.appendChild(li);
                });
            }

            atualizarPlayer(aulas[0], 0);

            btnProximaAula?.addEventListener("click", () => {
                if (aulaAtual < aulas.length - 1) {
                    aulaAtual++;
                    atualizarPlayer(aulas[aulaAtual], aulaAtual);
                }
            });
        })
        .catch(error => {
            console.error("Erro ao processar a playlist dinâmica:", error);
            exibirEstadoIndisponivel(
                "Erro ao carregar o curso",
                "Não foi possível carregar as aulas agora. Tente recarregar a página."
            );
        });
});

export function applyContentTheme(container) {
    container
        .querySelectorAll("h2, h3, p, li")
        .forEach(el => el.classList.add("color-primary"));
}
