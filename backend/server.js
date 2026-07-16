import "dotenv/config";
import express from "express";
import cors from "cors";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Prisma } from "@prisma/client";

const app = express();
const port = process.env.PORT || 3000;

if (!process.env.DATABASE_URL) {
  console.error("A variável DATABASE_URL não foi encontrada no arquivo .env.");

  process.exit(1);
}

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

app.use(cors());
app.use(express.json());

function validarId(valor) {
  const id = Number(valor);

  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }

  return id;
}

function validarLimite(valor) {
  const limite = Number(valor);

  return Number.isInteger(limite) && limite >= 1;
}

function normalizarNome(nome) {
  return nome
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

function criarErro(mensagem, status) {
  const erro = new Error(mensagem);
  erro.status = status;

  return erro;
}

function converterPresenca(valor) {
  if (valor === true || valor === "Sim" || valor === "sim") {
    return true;
  }

  if (
    valor === false ||
    valor === "Não" ||
    valor === "Nao" ||
    valor === "não" ||
    valor === "nao"
  ) {
    return false;
  }

  return null;
}

const presentesIniciais = [
  {
    nome: "Conjunto de Taças de Vinho",
    descricao: "Conjunto de taças para servir vinho.",
    icone: "fas fa-wine-glass-alt",
    limite: 2,
    ativo: true,
  },
  {
    nome: "Conjunto de Taças de Água",
    descricao: "Conjunto de taças para servir água.",
    icone: "fas fa-glass-whiskey",
    limite: 2,
    ativo: true,
  },
  {
    nome: "Copos de Vidro",
    descricao: "Conjunto de copos de vidro para o dia a dia.",
    icone: "fas fa-glass-whiskey",
    limite: 2,
    ativo: true,
  },
  {
    nome: "Leiteira",
    descricao: "Leiteira para servir leite, café ou outras bebidas.",
    icone: "fas fa-mug-hot",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Travessa",
    descricao: "Travessa para servir refeições e acompanhamentos.",
    icone: "fas fa-concierge-bell",
    limite: 1,
    ativo: true,
  },
  {
    nome: "2 Pratos de Jantar Rasos",
    descricao: "Conjunto com dois pratos rasos para jantar.",
    icone: "fas fa-utensils",
    limite: 2,
    ativo: true,
  },
  {
    nome: "2 Pratos de Jantar Fundos",
    descricao: "Conjunto com dois pratos fundos para jantar.",
    icone: "fas fa-utensils",
    limite: 2,
    ativo: true,
  },
  {
    nome: "Jogo de Sobremesa",
    descricao: "Jogo de peças para servir sobremesas.",
    icone: "fas fa-ice-cream",
    limite: 2,
    ativo: true,
  },
  {
    nome: "Lençol de Elástico Padrão Casal",
    descricao:
      "Lençol de elástico padrão casal nas cores branco, azul ou verde.",
    icone: "fas fa-bed",
    limite: 3,
    ativo: true,
  },
  {
    nome: "Fronhas",
    descricao: "Fronhas nas cores branco, verde ou azul.",
    icone: "fas fa-bed",
    limite: 3,
    ativo: true,
  },
  {
    nome: "Kit com 3 Panos de Prato",
    descricao: "Conjunto com três panos de prato.",
    icone: "fas fa-scroll",
    limite: 4,
    ativo: true,
  },
  {
    nome: "Jogo de Peneiras de Aço",
    descricao: "Jogo de peneiras de aço para uso na cozinha.",
    icone: "fas fa-filter",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Prato de Bolo",
    descricao: "Prato para servir bolos e sobremesas.",
    icone: "fas fa-birthday-cake",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Kit com 2 Jogos Americanos",
    descricao: "Conjunto com dois jogos americanos para a mesa.",
    icone: "fas fa-border-all",
    limite: 4,
    ativo: true,
  },
  {
    nome: "Kit com 3 Toalhas de Banho",
    descricao: "Conjunto com três toalhas de banho.",
    icone: "fas fa-scroll",
    limite: 2,
    ativo: true,
  },
  {
    nome: "Kit com 3 Toalhas de Rosto",
    descricao: "Conjunto com três toalhas de rosto.",
    icone: "fas fa-scroll",
    limite: 2,
    ativo: true,
  },
  {
    nome: "Escorredor de Macarrão Inox",
    descricao: "Escorredor de macarrão em aço inox.",
    icone: "fas fa-utensils",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Kit com 2 Garrafas de Vidro para Geladeira",
    descricao: "Conjunto com duas garrafas de vidro para bebidas.",
    icone: "fas fa-wine-bottle",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Canecas",
    descricao: "Conjunto de canecas para café, chá e outras bebidas.",
    icone: "fas fa-mug-hot",
    limite: 2,
    ativo: true,
  },
  {
    nome: "Rolo de Massa de Madeira",
    descricao: "Rolo de madeira para massas e receitas.",
    icone: "fas fa-utensils",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Faca de Carne",
    descricao: "Faca apropriada para cortar carnes.",
    icone: "fas fa-utensils",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Jogo de Facas",
    descricao: "Conjunto de facas para diferentes usos na cozinha.",
    icone: "fas fa-utensils",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Kit com 2 Formas Retangulares",
    descricao: "Conjunto com duas formas retangulares.",
    icone: "fas fa-square",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Kit com 2 Formas Redondas",
    descricao: "Conjunto com duas formas redondas.",
    icone: "fas fa-circle",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Kit com 3 Dispensers para Lavanderia",
    descricao: "Conjunto com três dispensers para produtos de lavanderia.",
    icone: "fas fa-pump-soap",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Jogo de Talheres",
    descricao: "Conjunto completo de talheres para refeições.",
    icone: "fas fa-utensils",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Abridor de Lata e Abridor de Vinho",
    descricao: "Kit com abridor de lata e abridor de vinho.",
    icone: "fas fa-wine-bottle",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Chaleira Elétrica",
    descricao: "Chaleira elétrica para aquecer água com praticidade.",
    icone: "fas fa-bolt",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Cuscuzeira e Tesoura de Cozinha",
    descricao: "Kit com cuscuzeira e tesoura de cozinha.",
    icone: "fas fa-utensils",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Petisqueira",
    descricao: "Petisqueira para servir aperitivos e petiscos.",
    icone: "fas fa-concierge-bell",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Cesta para Pão",
    descricao: "Cesta para organizar e servir pães.",
    icone: "fas fa-bread-slice",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Kit com 2 Jogos de Lavabo",
    descricao: "Conjunto com dois kits decorativos para lavabo.",
    icone: "fas fa-pump-soap",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Kit com 2 Mantas de Casal",
    descricao: "Conjunto com duas mantas para cama de casal.",
    icone: "fas fa-bed",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Kit com 2 Mantas para Sofá",
    descricao: "Conjunto com duas mantas decorativas para sofá.",
    icone: "fas fa-couch",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Potes Herméticos",
    descricao: "Conjunto de potes herméticos para armazenar alimentos.",
    icone: "fas fa-box",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Cesto para Lavabo",
    descricao: "Cesto organizador para o lavabo.",
    icone: "fas fa-shopping-basket",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Fruteira de Vidro",
    descricao: "Fruteira de vidro para organizar e servir frutas.",
    icone: "fas fa-apple-alt",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Jarra Medidora",
    descricao: "Jarra medidora para receitas e preparo de alimentos.",
    icone: "fas fa-flask",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Kit com 4 Vasos Decorativos",
    descricao: "Conjunto com quatro vasos para decoração.",
    icone: "fas fa-seedling",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Relógio de Parede",
    descricao: "Relógio decorativo para parede.",
    icone: "fas fa-clock",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Cesto Organizador com Alça",
    descricao: "Cesto com alça para organizar diferentes ambientes.",
    icone: "fas fa-shopping-basket",
    limite: 1,
    ativo: true,
  },
  {
    nome: "Bomboniere de Vidro",
    descricao: "Bomboniere de vidro para doces e decoração.",
    icone: "fas fa-candy-cane",
    limite: 1,
    ativo: true,
  },
];

app.get("/", (request, response) => {
  return response.json({
    mensagem: "API do Chá de Cozinha funcionando!",
  });
});

app.get("/teste-banco", async (request, response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return response.json({
      mensagem: "Conexão com o PostgreSQL realizada com sucesso!",
    });
  } catch (erro) {
    console.error("Erro ao testar o banco:", erro);

    return response.status(500).json({
      mensagem: "Não foi possível conectar com o PostgreSQL.",
    });
  }
});

