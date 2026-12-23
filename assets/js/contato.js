const formContato = document.querySelector("#form");
const inputEmail = document.querySelector("#email");
const inputTelefone = document.querySelector("#telefone");

// Elemento de feedback visual logo abaixo do formulário
const feedbackEl = document.createElement("p");
feedbackEl.style.marginTop = "10px";
feedbackEl.style.fontSize = "0.9rem";
feedbackEl.style.fontWeight = "600";
feedbackEl.style.display = "none";
formContato?.parentElement.appendChild(feedbackEl);

function estaEmModoEscuro() {
    try {
        return localStorage.getItem("theme") === "dark";
    } catch {
        return Boolean(document.querySelector(".bg-dark-primary"));
    }
}

function mostrarFeedback(mensagem, sucesso = true) {
    const dark = estaEmModoEscuro();
    feedbackEl.textContent = mensagem;
    if (sucesso) {
        feedbackEl.style.color = dark ? "var(--verde-claro, #A7CF38)" : "var(--verde-escuro, #527A19)";
    } else {
        feedbackEl.style.color = dark ? "var(--coral-dark, #F07178)" : "var(--coral-destaque, #B8333A)";
    }
    feedbackEl.style.display = "block";
}

// Máscara automática para WhatsApp/telefone brasileiro:
// 10 dígitos -> (XX) XXXX-XXXX | 11 dígitos -> (XX) XXXXX-XXXX
inputTelefone?.addEventListener("input", (e) => {
    let valor = e.target.value.replace(/\D/g, "").slice(0, 11);

    if (valor.length > 10) {
        valor = `(${valor.slice(0, 2)}) ${valor.slice(2, 7)}-${valor.slice(7)}`;
    } else if (valor.length > 6) {
        valor = `(${valor.slice(0, 2)}) ${valor.slice(2, 6)}-${valor.slice(6)}`;
    } else if (valor.length > 2) {
        valor = `(${valor.slice(0, 2)}) ${valor.slice(2)}`;
    } else if (valor.length > 0) {
        valor = `(${valor}`;
    }

    e.target.value = valor;
});

formContato?.addEventListener("submit", async (e) => {
    e.preventDefault();
    feedbackEl.style.display = "none";

    const botao = formContato.querySelector('button[type="submit"]');
    const email = (inputEmail?.value || "").trim();
    const telefoneFormatado = (inputTelefone?.value || "").trim();
    const telefoneNumeros = telefoneFormatado.replace(/\D/g, "");

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!emailValido) {
        mostrarFeedback("Por favor, insira um endereço de e-mail válido.", false);
        inputEmail?.focus();
        return;
    }

    if (telefoneNumeros.length < 10 || telefoneNumeros.length > 11) {
        mostrarFeedback("Informe um WhatsApp válido com DDD (ex: 75 99999-9999).", false);
        inputTelefone?.focus();
        return;
    }

    const formData = new URLSearchParams();
    formData.append("email", email);
    formData.append("telefone", telefoneFormatado);

    if (botao) botao.disabled = true;
    const textoOriginal = botao?.textContent || "Inscrever-se";
    if (botao) botao.textContent = "Enviando...";

    try {
        const resposta = await fetch(
            "https://script.google.com/macros/s/AKfycbybEdePOnhbX7Cd_raOJ69Eo-J6m3WGm9Ejc1kKGwmJbiYR_7TslzI1bMTrL_D8fVxlxA/exec",
            {
                method: "POST",
                body: formData
            }
        );

        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }

        const resultado = await resposta.json();
        mostrarFeedback(resultado.mensagem || "Inscrição realizada com sucesso!", resultado.sucesso);

        if (resultado.sucesso) {
            formContato.reset();
        }
    } catch (erro) {
        mostrarFeedback("Não foi possível concluir a inscrição agora. Tente novamente.", false);
        console.error(erro);
    } finally {
        if (botao) {
            botao.disabled = false;
            botao.textContent = textoOriginal;
        }
    }
});
