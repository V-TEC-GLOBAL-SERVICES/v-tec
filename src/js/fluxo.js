/* V-TEC Fluxo — comportamento da página comercial (JavaScript puro) */

// Configuração editável: destino do pedido de teste (número com indicativo, só dígitos). Vazio = ainda sem envio.
const numeroWhatsAppDestino = "";
const prefereMovimentoReduzido = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

// Cenários ilustrativos (dados fictícios). "painel" actualiza a lista de pedidos ou de passagens.
const cenariosDemonstracao = {
  loja: [
    { de: "cliente", texto: "Olá! Têm o Ténis Esportivo?" },
    {
      de: "fluxo",
      texto: "Sim, está disponível: 35.000 Kz. Quer adicionar ao carrinho?",
    },
    { de: "cliente", texto: "Se levar dois, faz desconto?" },
    {
      de: "fluxo",
      texto: "Vou encaminhar esta questão para a equipa.",
      painel: { passagem: "Pedido de desconto" },
    },
    { de: "comerciante", texto: "Posso fazer um desconto neste caso." },
    { de: "cliente", texto: "Fechado! Levanto na loja." },
    {
      de: "fluxo",
      texto: "Pedido registado. Estado: Pendente.",
      painel: { pedido: "2 × Ténis Esportivo", estado: "Pendente" },
    },
    {
      de: "fluxo",
      texto: "O seu pedido está em preparação.",
      painel: { estado: "Em preparação" },
    },
  ],
  restaurante: [
    { de: "cliente", texto: "Boa tarde! Quero 2 pizzas margherita." },
    { de: "fluxo", texto: "2 × Pizza Margherita. Entrega ou levantamento?" },
    { de: "cliente", texto: "Entrega, por favor." },
    { de: "cliente", texto: "A massa tem glúten?" },
    {
      de: "fluxo",
      texto: "Vou confirmar essa informação com a equipa.",
      painel: { passagem: "Pergunta sobre ingredientes" },
    },
    { de: "comerciante", texto: "Sim, a massa contém glúten." },
    { de: "cliente", texto: "Pode confirmar o pedido." },
    {
      de: "fluxo",
      texto: "Pedido registado. Estado: Pendente.",
      painel: { pedido: "2 × Pizza Margherita", estado: "Pendente" },
    },
    {
      de: "fluxo",
      texto: "A cozinha começou a preparar o seu pedido.",
      painel: { estado: "Em preparação" },
    },
  ],
};

/* ===== Navegação ===== */
function inicializarNavegacao() {
  const cabecalho = document.getElementById("cabecalhoFluxo");
  const botaoMenu = document.getElementById("botaoMenuFluxo");
  const menu = document.getElementById("menuFluxo");
  function definirMenuAberto(aberto) {
    menu.classList.toggle("menu-fluxo--aberto", aberto);
    botaoMenu.setAttribute("aria-expanded", String(aberto));
    botaoMenu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  }
  botaoMenu.addEventListener("click", () =>
    definirMenuAberto(!menu.classList.contains("menu-fluxo--aberto")),
  );
  menu.addEventListener("click", (evento) => {
    if (evento.target.closest("a, button")) definirMenuAberto(false);
  });
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") definirMenuAberto(false);
  });
  const atualizarSombra = () =>
    cabecalho.classList.toggle("cabecalho-fluxo--rolado", window.scrollY > 10);
  atualizarSombra();
  window.addEventListener("scroll", atualizarSombra, { passive: true });

  const ligacoesDoMenu = menu.querySelectorAll("a[href^='#']");
  const observadorDeSecoes = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        ligacoesDoMenu.forEach((ligacao) =>
          ligacao.classList.toggle(
            "ativo",
            ligacao.getAttribute("href") === "#" + entrada.target.id,
          ),
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  document
    .querySelectorAll("main section[id], #exemplos")
    .forEach((secao) => observadorDeSecoes.observe(secao));
}

/* ===== Revelação ao rolar (uma vez por elemento, com stagger) ===== */
function inicializarRevelacaoAoRolar() {
  const elementos = document.querySelectorAll("[data-revelar]");
  if (prefereMovimentoReduzido) {
    elementos.forEach((elemento) => elemento.classList.add("revelado"));
    return;
  }
  const observador = new IntersectionObserver(
    (entradas, observadorAtual) => {
      entradas.forEach((entrada, posicao) => {
        if (!entrada.isIntersecting) return;
        entrada.target.style.transitionDelay = posicao * 100 + "ms";
        entrada.target.classList.add("revelado");
        observadorAtual.unobserve(entrada.target);
      });
    },
    { threshold: 0.15 },
  );
  elementos.forEach((elemento) => observador.observe(elemento));
}