app.get("/presentes", async (request, response) => {
  try {
    const presentes = await prisma.presente.findMany({
      where: {
        ativo: true,
      },
      include: {
        _count: {
          select: {
            escolhas: true,
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    });

    const resultado = presentes.map((presente) => {
      const quantidadeEscolhida = presente._count.escolhas;

      const restantes = Math.max(presente.limite - quantidadeEscolhida, 0);

      return {
        id: presente.id,
        nome: presente.nome,
        descricao: presente.descricao,
        icone: presente.icone,
        limite: presente.limite,
        ativo: presente.ativo,
        quantidadeEscolhida,
        restantes,
        disponivel: presente.ativo && restantes > 0,
      };
    });

    return response.json(resultado);
  } catch (erro) {
    console.error("Erro ao buscar presentes:", erro);

    return response.status(500).json({
      mensagem: "Erro ao buscar os presentes.",
    });
  }
});

app.get("/presentes-todos", async (request, response) => {
  try {
    const presentes = await prisma.presente.findMany({
      include: {
        _count: {
          select: {
            escolhas: true,
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    });

    const resultado = presentes.map((presente) => ({
      id: presente.id,
      nome: presente.nome,
      descricao: presente.descricao,
      icone: presente.icone,
      limite: presente.limite,
      ativo: presente.ativo,
      criadoEm: presente.criadoEm,
      atualizadoEm: presente.atualizadoEm,
      quantidadeEscolhida: presente._count.escolhas,
      restantes: Math.max(presente.limite - presente._count.escolhas, 0),
    }));

    return response.json(resultado);
  } catch (erro) {
    console.error("Erro ao buscar presentes:", erro);

    return response.status(500).json({
      mensagem: "Erro ao buscar todos os presentes.",
    });
  }
});

app.get("/presentes/:id", async (request, response) => {
  try {
    const id = validarId(request.params.id);

    if (!id) {
      return response.status(400).json({
        mensagem: "O ID informado é inválido.",
      });
    }

    const presente = await prisma.presente.findUnique({
      where: {
        id,
      },
      include: {
        _count: {
          select: {
            escolhas: true,
          },
        },
      },
    });

    if (!presente) {
      return response.status(404).json({
        mensagem: "Presente não encontrado.",
      });
    }

    const quantidadeEscolhida = presente._count.escolhas;

    const restantes = Math.max(presente.limite - quantidadeEscolhida, 0);

    return response.json({
      id: presente.id,
      nome: presente.nome,
      descricao: presente.descricao,
      icone: presente.icone,
      limite: presente.limite,
      ativo: presente.ativo,
      quantidadeEscolhida,
      restantes,
      disponivel: presente.ativo && restantes > 0,
    });
  } catch (erro) {
    console.error("Erro ao buscar presente:", erro);

    return response.status(500).json({
      mensagem: "Erro ao buscar o presente.",
    });
  }
});

app.post("/presentes", async (request, response) => {
  try {
    const { nome, descricao, icone, limite, ativo } = request.body;

    if (typeof nome !== "string" || nome.trim().length < 2) {
      return response.status(400).json({
        mensagem: "Informe um nome válido para o presente.",
      });
    }

    if (!validarLimite(limite)) {
      return response.status(400).json({
        mensagem: "O limite deve ser um número inteiro maior ou igual a 1.",
      });
    }

    const presenteExistente = await prisma.presente.findUnique({
      where: {
        nome: nome.trim(),
      },
    });

    if (presenteExistente) {
      return response.status(409).json({
        mensagem: "Já existe um presente cadastrado com esse nome.",
      });
    }

    const presente = await prisma.presente.create({
      data: {
        nome: nome.trim(),
        descricao:
          typeof descricao === "string" ? descricao.trim() || null : null,
        icone:
          typeof icone === "string"
            ? icone.trim() || "fas fa-gift"
            : "fas fa-gift",
        limite: Number(limite),
        ativo: typeof ativo === "boolean" ? ativo : true,
      },
    });

    return response.status(201).json({
      mensagem: "Presente cadastrado com sucesso.",
      presente,
    });
  } catch (erro) {
    console.error("Erro ao cadastrar presente:", erro);

    return response.status(500).json({
      mensagem: "Erro ao cadastrar o presente.",
    });
  }
});

app.put("/presentes/:id", async (request, response) => {
  try {
    const id = validarId(request.params.id);

    if (!id) {
      return response.status(400).json({
        mensagem: "O ID informado é inválido.",
      });
    }

    const { nome, descricao, icone, limite, ativo } = request.body;

    const presenteExistente = await prisma.presente.findUnique({
      where: {
        id,
      },
    });

    if (!presenteExistente) {
      return response.status(404).json({
        mensagem: "Presente não encontrado.",
      });
    }

    if (typeof nome !== "string" || nome.trim().length < 2) {
      return response.status(400).json({
        mensagem: "Informe um nome válido para o presente.",
      });
    }

    if (!validarLimite(limite)) {
      return response.status(400).json({
        mensagem: "O limite deve ser um número inteiro maior ou igual a 1.",
      });
    }

    const quantidadeEscolhida = await prisma.escolhaPresente.count({
      where: {
        presenteId: id,
      },
    });

    if (Number(limite) < quantidadeEscolhida) {
      return response.status(400).json({
        mensagem:
          `Este presente já possui ${quantidadeEscolhida} escolha(s). ` +
          "O limite não pode ser menor que essa quantidade.",
      });
    }

    const nomeDuplicado = await prisma.presente.findFirst({
      where: {
        nome: nome.trim(),
        NOT: {
          id,
        },
      },
    });

    if (nomeDuplicado) {
      return response.status(409).json({
        mensagem: "Já existe outro presente cadastrado com esse nome.",
      });
    }

    const dados = {
      nome: nome.trim(),
      descricao:
        typeof descricao === "string" ? descricao.trim() || null : null,
      icone:
        typeof icone === "string"
          ? icone.trim() || "fas fa-gift"
          : "fas fa-gift",
      limite: Number(limite),
    };

    if (typeof ativo === "boolean") {
      dados.ativo = ativo;
    }

    const presente = await prisma.presente.update({
      where: {
        id,
      },
      data: dados,
    });

    return response.json({
      mensagem: "Presente atualizado com sucesso.",
      presente,
    });
  } catch (erro) {
    console.error("Erro ao atualizar presente:", erro);

    return response.status(500).json({
      mensagem: "Erro ao atualizar o presente.",
    });
  }
});

app.delete("/presentes/:id", async (request, response) => {
  try {
    const id = validarId(request.params.id);

    if (!id) {
      return response.status(400).json({
        mensagem: "O ID informado é inválido.",
      });
    }

    const presente = await prisma.presente.findUnique({
      where: {
        id,
      },
    });

    if (!presente) {
      return response.status(404).json({
        mensagem: "Presente não encontrado.",
      });
    }

    if (!presente.ativo) {
      return response.status(400).json({
        mensagem: "Este presente já está desativado.",
      });
    }

    const presenteDesativado = await prisma.presente.update({
      where: {
        id,
      },
      data: {
        ativo: false,
      },
    });

    return response.json({
      mensagem: "Presente desativado com sucesso.",
      presente: presenteDesativado,
    });
  } catch (erro) {
    console.error("Erro ao desativar presente:", erro);

    return response.status(500).json({
      mensagem: "Erro ao desativar o presente.",
    });
  }
});

app.patch("/presentes/:id/ativar", async (request, response) => {
  try {
    const id = validarId(request.params.id);

    if (!id) {
      return response.status(400).json({
        mensagem: "O ID informado é inválido.",
      });
    }

    const presente = await prisma.presente.findUnique({
      where: {
        id,
      },
    });

    if (!presente) {
      return response.status(404).json({
        mensagem: "Presente não encontrado.",
      });
    }

    if (presente.ativo) {
      return response.status(400).json({
        mensagem: "Este presente já está ativo.",
      });
    }

    const presenteAtivado = await prisma.presente.update({
      where: {
        id,
      },
      data: {
        ativo: true,
      },
    });

    return response.json({
      mensagem: "Presente ativado com sucesso.",
      presente: presenteAtivado,
    });
  } catch (erro) {
    console.error("Erro ao ativar presente:", erro);

    return response.status(500).json({
      mensagem: "Erro ao ativar o presente.",
    });
  }
});

app.post("/escolhas", async (request, response) => {
  try {
    const { nomeConvidado, presenteId } = request.body;

    if (typeof nomeConvidado !== "string" || nomeConvidado.trim().length < 3) {
      return response.status(400).json({
        mensagem: "Digite um nome válido com pelo menos 3 letras.",
      });
    }

    const idPresente = validarId(presenteId);

    if (!idPresente) {
      return response.status(400).json({
        mensagem: "O presente selecionado é inválido.",
      });
    }

    const nome = nomeConvidado.trim();
    const nomeNormalizado = normalizarNome(nome);

    const escolha = await prisma.$transaction(
      async (transaction) => {
        const escolhaExistente = await transaction.escolhaPresente.findUnique({
          where: {
            nomeNormalizado,
          },
          include: {
            presente: true,
          },
        });

        if (escolhaExistente) {
          throw criarErro(
            `Este nome já escolheu o presente: ${escolhaExistente.presente.nome}.`,
            409,
          );
        }

        const presente = await transaction.presente.findUnique({
          where: {
            id: idPresente,
          },
        });

        if (!presente) {
          throw criarErro("Presente não encontrado.", 404);
        }

        if (!presente.ativo) {
          throw criarErro("Este presente não está mais disponível.", 400);
        }

        const quantidadeEscolhida = await transaction.escolhaPresente.count({
          where: {
            presenteId: idPresente,
          },
        });

        if (quantidadeEscolhida >= presente.limite) {
          throw criarErro(
            "Este presente já atingiu o limite de escolhas.",
            409,
          );
        }

        return transaction.escolhaPresente.create({
          data: {
            nomeConvidado: nome,
            nomeNormalizado,
            presenteId: idPresente,
          },
          include: {
            presente: true,
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );

    return response.status(201).json({
      mensagem: "Presente escolhido com sucesso.",
      escolha: {
        id: escolha.id,
        presenteId: escolha.presenteId,
        presente: escolha.presente.nome,
        dataEscolha: escolha.dataEscolha,
      },
    });
  } catch (erro) {
    console.error("Erro ao registrar escolha:", erro);

    if (erro.status) {
      return response.status(erro.status).json({
        mensagem: erro.message,
      });
    }

    if (
      erro instanceof Prisma.PrismaClientKnownRequestError &&
      erro.code === "P2002"
    ) {
      return response.status(409).json({
        mensagem: "Este nome já registrou uma escolha.",
      });
    }

    if (
      erro instanceof Prisma.PrismaClientKnownRequestError &&
      erro.code === "P2034"
    ) {
      return response.status(409).json({
        mensagem:
          "Outra pessoa acabou de escolher este presente. Tente novamente.",
      });
    }

    return response.status(500).json({
      mensagem: "Erro ao registrar a escolha do presente.",
    });
  }
});

app.get("/escolhas", async (request, response) => {
  try {
    const presentes = await prisma.presente.findMany({
      where: {
        escolhas: {
          some: {},
        },
      },
      include: {
        _count: {
          select: {
            escolhas: true,
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    });

    const resultado = presentes.map((presente) => ({
      presenteId: presente.id,
      nome: presente.nome,
      quantidadeEscolhida: presente._count.escolhas,
      limite: presente.limite,
      restantes: Math.max(presente.limite - presente._count.escolhas, 0),
      indisponivel: presente._count.escolhas >= presente.limite,
    }));

    return response.json(resultado);
  } catch (erro) {
    console.error("Erro ao buscar escolhas:", erro);

    return response.status(500).json({
      mensagem: "Erro ao buscar os presentes escolhidos.",
    });
  }
});

/*
  CONFIRMAR OU ATUALIZAR PRESENÇA

  Corpo esperado:

  {
    "nomeConvidado": "Maria da Silva",
    "presenca": true
  }

  Também aceita "Sim" e "Não".
*/

app.post("/confirmacoes", async (request, response) => {
  try {
    const { nomeConvidado, presenca } = request.body;

    if (typeof nomeConvidado !== "string" || nomeConvidado.trim().length < 3) {
      return response.status(400).json({
        mensagem: "Digite um nome válido com pelo menos 3 letras.",
      });
    }

    const presencaConvertida = converterPresenca(presenca);

    if (presencaConvertida === null) {
      return response.status(400).json({
        mensagem: "Informe se você estará presente ou não.",
      });
    }

    const nome = nomeConvidado.trim();
    const nomeNormalizado = normalizarNome(nome);

    const confirmacaoExistente = await prisma.confirmacaoPresenca.findUnique({
      where: {
        nomeNormalizado,
      },
    });

    const confirmacao = await prisma.confirmacaoPresenca.upsert({
      where: {
        nomeNormalizado,
      },
      update: {
        nomeConvidado: nome,
        presenca: presencaConvertida,
      },
      create: {
        nomeConvidado: nome,
        nomeNormalizado,
        presenca: presencaConvertida,
      },
    });

    return response.status(confirmacaoExistente ? 200 : 201).json({
      mensagem: confirmacaoExistente
        ? "Sua confirmação foi atualizada com sucesso."
        : presencaConvertida
          ? "Presença confirmada! Ficamos muito felizes com sua participação."
          : "Resposta registrada. Agradecemos por nos avisar.",
      confirmacao: {
        nomeConvidado: confirmacao.nomeConvidado,
        presenca: confirmacao.presenca,
        dataConfirmacao: confirmacao.dataConfirmacao,
        dataAtualizacao: confirmacao.dataAtualizacao,
      },
    });
  } catch (erro) {
    console.error("Erro ao confirmar presença:", erro);

    return response.status(500).json({
      mensagem: "Erro ao registrar a confirmação de presença.",
    });
  }
});

/*
  ROTA PARA VOCÊS CONSULTAREM AS CONFIRMAÇÕES.

  Mostra os nomes, portanto futuramente deve ficar
  protegida na página administrativa.
*/

app.get("/confirmacoes", async (request, response) => {
  try {
    const confirmacoes = await prisma.confirmacaoPresenca.findMany({
      orderBy: [
        {
          presenca: "desc",
        },
        {
          nomeConvidado: "asc",
        },
      ],
    });

    const totalConfirmados = confirmacoes.filter(
      (item) => item.presenca,
    ).length;

    const totalAusentes = confirmacoes.filter((item) => !item.presenca).length;

    return response.json({
      totalRespostas: confirmacoes.length,
      totalConfirmados,
      totalAusentes,
      confirmacoes: confirmacoes.map((item) => ({
        id: item.id,
        nomeConvidado: item.nomeConvidado,
        presenca: item.presenca,
        resposta: item.presenca ? "Sim" : "Não",
        dataConfirmacao: item.dataConfirmacao,
        dataAtualizacao: item.dataAtualizacao,
      })),
    });
  } catch (erro) {
    console.error("Erro ao buscar confirmações:", erro);

    return response.status(500).json({
      mensagem: "Erro ao buscar as confirmações de presença.",
    });
  }
});

app.post("/presentes-iniciais", async (request, response) => {
  try {
    const resultados = [];

    for (const presente of presentesIniciais) {
      const resultado = await prisma.presente.upsert({
        where: {
          nome: presente.nome,
        },
        update: {
          descricao: presente.descricao,
          icone: presente.icone,
          limite: presente.limite,
        },
        create: presente,
      });

      resultados.push(resultado);
    }

    return response.status(201).json({
      mensagem: "Lista de presentes cadastrada ou atualizada com sucesso.",
      total: resultados.length,
      presentes: resultados,
    });
  } catch (erro) {
    console.error("Erro ao cadastrar presentes:", erro);

    return response.status(500).json({
      mensagem: "Erro ao cadastrar a lista de presentes.",
    });
  }
});

app.get("/admin", async (request, response) => {
  try {
    // Todos os presentes
    const presentes = await prisma.presente.findMany({
      include: {
        _count: {
          select: {
            escolhas: true,
          },
        },
      },
    });

    // Todas as escolhas
    const escolhas = await prisma.escolhaPresente.findMany({
      include: {
        presente: true,
      },
    });

    // Todas as confirmações
    const confirmacoes = await prisma.confirmacaoPresenca.findMany();

    const confirmados = confirmacoes.filter((item) => item.presenca).length;

    const naoConfirmados = confirmacoes.filter((item) => !item.presenca).length;

    const presentesEscolhidos = escolhas.length;

    const presentesRestantes = presentes.reduce((total, presente) => {
      const restantes = presente.limite - presente._count.escolhas;

      return total + Math.max(restantes, 0);
    }, 0);

    const convidados = [];

    const mapa = new Map();

    escolhas.forEach((escolha) => {
      mapa.set(normalizarNome(escolha.nomeConvidado), {
        nome: escolha.nomeConvidado,
        presente: escolha.presente.nome,
        presenca: null,
      });
    });

    confirmacoes.forEach((confirmacao) => {
      const chave = normalizarNome(confirmacao.nomeConvidado);

      if (mapa.has(chave)) {
        mapa.get(chave).presenca = confirmacao.presenca;
      } else {
        mapa.set(chave, {
          nome: confirmacao.nomeConvidado,
          presente: null,
          presenca: confirmacao.presenca,
        });
      }
    });

    mapa.forEach((item) => convidados.push(item));

    convidados.sort((a, b) => a.nome.localeCompare(b.nome));

    return response.json({
      resumo: {
        confirmados,
        naoConfirmados,
        presentesEscolhidos,
        presentesRestantes,
      },
      convidados,
    });
  } catch (erro) {
    console.error(erro);

    return response.status(500).json({
      mensagem: "Erro ao carregar o painel administrativo.",
    });
  }
});
app.post("/admin/login", (req, res) => {
  const { senha } = req.body;

  if (senha !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({
      mensagem: "Senha incorreta.",
    });
  }

  req.session.admin = true;

  return res.json({
    mensagem: "Login realizado com sucesso.",
  });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});

async function encerrarServidor() {
  await prisma.$disconnect();
  process.exit(0);
}

process.on("SIGINT", encerrarServidor);
process.on("SIGTERM", encerrarServidor);
