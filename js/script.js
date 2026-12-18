let ultimoTextoCopia = "";
let sorteioAtual = null;

const ALTURA_ITEM_ROLETA = 56;
const DURACAO_ROLETA_PESSOA = 2200;
const DURACAO_ROLETA_LIVRO = 2600;
const PAUSA_ENTRE_ROLETAS = 400;
const PAUSA_APOS_LIVRO = 700;
const CONTAGEM_REGRESSIVA_SEGUNDOS = 5;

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
            const opcoesPessoas = participantes.filter(x => x.livros.length > 0).map(x => x.nome);
            const opcoesLivros = p.livros.map(l => l.titulo);
            const itemEscolhido = p.livros.shift();
            sorteados.push({
               livro: itemEscolhido.titulo,
               pessoa: itemEscolhido.autor,
               doPote: itemEscolhido.doPote,
               rodada: rodadaAtual,
               origem: p.nome,
               opcoesPessoas,
               opcoesLivros
            });
            alguemSorteadoNaRodada = true;
         }
      }

      if (!alguemSorteadoNaRodada) break;
      rodadaAtual++;
   }

   const totalPessoasReais = Object.keys(grupos).length;
   iniciarAnimacaoSorteio(sorteados, () =>
      renderizarResultado(sorteados, totalPessoasReais, totalLivrosValidos, pessoasNoPote, limitePote)
   );
}

function iniciarAnimacaoSorteio(sorteados, aoFinalizar) {
   const estado = { cancelado: false };
   sorteioAtual = estado;
   document.getElementById("sorteio-overlay").classList.remove("hidden");
   document.body.classList.add("sorteio-aberto");

   animarSorteados(sorteados, estado).then(() => {
      if (estado.cancelado) return;
      fecharOverlaySorteio();
      aoFinalizar();
   });
}

async function animarSorteados(sorteados, estado) {
   const etapa = document.getElementById("sorteio-etapa");
   const titulo = document.getElementById("sorteio-titulo");
   const roletaPessoas = document.getElementById("roleta-pessoas");
   const roletaLivros = document.getElementById("roleta-livros");

   await contagemRegressiva(estado);
   if (estado.cancelado) return;

   for (let i = 0; i < sorteados.length; i++) {
      const item = sorteados[i];
      etapa.textContent = `Rodada ${item.rodada} · Livro ${i + 1} de ${sorteados.length}`;

      titulo.textContent = "Sorteando a pessoa";
      await girarRoleta(roletaPessoas, item.opcoesPessoas, item.origem, DURACAO_ROLETA_PESSOA);
      if (estado.cancelado) return;
      await esperar(PAUSA_ENTRE_ROLETAS);
      if (estado.cancelado) return;

      titulo.textContent = `Sorteando um livro de ${item.origem}`;
      await girarRoleta(roletaLivros, item.opcoesLivros, item.livro, DURACAO_ROLETA_LIVRO);
      if (estado.cancelado) return;
      await esperar(PAUSA_APOS_LIVRO);
      if (estado.cancelado) return;
   }
}

async function contagemRegressiva(estado) {
   const contagem = document.getElementById("sorteio-contagem");

   for (let n = CONTAGEM_REGRESSIVA_SEGUNDOS; n > 0; n--) {
      contagem.textContent = n;
      contagem.animate(
         [{ transform: "scale(1.4)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }],
         { duration: 700, easing: "ease-out" }
      );
      await esperar(1000);
      if (estado.cancelado) return;
   }
   contagem.textContent = "";
}

function girarRoleta(roleta, opcoes, alvo, duracao) {
   const faixa = roleta.querySelector(".roleta-faixa");
   const tamanho = opcoes.length;
   const voltas = tamanho > 30 ? 1 : 3;
   const indiceFinal = tamanho + Math.max(0, opcoes.indexOf(alvo));
   const indiceInicial = indiceFinal + voltas * tamanho;
   const posicao = indice => `translateY(${(1 - indice) * ALTURA_ITEM_ROLETA}px)`;

   const fragmento = document.createDocumentFragment();
   for (let i = 0; i < (voltas + 2) * tamanho; i++) {
      const item = document.createElement("div");
      item.className = "roleta-item";
      item.textContent = opcoes[i % tamanho];
      fragmento.appendChild(item);
   }

   faixa.getAnimations().forEach(a => a.cancel());
   faixa.replaceChildren(fragmento);

   return new Promise(resolve => {
      const animacao = faixa.animate(
         [{ transform: posicao(indiceInicial) }, { transform: posicao(indiceFinal) }],
         { duration: duracao, easing: "cubic-bezier(.12, .7, .15, 1)", fill: "forwards" }
      );
      animacao.onfinish = resolve;
      animacao.oncancel = resolve;
   });
}

function esperar(ms) {
   return new Promise(resolve => setTimeout(resolve, ms));
}

function cancelarSorteio() {
   if (sorteioAtual) sorteioAtual.cancelado = true;
   document.querySelectorAll(".roleta-faixa").forEach(faixa => faixa.getAnimations().forEach(a => a.cancel()));
   fecharOverlaySorteio();
}

function fecharOverlaySorteio() {
   document.getElementById("sorteio-overlay").classList.add("hidden");
   document.body.classList.remove("sorteio-aberto");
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