/* ===== Como funciona: etapa activa acompanha o scroll ===== */
function inicializarEtapasComoFunciona() {
  const etapas = document.querySelectorAll(".etapa");
  const visuais = document.querySelectorAll(".visual-etapa");
  const barraProgresso = document.getElementById("barraProgressoEtapas");
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        const indiceEtapaAtiva = Number(entrada.target.dataset.etapa);
        etapas.forEach((etapa, indice) =>
          etapa.classList.toggle("etapa--ativa", indice === indiceEtapaAtiva),
        );
        visuais.forEach((visual, indice) =>
          visual.classList.toggle(
            "visual-etapa--ativo",
            indice === indiceEtapaAtiva,
          ),
        );
        barraProgresso.style.width = (indiceEtapaAtiva + 1) * 20 + "%";
      });
    },
    { rootMargin: "-40% 0px -45% 0px" },
  );
  etapas.forEach((etapa) => observador.observe(etapa));
}

/* ===== Demonstração sincronizada: WhatsApp + painel ===== */
function inicializarDemonstracao() {
  const conversa = document.getElementById("conversaDemonstracao");
  const listaPedidos = document.getElementById("listaPedidos");
  const listaPassagens = document.getElementById("listaPassagens");
  const painelDemonstracao = document.querySelector(".demonstracao");
  const separadores = document.querySelectorAll("[data-cenario]");
  let cenarioAtual = "loja";
  let numeroDaSequencia = 0; // invalida sequências antigas: nunca correm duas em simultâneo
  let temporizadorPassoSeguinte = null;
  let demonstracaoVisivel = false;

  const pausar = (milissegundos) =>
    new Promise((resolver) => {
      temporizadorPassoSeguinte = setTimeout(resolver, milissegundos);
    });

  function limparDemonstracao() {
    conversa.innerHTML = "";
    listaPedidos.innerHTML = '<li class="vazio">Sem pedidos</li>';
    listaPassagens.innerHTML = '<li class="vazio">Sem passagens</li>';
  }

  function atualizarPainel(alteracao) {
    if (!alteracao) return;
    if (alteracao.passagem) {
      listaPassagens.innerHTML = "";
      const item = document.createElement("li");
      item.innerHTML =
        "<span></span><span class='estado estado--atencao'>Precisa de atenção</span>";
      item.firstChild.textContent = alteracao.passagem;
      listaPassagens.appendChild(item);
    }
    if (alteracao.pedido) {
      listaPedidos.innerHTML =
        "<li><span></span><span class='estado'></span></li>";
      listaPedidos.querySelector("span").textContent = alteracao.pedido;
    }
    if (alteracao.estado) {
      const etiqueta = listaPedidos.querySelector(".estado");
      if (etiqueta) {
        etiqueta.textContent = alteracao.estado;
        etiqueta.style.animation = "none";
        void etiqueta.offsetWidth;
        etiqueta.style.animation = "";
      }
    }
  }

  function adicionarMensagem(passo) {
    const mensagem = document.createElement("div");
    mensagem.className =
      "mensagem" +
      (passo.de === "cliente"
        ? " mensagem--cliente"
        : passo.de === "comerciante"
          ? " mensagem--comerciante"
          : "");
    mensagem.textContent =
      (passo.de === "comerciante" ? "Comerciante: " : "") + passo.texto;
    conversa.appendChild(mensagem);
    conversa.scrollTop = conversa.scrollHeight;
  }

  async function reproduzirSequencia() {
    const minhaSequencia = ++numeroDaSequencia;
    clearTimeout(temporizadorPassoSeguinte);
    limparDemonstracao();
    for (const passo of cenariosDemonstracao[cenarioAtual]) {
      if (minhaSequencia !== numeroDaSequencia) return;
      if (!prefereMovimentoReduzido && passo.de !== "cliente") {
        const digitando = document.createElement("div");
        digitando.className = "mensagem mensagem--digitando";
        digitando.textContent = "•••";
        conversa.appendChild(digitando);
        conversa.scrollTop = conversa.scrollHeight;
        await pausar(750);
        digitando.remove();
        if (minhaSequencia !== numeroDaSequencia) return;
      }
      adicionarMensagem(passo);
      atualizarPainel(passo.painel);
      if (!prefereMovimentoReduzido)
        await pausar(Math.min(1300, 700 + passo.texto.length * 8));
    }
  }

  function pararSequencia() {
    numeroDaSequencia++;
    clearTimeout(temporizadorPassoSeguinte);
  }

  separadores.forEach((separador) =>
    separador.addEventListener("click", () => {
      if (separador.dataset.cenario === cenarioAtual) return;
      separadores.forEach((outro) =>
        outro.setAttribute("aria-selected", String(outro === separador)),
      );
      cenarioAtual = separador.dataset.cenario;
      pararSequencia();
      painelDemonstracao.classList.add("demonstracao--saida");
      setTimeout(() => {
        painelDemonstracao.classList.remove("demonstracao--saida");
        reproduzirSequencia();
      }, 400);
    }),
  );
  document
    .getElementById("botaoRepetirDemonstracao")
    .addEventListener("click", reproduzirSequencia);

  // Só corre quando está visível e a página está em primeiro plano
  new IntersectionObserver(
    (entradas) => {
      demonstracaoVisivel = entradas[0].isIntersecting;
      if (demonstracaoVisivel) {
        if (!conversa.children.length) reproduzirSequencia();
      } else pararSequencia();
    },
    { threshold: 0.3 },
  ).observe(painelDemonstracao);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pararSequencia();
    else if (demonstracaoVisivel) reproduzirSequencia();
  });
}

/* ===== Modal de inscrição (dialog nativo) ===== */
function inicializarModalDeTeste() {
  const modal = document.getElementById("modalTeste");
  const formulario = document.getElementById("formularioTeste");
  const estado = document.getElementById("estadoModal");
  let botaoQueAbriuOModal = null;

  function abrirModalTeste(botao) {
    botaoQueAbriuOModal = botao;
    estado.textContent = "";
    modal.showModal();
    document.body.classList.add("modal-aberto");
  }
  function fecharModalTeste() {
    modal.close();
  }
  modal.addEventListener("close", () => {
    document.body.classList.remove("modal-aberto");
    if (botaoQueAbriuOModal) botaoQueAbriuOModal.focus();
  });

  document
    .querySelectorAll(".botao-abrir-modal")
    .forEach((botao) =>
      botao.addEventListener("click", () => abrirModalTeste(botao)),
    );
  document
    .getElementById("botaoFecharModal")
    .addEventListener("click", fecharModalTeste);
  modal.addEventListener("click", (evento) => {
    if (evento.target === modal) fecharModalTeste();
  }); // clique no fundo

  function validarCampo(campo) {
    const invalido =
      campo.type === "checkbox"
        ? !campo.checked
        : !campo.value.trim() ||
          (campo.type === "tel" &&
            !/^[+\d\s()-]{7,20}$/.test(campo.value.trim()));
    const contentor = campo.closest(".campo-fluxo");
    if (contentor)
      contentor.classList.toggle("campo-fluxo--invalido", invalido);
    const erro =
      (contentor || campo.parentElement).querySelector(".erro-campo") ||
      campo.parentElement.nextElementSibling;
    if (erro)
      erro.textContent = invalido
        ? campo.type === "checkbox"
          ? "É necessária a sua autorização."
          : "Verifique este campo."
        : "";
    campo.setAttribute("aria-invalid", String(invalido));
    return !invalido;
  }
  formulario
    .querySelectorAll("input, select")
    .forEach((campo) =>
      campo.addEventListener("blur", () => validarCampo(campo)),
    );

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const todosValidos = Array.from(
      formulario.querySelectorAll("input, select"),
    )
      .map(validarCampo)
      .every(Boolean);
    if (!todosValidos) {
      estado.textContent = "Corrija os campos assinalados.";
      return;
    }
    if (!numeroWhatsAppDestino) {
      estado.textContent =
        "O envio ainda não está configurado: o seu pedido não foi enviado.";
      return;
    }
    const dados = new FormData(formulario);
    const texto = `Quero testar o Fluxo. Nome: ${dados.get("nome")}; WhatsApp: ${dados.get("whatsapp")}; Negócio: ${dados.get("negocio")} (${dados.get("tipo")}); Zona: ${dados.get("zona")}.`;
    window.open(
      `https://wa.me/${numeroWhatsAppDestino}?text=${encodeURIComponent(texto)}`,
      "_blank",
      "noopener",
    );
    estado.textContent =
      "A abrir o WhatsApp com o seu pedido. Confirme o envio na aplicação.";
  });
}

inicializarNavegacao();
inicializarRevelacaoAoRolar();
inicializarEtapasComoFunciona();
inicializarDemonstracao();
inicializarModalDeTeste();
