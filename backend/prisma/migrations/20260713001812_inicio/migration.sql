-- CreateTable
CREATE TABLE "Presente" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "icone" TEXT,
    "limite" INTEGER NOT NULL DEFAULT 1,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Presente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EscolhaPresente" (
    "id" SERIAL NOT NULL,
    "nomeConvidado" TEXT NOT NULL,
    "nomeNormalizado" TEXT NOT NULL,
    "presenteId" INTEGER NOT NULL,
    "dataEscolha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EscolhaPresente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConfirmacaoPresenca" (
    "id" SERIAL NOT NULL,
    "nomeConvidado" TEXT NOT NULL,
    "nomeNormalizado" TEXT NOT NULL,
    "presenca" BOOLEAN NOT NULL,
    "dataConfirmacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataAtualizacao" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConfirmacaoPresenca_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Presente_nome_key" ON "Presente"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "EscolhaPresente_nomeNormalizado_key" ON "EscolhaPresente"("nomeNormalizado");

-- CreateIndex
CREATE INDEX "EscolhaPresente_presenteId_idx" ON "EscolhaPresente"("presenteId");

-- CreateIndex
CREATE UNIQUE INDEX "ConfirmacaoPresenca_nomeNormalizado_key" ON "ConfirmacaoPresenca"("nomeNormalizado");

-- AddForeignKey
ALTER TABLE "EscolhaPresente" ADD CONSTRAINT "EscolhaPresente_presenteId_fkey" FOREIGN KEY ("presenteId") REFERENCES "Presente"("id") ON DELETE CASCADE ON UPDATE CASCADE;
