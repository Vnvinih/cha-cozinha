const API_URL = "https://cha-cozinha-api.onrender.com";

let presentes = [];
let presenteAtual = null;
let temporizadorToast = null;

/*
  SEGURANÇA PARA TEXTOS DA API
*/

function escaparHtml(texto) {
  const elemento = document.createElement("div");

  elemento.textContent = texto || "";

  return elemento.innerHTML;
}

/*
  TELA DE CARREGAMENTO
*/

function ocultarTelaCarregamento() {
  const tela = document.getElementById("telaCarregamento");

  if (!tela) {
    return;
  }

  setTimeout(function () {
    tela.classList.add("ocultar");
  }, 450);
}

/*
  NOTIFICAÇÕES
*/

function mostrarToast(mensagem, tipo = "sucesso", duracao = 4000) {
  const toast = document.getElementById("toast");
  const texto = document.getElementById("toastTexto");
  const icone = document.getElementById("toastIcon");

  if (!toast || !texto || !icone) {
    console.log(mensagem);
    return;
  }

  if (temporizadorToast) {
    clearTimeout(temporizadorToast);
  }

  toast.className = "toast-custom";

  const configuracoes = {
    sucesso: {
      classe: "toast-sucesso",
      icone: "fas fa-check-circle",
    },

    erro: {
      classe: "toast-erro",
      icone: "fas fa-times-circle",
    },

    aviso: {
      classe: "toast-aviso",
      icone: "fas fa-exclamation-circle",
    },

    informacao: {
      classe: "toast-informacao",
      icone: "fas fa-info-circle",
    },
  };

  const configuracao = configuracoes[tipo] || configuracoes.informacao;

  toast.classList.add(configuracao.classe);

  icone.className = configuracao.icone;
  texto.textContent = mensagem;

  requestAnimationFrame(function () {
    toast.classList.add("toast-show");
  });

  temporizadorToast = setTimeout(function () {
    fecharToast();
  }, duracao);
}

function fecharToast() {
  const toast = document.getElementById("toast");

  if (!toast) {
    return;
  }

  toast.classList.remove("toast-show");

  if (temporizadorToast) {
    clearTimeout(temporizadorToast);
    temporizadorToast = null;
  }
}

/*
  CONFETES E EFEITOS DE COMEMORAÇÃO
*/

function criarConfetes(quantidade = 90) {
  const cores = [
    "#5e8c61",
    "#8fb996",
    "#dcefe0",
    "#f2c879",
    "#e8a0a0",
    "#9fb9d0",
    "#ffffff",
  ];

  for (let indice = 0; indice < quantidade; indice++) {
    const confete = document.createElement("span");

    confete.className = "confete";

    confete.style.left = `${Math.random() * 100}vw`;

    confete.style.top = `${-20 - Math.random() * 150}px`;

    confete.style.background = cores[Math.floor(Math.random() * cores.length)];

    confete.style.width = `${6 + Math.random() * 8}px`;

    confete.style.height = `${10 + Math.random() * 13}px`;

    confete.style.setProperty("--duracao", `${2.4 + Math.random() * 2.1}s`);

    confete.style.setProperty(
      "--deslocamento",
      `${-130 + Math.random() * 260}px`,
    );

    confete.style.setProperty("--rotacao", `${360 + Math.random() * 800}deg`);

    document.body.appendChild(confete);

    setTimeout(function () {
      confete.remove();
    }, 4800);
  }
}

