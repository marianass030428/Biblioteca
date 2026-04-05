# LEITURA — Biblioteca Pessoal

> Uma biblioteca pessoal interativa com tema **Noite & Estrelas**, rodando 100% no navegador — sem banco de dados.

---

## ✦ Funcionalidades

### Estante
- Visualização em estante com **3 arcos** estilo biblioteca clássica
- Lombadas de livros com **cores, espessura e texto personalizáveis**
- Distribuição automática por prateleira (sem overflow)
- **Arrastar e soltar** para reorganizar os livros
- Aviso de "prateleira cheia" ao tentar mover além da capacidade

### Catalogar
- Campos: título, autor, mês/ano de leitura, avaliação (★), gênero, status e notas pessoais
- Upload de imagem da capa
- Preview da lombada em tempo real

### Coleção
- Grid de 3 colunas com capa, título, autor e avaliação
- **Abas por ano** para filtrar a leitura de cada período
- **Busca em tempo real** por título ou autor

### Estatísticas
- Total de livros, média de estrelas, mês mais produtivo
- Gráfico de barras de leituras por ano
- Distribuição por status e gênero

### Dados
- Tudo salvo no `localStorage` do navegador
- **Exportar backup** em JSON
- **Importar backup** com mesclagem inteligente (sem duplicatas)

### Visual
- Tema **Noite & Estrelas** — azul meia-noite, roxo e dourado
- Cursor personalizado com rastro de estrelas animadas ✦
- Lua decorativa que muda de brilho conforme o horário
- Transições suaves entre páginas
- Efeito parallax 3D na capa dos livros

---

## 🚀 Como usar

### Localmente
Basta baixar o repositório e abrir o `index.html` no navegador:

```bash
git clone https://github.com/SEU_USUARIO/biblioteca-pessoal.git
cd biblioteca-pessoal
# abra o index.html no seu navegador
```

### GitHub Pages
1. Faça o fork ou clone deste repositório
2. Vá em **Settings → Pages**
3. Em **Source**, selecione `main` branch e pasta `/root`
4. Clique em **Save**
5. Acesse `https://SEU_USUARIO.github.io/biblioteca-pessoal`

---

## 🛠 Tecnologias

- HTML5 + CSS3 + JavaScript puro (vanilla)
- Fontes: [Cinzel](https://fonts.google.com/specimen/Cinzel), [Playfair Display](https://fonts.google.com/specimen/Playfair+Display), [DM Sans](https://fonts.google.com/specimen/DM+Sans) via Google Fonts
- Canvas API para animações de estrelas e cursor
- localStorage para persistência de dados
- Sem dependências externas, sem frameworks

---

## 📄 Licença

MIT — use, modifique e distribua à vontade.
