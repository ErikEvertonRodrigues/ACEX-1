import { themes } from "./data/themes.js";

const hamburguer = document.querySelector(".hamburguer-container");
const navigation = document.querySelector(".navigation-mob");

function toggleMenu() {
    hamburguer?.classList.toggle("active");
    navigation?.classList.toggle("active");
}

hamburguer?.addEventListener("click", toggleMenu);
hamburguer?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleMenu();
    }
});

const links = document.querySelectorAll('.nav-link');

function normalize(path) {
    let normalized = path.replace(/index\.html$/, '').replace(/\.html$/, '');
    if (normalized.endsWith('/') && normalized.length > 1) {
        normalized = normalized.slice(0, -1);
    }
    return normalized;
}

const currentPage = normalize(window.location.pathname);

links.forEach(link => {
    const path = normalize(link.pathname);
    if (path === currentPage) {
        link.classList.add('active');
    }
});

document.addEventListener('click', (event) => {
    if (!hamburguer || !navigation) return;
    const hamburguerClicked = hamburguer.contains(event.target);
    const navigationClicked = navigation.contains(event.target);

    if (!hamburguerClicked && !navigationClicked && navigation.classList.contains("active")) {
        toggleMenu();
    }
});

window.addEventListener('scroll', () => {
    if (hamburguer?.classList.contains('active') && navigation?.classList.contains('active')) {
        toggleMenu();
    }
});

/* ── Tema Claro / Escuro ────────────────────────────── */

const themeButton = document.querySelector(".theme-button");
const themeToggle = document.getElementById("theme-toggle");

const logo = document.querySelector('#logo');
const logoFooter = document.querySelector('#logo-footer');
const logoIfba = document.querySelector('#logo-ifba');

let isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
let savedTheme = null;

try {
    savedTheme = localStorage.getItem("theme");
} catch {
    savedTheme = null;
}

const classMap = {
    "bg-primary": "bg-dark-primary",
    "color-primary": "color-dark-primary",
    "bg-secondary": "bg-dark-secondary",
    "bg-tertiary": "bg-dark-tertiary",
    "bg-quaternary": "bg-dark-quaternary",
    "bg-quinary": "bg-dark-quinary",
    "bg-senary": "bg-dark-senary"
};

function swapThemes(toDark) {
    Object.entries(classMap).forEach(([light, dark]) => {
        const from = toDark ? light : dark;
        const to = toDark ? dark : light;

        document.querySelectorAll(`.${from}`).forEach(el => {
            el.classList.replace(from, to);
        });
    });
}

export function getSavedTheme() {
    try {
        const theme = localStorage.getItem("theme");
        if (theme === "dark" || theme === "light") return theme;
    } catch {
        // Ignora erro se localStorage estiver bloqueado
    }
    return isDark ? "dark" : "light";
}

export function applyTheme(theme) {
    const validTheme = theme === "dark" || theme === "light" ? theme : getSavedTheme();
    const currentTheme = themes[validTheme];
    if (!currentTheme) return;

    isDark = validTheme === "dark";

    try {
        localStorage.setItem("theme", validTheme);
    } catch {
        // Ignora erro se localStorage estiver bloqueado
    }

    if (themeToggle) themeToggle.checked = isDark;
    if (themeButton) themeButton.innerHTML = currentTheme.icon;
    if (logo) logo.src = currentTheme.logo;
    logoFooter?.setAttribute("src", currentTheme.logoFooter);
    logoIfba?.setAttribute("src", currentTheme.logoIfba);

    swapThemes(isDark);
}

function changeTheme() {
    applyTheme(isDark ? 'light' : 'dark');
}

themeButton?.addEventListener('click', changeTheme);
themeToggle?.addEventListener('change', (event) => {
    applyTheme(event.target.checked ? 'dark' : 'light');
});

applyTheme(savedTheme || (isDark ? "dark" : "light"));
