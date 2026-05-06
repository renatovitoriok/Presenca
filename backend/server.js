import express from "express";
import cors from "cors";
import path from "path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
await prisma.$connect();

const app = express();
app.use(cors());
app.use(express.json());

// -----------------------
// Pessoas
// -----------------------
app.get("/pessoas", async (req, res) => {
  try {
    const pessoas = await prisma.pessoa.findMany({
      orderBy: { nome: "asc" },
      select: { id: true, nome: true, sexo: true, ficha: true, fantasia: true, camiseta: true },
    });
    res.json(pessoas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "db error" });
  }
});

// -----------------------
// Eventos
// -----------------------
app.get("/eventos", async (req, res) => {
  try {
    const eventos = await prisma.evento.findMany({ orderBy: { data_evento: "asc" } });
    const formatado = eventos.map((e) => ({
      ...e,
      data_evento: new Date(e.data_evento).toLocaleDateString("pt-BR"),
    }));
    res.json(formatado);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "db error" });
  }
});

// -----------------------
// Frequências por evento
// -----------------------
app.get("/frequencias", async (req, res) => {
  const evento_id = parseInt(req.query.evento_id);
  if (!evento_id) return res.status(400).json({ error: "evento_id required" });

  try {
    const frequencias = await prisma.frequencia.findMany({
      where: { evento_id },
      include: { pessoa: true },
      orderBy: { pessoa: { nome: "asc" } },
    });
    const result = frequencias.map((f) => ({
      id: f.id,
      pessoa_id: f.pessoa_id,
      evento_id: f.evento_id,
      presente: f.presente,
      nome: f.pessoa.nome,
      sexo: f.pessoa.sexo,
    }));
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "db error" });
  }
});

// -----------------------
// Marcar presença (PUT)
// -----------------------
app.put("/frequencias", async (req, res) => {
  const { pessoa_id, evento_id, presente } = req.body;
  if (!pessoa_id || !evento_id) return res.status(400).json({ error: "pessoa_id e evento_id required" });

  try {
    const freq = await prisma.frequencia.upsert({
      where: { pessoa_id_evento_id: { pessoa_id, evento_id } },
      update: { presente },
      create: { pessoa_id, evento_id, presente },
    });
    res.json(freq);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "db error" });
  }
});

// -----------------------
// Gerar frequências para evento
// -----------------------
app.post("/frequencias/generate-for-event", async (req, res) => {
  const { evento_id } = req.body;
  if (!evento_id) return res.status(400).json({ error: "evento_id required" });

  try {
    const pessoas = await prisma.pessoa.findMany({ select: { id: true } });
    const data = pessoas.map((p) => ({
      pessoa_id: p.id,
      evento_id,
      presente: null,
    }));
    await prisma.frequencia.createMany({ data, skipDuplicates: true });
    res.json({ message: "ok", count: data.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "db error" });
  }
});

// -----------------------
// Presenças do dia
// -----------------------
app.get("/presencas-dia", async (req, res) => {
  try {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const amanha = new Date(hoje);
    amanha.setDate(amanha.getDate() + 1);

    const evento = await prisma.evento.findFirst({
      where: { data_evento: { gte: hoje, lt: amanha } },
    });
    if (!evento) return res.json([]);

    const frequencias = await prisma.frequencia.findMany({
      where: { evento_id: evento.id, presente: true },
      include: { pessoa: true },
      orderBy: { pessoa: { nome: "asc" } },
    });
    res.json(frequencias.map((f) => ({ nome: f.pessoa.nome, sexo: f.pessoa.sexo })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "db error" });
  }
});

// Servir frontend estático
app.use(express.static(path.resolve("../frontend")));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API rodando na porta ${PORT}`));
