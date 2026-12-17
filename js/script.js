    let ultimoTextoCopia = "";

    function embaralhar(array) {
      const copia = [...array];
      for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
      }
      return copia;
    }

    function realizarSorteio() {
      const texto = document.getElementById("lista").value;
      const vagas = parseInt(document.getElementById("qtd").value, 10) || 12;
      const limitePote = parseInt(document.getElementById("limite-pote").value, 10) || 0;

      const linhas = texto
        .split("\n")
        .map(l => l.trim())
        .filter(l => l.length > 0);

      if (linhas.length === 0) {
        alert("Cole pelo menos uma indicação no formato: Pessoa - Livro");
        return;
      }

      const grupos = {};
      let totalLivrosValidos = 0;

      linhas.forEach(linha => {
        const match = linha.match(/^([^-:,]+)[-:,]\s*(.+)$/);
        let pessoa, livro;

        if (match) {
          pessoa = match[1].trim();
          livro = match[2].trim();
        } else {
          pessoa = "Sem nome";
          livro = linha;
        }

        const chave = pessoa.toLowerCase();
        if (!grupos[chave]) {
          grupos[chave] = {
            nomeExibicao: pessoa,
            livros: []
          };
        }
        grupos[chave].livros.push({
          titulo: livro,
          autor: pessoa,
          doPote: false
        });
        totalLivrosValidos++;
      });

      const participantes = [];
      const livrosPoteColetivo = [];
      let pessoasNoPote = 0;

      Object.values(grupos).forEach(g => {
        if (limitePote > 0 && g.livros.length <= limitePote) {
          pessoasNoPote++;
          g.livros.forEach(item => {
            item.doPote = true;
            livrosPoteColetivo.push(item);
          });
        } else {
          participantes.push({
            nome: g.nomeExibicao,
            livros: embaralhar(g.livros)
          });
        }
      });

      if (livrosPoteColetivo.length > 0) {
        participantes.push({
          nome: "Pote Coletivo",
          livros: embaralhar(livrosPoteColetivo)
        });
      }

      const sorteados = [];
      let rodadaAtual = 1;

      while (sorteados.length < vagas) {
        const ordemRodada = embaralhar(participantes);
        let alguemSorteadoNaRodada = false;

        for (const p of ordemRodada) {
          if (sorteados.length >= vagas) break;

          if (p.livros.length > 0) {
            const itemEscolhido = p.livros.shift();
            sorteados.push({
              livro: itemEscolhido.titulo,
              pessoa: itemEscolhido.autor,
              doPote: itemEscolhido.doPote,
              rodada: rodadaAtual
            });
            alguemSorteadoNaRodada = true;
          }
        }

        if (!alguemSorteadoNaRodada) break;
        rodadaAtual++;
      }

      const totalPessoasReais = Object.keys(grupos).length;
      renderizarResultado(sorteados, totalPessoasReais, totalLivrosValidos, pessoasNoPote, limitePote);
    }

    function renderizarResultado(sorteados, totalPessoas, totalLivros, pessoasNoPote, limitePote) {
      const area = document.getElementById("area-resultado");
      const resumo = document.getElementById("resumo");
      const listaEl = document.getElementById("lista-sorteados");

      const pessoasContempladas = new Set(sorteados.map(s => s.pessoa.toLowerCase())).size;

      let textoPote = "";
      if (limitePote > 0 && pessoasNoPote > 0) {
        textoPote = `<br>• <strong>Pote Coletivo:</strong> ${pessoasNoPote} participante(s) com até ${limitePote} indicação(ões) foram agrupados em um envelope único.`;
      }

      resumo.innerHTML = `
        <strong>Resumo:</strong> ${sorteados.length} livro(s) sorteado(s) de ${totalLivros} indicações. 
        <strong>${pessoasContempladas}</strong> de <strong>${totalPessoas}</strong> participantes foram contemplados.${textoPote}
      `;

      listaEl.innerHTML = "";
      const linhasTexto = ["📚 *Livros Sorteados:*\n"];

      sorteados.forEach((item, index) => {
        const li = document.createElement("li");
        const tagPote = item.doPote ? `<span class="badge pool">Pote Coletivo</span>` : "";

        li.innerHTML = `
          <strong>${escapeHtml(item.livro)}</strong>
          <span class="badge">${escapeHtml(item.pessoa)}</span>
          ${tagPote}
          <span class="round-tag">(Rodada ${item.rodada})</span>
        `;
        listaEl.appendChild(li);

        const sufixoPote = item.doPote ? " [Pote Coletivo]" : "";
        linhasTexto.push(`${index + 1}. *${item.livro}* — _${item.pessoa}_${sufixoPote}`);
      });

      ultimoTextoCopia = linhasTexto.join("\n");
      area.classList.remove("hidden");
    }

    function copiarResultado() {
      if (!ultimoTextoCopia) return;
      navigator.clipboard.writeText(ultimoTextoCopia).then(() => {
        const btn = document.getElementById("btn-copiar");
        const original = btn.innerText;
        btn.innerText = "✅ Copiado!";
        setTimeout(() => (btn.innerText = original), 2000);
      });
    }

    function escapeHtml(str) {
      return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }
