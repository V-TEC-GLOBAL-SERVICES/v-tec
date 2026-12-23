/* V-TEC — comportamento do site institucional (JavaScript puro) */

const prefereMovimentoReduzido = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const larguraMaximaMenuMobile = window.matchMedia("(max-width: 960px)");

/* ===== Navegação ===== */
function inicializarNavegacao() {
  const cabecalho = document.getElementById("cabecalho");
  const botaoMenuHamburguer = document.getElementById("botaoMenuHamburguer");
  const navegacaoPrincipal = document.getElementById("navegacaoPrincipal");

  function definirMenuMobileAberto(aberto) {
    navegacaoPrincipal.classList.toggle("navegacao-principal--aberta", aberto);
    botaoMenuHamburguer.setAttribute("aria-expanded", String(aberto));
    botaoMenuHamburguer.setAttribute(
      "aria-label",
      aberto ? "Fechar menu" : "Abrir menu",
    );
  }

  botaoMenuHamburguer.addEventListener("click", () => {
    definirMenuMobileAberto(
      !navegacaoPrincipal.classList.contains("navegacao-principal--aberta"),
    );
  });

  // Fecha o menu mobile ao seleccionar qualquer ligação
  navegacaoPrincipal.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) definirMenuMobileAberto(false);
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key !== "Escape") return;
    definirMenuMobileAberto(false);
    document
      .querySelectorAll(".menu__item--aberto")
      .forEach((item) => item.classList.remove("menu__item--aberto"));
  });

  // Dropdowns do desktop também por clique/teclado, não só por hover
  document.querySelectorAll(".menu__abrir-submenu").forEach((botaoSubmenu) => {
    botaoSubmenu.addEventListener("click", () => {
      const itemDoMenu = botaoSubmenu.closest(".menu__item");
      const ficouAberto = itemDoMenu.classList.toggle("menu__item--aberto");
      botaoSubmenu.setAttribute("aria-expanded", String(ficouAberto));
    });
  });

  larguraMaximaMenuMobile.addEventListener("change", () =>
    definirMenuMobileAberto(false),
  );

  // Cabeçalho ganha fundo sólido ao rolar a página
  function atualizarAparenciaDoCabecalho() {
    cabecalho.classList.toggle("cabecalho--rolado", window.scrollY > 40);
  }
  atualizarAparenciaDoCabecalho();
  window.addEventListener("scroll", atualizarAparenciaDoCabecalho, {
    passive: true,
  });

  // Indica a secção activa no menu
  const ligacoesDoMenu = document.querySelectorAll(".menu__link");
  const observadorDeSecoes = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        ligacoesDoMenu.forEach((ligacao) => {
          ligacao.classList.toggle(
            "menu__link--ativo",
            ligacao.getAttribute("href") === "#" + entrada.target.id,
          );
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  document
    .querySelectorAll("main > section[id]")
    .forEach((secao) => observadorDeSecoes.observe(secao));
}

/* ===== Carrossel do hero (exactamente 3 slides) ===== */
function inicializarCarrosselPrincipal() {
  const slidesDoHero = document.querySelectorAll(".hero-slide");
  const contentorDeIndicadores = document.getElementById("indicadoresHero");
  const botaoSlideAnterior = document.getElementById("botaoSlideAnterior");
  const botaoSlideSeguinte = document.getElementById("botaoSlideSeguinte");
  const botaoPausarCarrossel = document.getElementById("botaoPausarCarrossel");
  const secaoHero = document.getElementById("inicio");
  const duracaoDoSlideEmMilissegundos = 7000;

  let indiceSlideAtual = 0;
  let intervaloTrocaAutomatica = null;
  let reproducaoPausadaPeloVisitante = prefereMovimentoReduzido;
  let reproducaoPausadaPorInteracao = false;

  const indicadoresDosSlides = Array.from(slidesDoHero).map(
    (_, indiceDoIndicador) => {
      const botaoIndicador = document.createElement("button");
      botaoIndicador.className = "hero-indicador";
      botaoIndicador.setAttribute(
        "aria-label",
        "Ir para o slide " + (indiceDoIndicador + 1),
      );
      botaoIndicador.addEventListener("click", () =>
        irParaSlide(indiceDoIndicador, true),
      );
      contentorDeIndicadores.appendChild(botaoIndicador);
      return botaoIndicador;
    },
  );

  function atualizarSlideAtivo() {
    slidesDoHero.forEach((slide, indiceDoSlide) => {
      const estaAtivo = indiceDoSlide === indiceSlideAtual;
      slide.classList.toggle("hero-slide--ativo", estaAtivo);
      slide.setAttribute("aria-hidden", String(!estaAtivo));
      slide
        .querySelectorAll("a")
        .forEach((ligacao) => (ligacao.tabIndex = estaAtivo ? 0 : -1));
    });
    indicadoresDosSlides.forEach((indicador, indiceDoIndicador) => {
      indicador.setAttribute(
        "aria-current",
        String(indiceDoIndicador === indiceSlideAtual),
      );
    });
  }

  function irParaSlide(novoIndice, foiAcaoManual) {
    indiceSlideAtual = (novoIndice + slidesDoHero.length) % slidesDoHero.length;
    atualizarSlideAtivo();
    if (foiAcaoManual) reiniciarTrocaAutomatica();
  }

  function avancarParaProximoSlide() {
    irParaSlide(indiceSlideAtual + 1, false);
  }

  function pararTrocaAutomatica() {
    clearInterval(intervaloTrocaAutomatica);
    intervaloTrocaAutomatica = null;
  }

  function iniciarTrocaAutomatica() {
    pararTrocaAutomatica();
    if (reproducaoPausadaPeloVisitante || reproducaoPausadaPorInteracao) return;
    intervaloTrocaAutomatica = setInterval(
      avancarParaProximoSlide,
      duracaoDoSlideEmMilissegundos,
    );
  }

  function reiniciarTrocaAutomatica() {
    iniciarTrocaAutomatica();
  }

  function atualizarBotaoDePausa() {
    botaoPausarCarrossel.textContent = reproducaoPausadaPeloVisitante
      ? "Retomar"
      : "Pausar";
    botaoPausarCarrossel.setAttribute(
      "aria-label",
      reproducaoPausadaPeloVisitante
        ? "Retomar apresentação automática"
        : "Pausar apresentação automática",
    );
  }

  botaoSlideAnterior.addEventListener("click", () =>
    irParaSlide(indiceSlideAtual - 1, true),
  );
  botaoSlideSeguinte.addEventListener("click", () =>
    irParaSlide(indiceSlideAtual + 1, true),
  );
  botaoPausarCarrossel.addEventListener("click", () => {
    reproducaoPausadaPeloVisitante = !reproducaoPausadaPeloVisitante;
    atualizarBotaoDePausa();
    iniciarTrocaAutomatica();
  });

  // Pausa durante hover e foco por teclado dentro do hero
  function definirPausaPorInteracao(pausar) {
    reproducaoPausadaPorInteracao = pausar;
    iniciarTrocaAutomatica();
  }
  secaoHero.addEventListener("mouseenter", () =>
    definirPausaPorInteracao(true),
  );
  secaoHero.addEventListener("mouseleave", () =>
    definirPausaPorInteracao(false),
  );
  secaoHero.addEventListener("focusin", () => definirPausaPorInteracao(true));
  secaoHero.addEventListener("focusout", () => definirPausaPorInteracao(false));

  // Não gasta recursos quando o separador está escondido
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pararTrocaAutomatica();
    else iniciarTrocaAutomatica();
  });

  // Navegação por setas do teclado quando o foco está no hero
  secaoHero.addEventListener("keydown", (evento) => {
    if (evento.key === "ArrowLeft") irParaSlide(indiceSlideAtual - 1, true);
    if (evento.key === "ArrowRight") irParaSlide(indiceSlideAtual + 1, true);
  });

  atualizarSlideAtivo();
  atualizarBotaoDePausa();
  iniciarTrocaAutomatica();
}

/* ===== Revelação ao rolar: no máximo duas vezes por elemento (descer e subir) ===== */
function inicializarRevelacaoAoRolar() {
  const elementosParaRevelar = document.querySelectorAll("[data-revelar]");
  const maximoDeAnimacoes = 2;
  if (prefereMovimentoReduzido || !("IntersectionObserver" in window)) {
    elementosParaRevelar.forEach((elemento) =>
      elemento.classList.add("revelado"),
    );
    return;
  }
  const observadorDeRevelacao = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        const elemento = entrada.target;
        const vezesAnimado = Number(elemento.dataset.vezesAnimado || 0);
        if (entrada.intersectionRatio >= 0.15) {
          if (
            !elemento.classList.contains("revelado") &&
            vezesAnimado < maximoDeAnimacoes
          ) {
            elemento.classList.add("revelado");
            elemento.dataset.vezesAnimado = vezesAnimado + 1;
          }
        } else if (
          entrada.intersectionRatio === 0 &&
          entrada.boundingClientRect.top < 0 &&
          vezesAnimado < maximoDeAnimacoes
        ) {
          // Saiu pelo topo: repõe o estado inicial uma única vez, para animar ao subir
          elemento.classList.remove("revelado");
        }
      });
    },
    { threshold: [0, 0.15] },
  );
  elementosParaRevelar.forEach((elemento) =>
    observadorDeRevelacao.observe(elemento),
  );
}

/* ===== Formulário de contactos (sem envio real: ainda não há integração) ===== */
function inicializarFormularioDeContactos() {
  const formulario = document.getElementById("formularioContactos");
  const estadoDoFormulario = document.getElementById("estadoFormulario");
  const expressaoDeEmailValido = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function validarCampo(campo) {
    let mensagemDeErro = "";
    const valor = campo.value.trim();
    if (campo.required && !valor) mensagemDeErro = "Preencha este campo.";
    else if (campo.type === "email" && !expressaoDeEmailValido.test(valor))
      mensagemDeErro = "Introduza um e-mail válido, como nome@empresa.ao.";
    else if (campo.name === "mensagem" && valor.length < 10)
      mensagemDeErro = "Escreva uma mensagem com pelo menos 10 caracteres.";
    else if (campo.type === "tel" && valor && !/^[+\d\s()-]{7,20}$/.test(valor))
      mensagemDeErro = "Introduza um número de telefone válido.";
    const contentorDoCampo = campo.closest(".campo");
    contentorDoCampo.classList.toggle(
      "campo--invalido",
      Boolean(mensagemDeErro),
    );
    contentorDoCampo.querySelector(".campo__erro").textContent = mensagemDeErro;
    campo.setAttribute("aria-invalid", String(Boolean(mensagemDeErro)));
    return !mensagemDeErro;
  }

  formulario.querySelectorAll("input, textarea").forEach((campo) => {
    campo.addEventListener("blur", () => validarCampo(campo));
  });

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const camposValidos = Array.from(
      formulario.querySelectorAll("input, textarea"),
    ).map(validarCampo);
    if (camposValidos.includes(false)) {
      estadoDoFormulario.textContent =
        "Corrija os campos assinalados antes de enviar.";
      formulario.querySelector("[aria-invalid='true']").focus();
      return;
    }
    // Não há serviço de envio ligado: nunca se mostra uma confirmação falsa.
    estadoDoFormulario.textContent =
      "O envio de mensagens ainda não está activo neste website. A sua mensagem não foi enviada. Contacte-nos por e-mail ou telefone.";
  });
}

/* Em ecrãs pequenos, alterna a direcção de entrada dos cartões em cada secção */
function definirDirecaoDasAnimacoes() {
  const ecraPequeno = window.matchMedia("(max-width: 960px)");
  if (!ecraPequeno.matches) return;
  document.querySelectorAll("main section").forEach((secao) => {
    const cartoes = Array.from(secao.querySelectorAll("[data-revelar]")).filter(
      (elemento) => !elemento.matches("h1, h2, h3, p"),
    ); // títulos e textos soltos entram de baixo
    cartoes.forEach((cartao, posicao) => {
      cartao.dataset.direcao = posicao % 2 === 0 ? "esquerda" : "direita";
    });
  });
}

document.getElementById("anoAtual").textContent = new Date().getFullYear();
inicializarNavegacao();
inicializarCarrosselPrincipal();
definirDirecaoDasAnimacoes();
inicializarRevelacaoAoRolar();
inicializarFormularioDeContactos();