function criarExplosao(x = window.innerWidth / 2, y = window.innerHeight / 2) {
  const cores = ["#5e8c61", "#8fb996", "#f2c879", "#e8a0a0", "#9fb9d0"];

  const quantidade = 40;

  for (let indice = 0; indice < quantidade; indice++) {
    const particula = document.createElement("span");

    particula.className = "explosao-particula";

    particula.style.left = `${x}px`;
    particula.style.top = `${y}px`;

    particula.style.background =
      cores[Math.floor(Math.random() * cores.length)];

    const angulo = (Math.PI * 2 * indice) / quantidade;

    const distancia = 65 + Math.random() * 145;

    const deslocamentoX = Math.cos(angulo) * distancia;

    const deslocamentoY = Math.sin(angulo) * distancia;

    particula.style.setProperty("--x", `${deslocamentoX}px`);

    particula.style.setProperty("--y", `${deslocamentoY}px`);

    document.body.appendChild(particula);

    setTimeout(function () {
      particula.remove();
    }, 1200);
  }
}

function comemorar() {
  criarConfetes(105);

  criarExplosao(window.innerWidth * 0.28, window.innerHeight * 0.34);

  setTimeout(function () {
    criarExplosao(window.innerWidth * 0.72, window.innerHeight * 0.3);
  }, 180);
}

/*
  ANIMAÇÃO AO ROLAR A PÁGINA
*/

function configurarAnimacoesScroll() {
  const elementos = document.querySelectorAll(".animar-scroll");

  if (!("IntersectionObserver" in window)) {
    elementos.forEach((elemento) => {
      elemento.classList.add("visivel");
    });

    return;
  }

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visivel");
          observador.unobserve(entrada.target);
        }
      });
    },
    {
      threshold: 0.15,
    },
  );

  elementos.forEach((elemento) => {
    observador.observe(elemento);
  });
}

/*
  ESTADO DE SUCESSO DO BOTÃO
*/

function mostrarSucessoNoBotao(botao, mensagem = "Escolhido com sucesso!") {
  if (!botao) {
    return;
  }

  botao.classList.add("btn-sucesso-temporario");

  botao.innerHTML = `
    <i class="fas fa-check-circle mr-2"></i>
    ${escaparHtml(mensagem)}
  `;

  botao.disabled = true;
}

/*
  MENSAGEM DE CARREGAMENTO DO CARROSSEL
*/

function mostrarMensagemCarrossel(mensagem, tipo = "erro") {
  const carousel = document.getElementById("carouselItens");

  if (!carousel) {
    return;
  }

  carousel.innerHTML = `
    <div class="carousel-item active">
      <div class="card-presente">
        <div class="icone-presente">
          <i class="${
            tipo === "carregando"
              ? "fas fa-spinner fa-spin"
              : "fas fa-exclamation-circle"
          }"></i>
        </div>

        <h3>
          ${
            tipo === "carregando"
              ? "Carregando..."
              : "Não foi possível carregar"
          }
        </h3>

        <p>${escaparHtml(mensagem)}</p>
      </div>
    </div>
  `;
}

/*
  BUSCAR PRESENTES
*/

async function buscarPresentes() {
  mostrarMensagemCarrossel("Buscando a lista de presentes.", "carregando");

  try {
    const resposta = await fetch(`${API_URL}/presentes`);

    let resultado;

    try {
      resultado = await resposta.json();
    } catch {
      throw new Error("O servidor enviou uma resposta inválida.");
    }

    if (!resposta.ok) {
      throw new Error(
        resultado.mensagem || "O servidor não conseguiu carregar os presentes.",
      );
    }

    presentes = resultado;

    montarCarousel();
    carregarPresentesEscolhidos();
  } catch (erro) {
    console.error("Erro ao buscar presentes:", erro);

    mostrarMensagemCarrossel(
      "Verifique se o backend está rodando em http://localhost:3000.",
    );

    const lista = document.getElementById("listaPresentes");

    if (lista) {
      lista.innerHTML = `
        <div class="lista-vazia">
          <i class="fas fa-exclamation-circle"></i>

          <p class="mb-0 mt-2">
            Não foi possível carregar os presentes escolhidos.
          </p>
        </div>
      `;
    }

    mostrarToast("Não foi possível conectar ao servidor.", "erro", 5000);
  } finally {
    ocultarTelaCarregamento();
  }
}

/*
  MONTAR CARROSSEL
*/

function montarCarousel() {
  const carousel = document.getElementById("carouselItens");

  if (!carousel) {
    return;
  }

  carousel.innerHTML = "";

  if (!Array.isArray(presentes) || presentes.length === 0) {
    mostrarMensagemCarrossel("Nenhum presente está disponível no momento.");

    return;
  }

  presentes.forEach((presente, index) => {
    const item = document.createElement("div");

    item.className = `carousel-item ${index === 0 ? "active" : ""}`;

    const icone =
      presente.icone && presente.icone.trim() ? presente.icone : "fas fa-gift";

    let disponibilidade = "";

    if (!presente.disponivel || presente.restantes <= 0) {
      disponibilidade = "Nenhuma unidade disponível";
    } else if (presente.limite === 1) {
      disponibilidade = "1 unidade disponível";
    } else {
      disponibilidade =
        `${presente.restantes} de ` + `${presente.limite} unidades disponíveis`;
    }

    item.innerHTML = `
      <div class="card-presente">
        <div class="icone-presente">
          <i class="${escaparHtml(icone)}"></i>
        </div>

        <h3>
          ${escaparHtml(presente.nome)}
        </h3>

        <p>
          ${escaparHtml(
            presente.descricao ||
              "Presente escolhido com carinho para o chá de cozinha.",
          )}
        </p>

        <p class="disponibilidade">
          ${escaparHtml(disponibilidade)}
        </p>

        <button
          type="button"
          class="btn ${
            presente.disponivel ? "btn-escolher" : "btn-indisponivel"
          }"
          data-presente-id="${presente.id}"
          ${presente.disponivel ? "" : "disabled"}
        >
          ${
            presente.disponivel
              ? `
                <i class="fas fa-gift mr-2"></i>
                Escolher este presente
              `
              : `
                <i class="fas fa-ban mr-2"></i>
                Indisponível
              `
          }
        </button>
      </div>
    `;

    carousel.appendChild(item);
  });

  const botoes = carousel.querySelectorAll("[data-presente-id]");

  botoes.forEach((botao) => {
    botao.addEventListener("click", function () {
      const presenteId = Number(this.dataset.presenteId);

      abrirModal(presenteId);
    });
  });
}

/*
  ABRIR MODAL
*/

function abrirModal(presenteId) {
  const presente = presentes.find((item) => item.id === presenteId);

  if (!presente) {
    mostrarToast("Não foi possível encontrar o presente selecionado.", "erro");

    return;
  }

  if (!presente.disponivel || presente.restantes <= 0) {
    mostrarToast("Esse presente está indisponível.", "aviso");

    buscarPresentes();

    return;
  }

  presenteAtual = presente;

  const tituloPresente = document.getElementById("presenteSelecionado");

  const campoNome = document.getElementById("nomeConvidado");

  if (tituloPresente) {
    tituloPresente.textContent = presente.nome;
  }

  if (campoNome) {
    campoNome.value = "";
  }

  $("#modalPresente").modal("show");

  setTimeout(function () {
    if (campoNome) {
      campoNome.focus();
    }
  }, 400);
}

/*
  SALVAR PRESENTE
*/

async function salvarPresente() {
  const campoNome = document.getElementById("nomeConvidado");

  if (!campoNome) {
    return;
  }

  const nome = campoNome.value.trim();

  if (nome.length < 3) {
    mostrarToast("Digite um nome válido com pelo menos 3 letras.", "aviso");

    campoNome.focus();

    return;
  }

  if (!presenteAtual) {
    mostrarToast("Selecione um presente antes de confirmar.", "aviso");

    return;
  }

  const botaoConfirmar = document.querySelector(
    "#modalPresente .modal-footer .btn-escolher",
  );

  const htmlOriginal = botaoConfirmar
    ? botaoConfirmar.innerHTML
    : `
      <i class="fas fa-check mr-2"></i>
      Confirmar escolha
    `;

  try {
    if (botaoConfirmar) {
      botaoConfirmar.disabled = true;

      botaoConfirmar.innerHTML = `
        <i class="fas fa-spinner fa-spin mr-2"></i>
        Confirmando...
      `;
    }

    const resposta = await fetch(`${API_URL}/escolhas`, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        nomeConvidado: nome,
        presenteId: presenteAtual.id,
      }),
    });

    let resultado;

    try {
      resultado = await resposta.json();
    } catch {
      throw new Error("O servidor enviou uma resposta inválida.");
    }

    if (!resposta.ok) {
      throw new Error(
        resultado.mensagem || "Não foi possível registrar a escolha.",
      );
    }

    const nomePresente = presenteAtual.nome;

    mostrarSucessoNoBotao(botaoConfirmar, "Escolhido com sucesso!");

    comemorar();

    mostrarToast(
      `Presente escolhido com sucesso: ${nomePresente}.`,
      "sucesso",
      5000,
    );

    setTimeout(function () {
      $("#modalPresente").modal("hide");
    }, 800);

    presenteAtual = null;
    campoNome.value = "";

    setTimeout(async function () {
      await buscarPresentes();
    }, 900);
  } catch (erro) {
    console.error("Erro ao salvar presente:", erro);

    const mensagem = erro.message || "Não foi possível registrar a escolha.";

    const tipo =
      mensagem.toLowerCase().includes("já escolheu") ||
      mensagem.toLowerCase().includes("limite")
        ? "aviso"
        : "erro";

    mostrarToast(mensagem, tipo, 5000);

    await buscarPresentes();
  } finally {
    setTimeout(function () {
      if (botaoConfirmar) {
        botaoConfirmar.disabled = false;
        botaoConfirmar.classList.remove("btn-sucesso-temporario");

        botaoConfirmar.innerHTML = htmlOriginal;
      }
    }, 1200);
  }
}

/*
  PRESENTES ESCOLHIDOS
*/

function carregarPresentesEscolhidos() {
  const lista = document.getElementById("listaPresentes");

  if (!lista) {
    return;
  }

  const escolhidos = presentes.filter(
    (presente) => presente.quantidadeEscolhida > 0,
  );

  if (escolhidos.length === 0) {
    lista.innerHTML = `
      <div class="lista-vazia">
        <i class="fas fa-gift"></i>

        <p class="mb-0 mt-2">
          Nenhum presente foi escolhido ainda.
        </p>
      </div>
    `;

    return;
  }

  lista.innerHTML = "";

  escolhidos.forEach((presente, index) => {
    const item = document.createElement("div");

    item.className = "item-escolhido";

    item.style.animationDelay = `${index * 0.07}s`;

    let mensagem = "Presente escolhido";

    if (presente.limite > 1) {
      mensagem =
        `${presente.quantidadeEscolhida} de ` +
        `${presente.limite} unidade(s) escolhida(s)`;
    }

    item.innerHTML = `
      <i class="fas fa-check-circle"></i>

      <div>
        <strong>
          ${escaparHtml(presente.nome)}
        </strong>

        <span>
          ${escaparHtml(mensagem)}
        </span>
      </div>
    `;

    lista.appendChild(item);
  });
}

/*
  CONFIRMAÇÃO DE PRESENÇA
*/

function exibirMensagemConfirmacao(mensagem, tipo) {
  const elemento = document.getElementById("mensagemConfirmacao");

  if (!elemento) {
    return;
  }

  elemento.className = "mensagem-confirmacao";

  elemento.textContent = mensagem;
  elemento.classList.add(tipo);
}

function limparMensagemConfirmacao() {
  const elemento = document.getElementById("mensagemConfirmacao");

  if (!elemento) {
    return;
  }

  elemento.className = "mensagem-confirmacao";

  elemento.textContent = "";
}

