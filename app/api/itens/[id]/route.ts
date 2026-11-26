import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const itemId = Number(id);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json(
        { erro: "ID inválido." },
        { status: 400 }
      );
    }

    const { nome, categoria, estado, descricao, contato } =
      await request.json();

    if (!nome || !categoria || !estado || !descricao || !contato) {
      return NextResponse.json(
        { erro: "Preencha todos os campos." },
        { status: 400 }
      );
    }

    const itemExistente = await prisma.item.findUnique({
      where: { id: itemId },
    });

    if (!itemExistente) {
      return NextResponse.json(
        { erro: "Item não encontrado." },
        { status: 404 }
      );
    }

    const item = await prisma.item.update({
      where: { id: itemId },
      data: {
        nome,
        categoria,
        estado,
        descricao,
        contato,
      },
    });

    return NextResponse.json(item, { status: 200 });
  } catch {
    return NextResponse.json(
      { erro: "Erro ao atualizar item." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const itemId = Number(id);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json(
        { erro: "ID inválido." },
        { status: 400 }
      );
    }

    const itemExistente = await prisma.item.findUnique({
      where: { id: itemId },
    });

    if (!itemExistente) {
      return NextResponse.json(
        { erro: "Item não encontrado." },
        { status: 404 }
      );
    }

    await prisma.item.delete({
      where: { id: itemId },
    });

    return NextResponse.json(
      { mensagem: "Item excluído com sucesso." },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { erro: "Erro ao excluir item." },
      { status: 500 }
    );
  }
}