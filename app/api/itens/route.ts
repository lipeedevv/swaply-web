import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function GET() {
  try {
    const itens = await prisma.item.findMany();

    return NextResponse.json(itens, { status: 200 });
  } catch {
    return NextResponse.json(
      { erro: "Erro ao buscar itens." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { nome, categoria, estado, descricao, contato, usuarioId } =
      await request.json();

    if (!nome || !categoria || !estado || !descricao || !contato || !usuarioId) {
      return NextResponse.json(
        { erro: "Preencha todos os campos." },
        { status: 400 }
      );
    }

    const item = await prisma.item.create({
      data: {
        nome,
        categoria,
        estado,
        descricao,
        contato,
        usuarioId,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch {
    return NextResponse.json(
      { erro: "Erro ao cadastrar item." },
      { status: 500 }
    );
  }
}