async function confirmarPresenca() {
  const campoNome = document.getElementById("nomeConfirmacao");

  const opcaoSelecionada = document.querySelector(
    'input[name="presenca"]:checked',
  );

  const botao = document.querySelector(".btn-confirmar-presenca");

  if (!campoNome) {
    return;
  }

  const nome = campoNome.value.trim();

  limparMensagemConfirmacao();

  if (nome.length < 3) {
    exibirMensagemConfirmacao(
      "Digite um nome válido com pelo menos 3 letras.",
      "aviso",
    );

    mostrarToast("Digite um nome válido com pelo menos 3 letras.", "aviso");

    campoNome.focus();

    return;
  }

  if (!opcaoSelecionada) {
    exibirMensagemConfirmacao(
      "Selecione se você estará presente ou não.",
      "aviso",
    );

    mostrarToast("Selecione se você estará presente ou não.", "aviso");

    return;
  }

  const vaiComparecer = opcaoSelecionada.value === "Sim";

  const htmlOriginal = botao
    ? botao.innerHTML
    : `
      <i class="fas fa-calendar-check mr-2"></i>
      Confirmar resposta
    `;

  try {
    if (botao) {
      botao.disabled = true;

      botao.innerHTML = `
        <i class="fas fa-spinner fa-spin mr-2"></i>
        Confirmando...
      `;
    }

    const resposta = await fetch(`${API_URL}/confirmacoes`, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        nomeConvidado: nome,
        presenca: vaiComparecer,
      }),
    });

    let resultado;

    try {
      resultado = await resposta.json();
    } catch {
      throw new Error("O servidor enviou uma resposta inválida.");
    }

    if (!resposta.ok) {
      throw new Error(
        resultado.mensagem || "Não foi possível registrar sua resposta.",
      );
    }

    exibirMensagemConfirmacao(resultado.mensagem, "sucesso");

    mostrarToast(resultado.mensagem, "sucesso", 5000);

    if (botao) {
      mostrarSucessoNoBotao(
        botao,
        vaiComparecer ? "Presença confirmada!" : "Resposta registrada!",
      );
    }

    if (vaiComparecer) {
      comemorar();
    }

    campoNome.value = "";
    opcaoSelecionada.checked = false;
  } catch (erro) {
    console.error("Erro ao confirmar presença:", erro);

    const mensagem = erro.message || "Não foi possível registrar sua resposta.";

    exibirMensagemConfirmacao(mensagem, "aviso");

    mostrarToast(mensagem, "erro", 5000);
  } finally {
    setTimeout(function () {
      if (botao) {
        botao.disabled = false;

        botao.classList.remove("btn-sucesso-temporario");

        botao.innerHTML = htmlOriginal;
      }
    }, 1500);
  }
}

/*
  INICIALIZAÇÃO
*/

document.addEventListener("DOMContentLoaded", function () {
  configurarAnimacoesScroll();
  buscarPresentes();

  const campoNomePresente = document.getElementById("nomeConvidado");

  const campoNomeConfirmacao = document.getElementById("nomeConfirmacao");

  const botaoFecharToast = document.getElementById("toastFechar");

  if (botaoFecharToast) {
    botaoFecharToast.addEventListener("click", fecharToast);
  }

  if (campoNomePresente) {
    campoNomePresente.addEventListener("keydown", function (evento) {
      if (evento.key === "Enter") {
        evento.preventDefault();
        salvarPresente();
      }
    });
  }

  if (campoNomeConfirmacao) {
    campoNomeConfirmacao.addEventListener("keydown", function (evento) {
      if (evento.key === "Enter") {
        evento.preventDefault();
        confirmarPresenca();
      }
    });

    campoNomeConfirmacao.addEventListener("input", limparMensagemConfirmacao);
  }

  const opcoesPresenca = document.querySelectorAll('input[name="presenca"]');

  opcoesPresenca.forEach((opcao) => {
    opcao.addEventListener("change", limparMensagemConfirmacao);
  });

  $("#modalPresente").on("hidden.bs.modal", function () {
    presenteAtual = null;

    if (campoNomePresente) {
      campoNomePresente.value = "";
    }
  });
});
