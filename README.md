# Portal Mandacaru Tech - Extensão

Portal educacional desenvolvido pela turma de **ACEX I** do curso de **Bacharelado em Ciência da Computação** do **IFBA — Campus Paulo Afonso**, reunindo minicursos gratuitos e e-books introdutórios de computação.

## Estrutura do Projeto

```text
├── index.html                  # Página inicial (hero, carrosséis e newsletter)
├── sobre-nos/
│   ├── sobre-nos.html          # Página institucional do projeto e do curso
│   └── sobre-nos.css
├── ebooks/
│   ├── ebooks.html             # Catálogo e filtros de e-books
│   └── ebooks.css
├── minicursos/
│   ├── cursos.html             # Catálogo e filtros de minicursos
│   ├── cursos.css
│   ├── curso_in.html           # Player de vídeo, playlist e materiais
│   └── curso_in.css
└── assets/
    ├── css/                    # variáveis, estilo global, animações e newsletter
    ├── js/                     # lógica das páginas e tema claro/escuro
    │   └── data/               # JSONs de catálogo e configuração de temas
    ├── imgs/                   # logos, ícone e capas locais
    └── pdf-ebooks/             # arquivos PDF dos e-books
```

## Como executar localmente

Como o portal utiliza `fetch()` para carregar os arquivos `.json`, **não abra o `index.html` diretamente com duplo clique (`file://`)**, pois o navegador bloqueia a leitura por política de CORS. Use um servidor local:

- **VS Code:** instale a extensão **Live Server**, clique com o botão direito em `index.html` e selecione *Open with Live Server*.
- **Python (terminal):** na pasta raiz do projeto, execute `python -m http.server 8000` e acesse `http://localhost:8000`.

## Como adicionar novos conteúdos

- **E-books:** adicione um novo objeto em `assets/js/data/ebooks.json`, salve a capa em `assets/imgs/` e o PDF em `assets/pdf-ebooks/`.
- **Minicursos:** adicione o card no catálogo em `assets/js/data/cursos.json` e a chave correspondente (mesmo valor de `link`) com a lista de aulas em `assets/js/data/minicurso.json`.

## Fluxo de Desenvolvimento

Este projeto utiliza um fluxo baseado em branches e Pull Requests para manter a organização do código.

### Clonar o projeto
```bash
git clone <url-do-repositorio>
cd nome-do-projeto
```

### Criar branch
```bash
git checkout -b minha-task
```

### Atualizar antes de começar uma task
```bash
git pull origin main
```

### Pull Request
Após finalizar a task:
- Envie sua branch para o GitHub (`git push -u origin minha-task`)
- Abra um Pull Request para `main`
- Descreva as alterações realizadas
- Aguarde review antes do merge
