"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";

export interface Item {
  id: number;
  nome: string;
  categoria: string;
  estado: string;
  descricao: string;
  contato: string;
  usuarioId: number;
}

type ModalItemProps = {
  item: Item | null;
  usuarioId: number;
  aoFechar: () => void;
  aoSalvar: (item: Item) => void;
};

export default function ModalItem({
  item,
  usuarioId,
  aoFechar,
  aoSalvar,
}: ModalItemProps) {
  const [nome, setNome] = useState(item?.nome ?? "");
  const [categoria, setCategoria] = useState(item?.categoria ?? "");
  const [estado, setEstado] = useState(item?.estado ?? "");
  const [descricao, setDescricao] = useState(item?.descricao ?? "");
  const [contato, setContato] = useState(item?.contato ?? "");

  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const editando = item !== null;

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    setErro("");
    setSalvando(true);

    try {
      const resposta = await fetch(
        editando ? `/api/itens/${item.id}` : "/api/itens",
        {
          method: editando ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nome: nome.trim(),
            categoria: categoria.trim(),
            estado: estado.trim(),
            descricao: descricao.trim(),
            contato: contato.trim(),
            ...(!editando && { usuarioId }),
          }),
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || "Erro ao salvar item.");
      }

      aoSalvar(dados);
      aoFechar();
    } catch (erro) {
      setErro(
        erro instanceof Error
          ? erro.message
          : "Não foi possível salvar o item."
      );
    } finally {
      setSalvando(false);
    }
  }

  const classeInput =
    "w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-modal-item"
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between pb-4">
          <h2
            id="titulo-modal-item"
            className="text-xl font-bold text-slate-900"
          >
            {editando ? "Editar item" : "Cadastrar item"}
          </h2>

          <button
            type="button"
            onClick={aoFechar}
            disabled={salvando}
            aria-label="Fechar modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={salvar} className="flex flex-col gap-4">
          <div>
            <label htmlFor="nome-item" className="mb-1 block text-sm font-medium text-slate-700">
              Nome do item
            </label>

            <input
              id="nome-item"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Digite o nome do item"
              className={classeInput}
              required
            />
          </div>

          <div>
            <label htmlFor="categoria-item" className="mb-1 block text-sm font-medium text-slate-700">
              Categoria
            </label>

            <input
              id="categoria-item"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              placeholder="Ex.: Eletrônicos"
              className={classeInput}
              required
            />
          </div>

          <div>
            <label htmlFor="estado-item" className="mb-1 block text-sm font-medium text-slate-700">
              Estado de conservação
            </label>

            <input
              id="estado-item"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              placeholder="Ex.: Usado, em bom estado"
              className={classeInput}
              required
            />
          </div>

          <div>
            <label htmlFor="descricao-item" className="mb-1 block text-sm font-medium text-slate-700">
              Descrição
            </label>

            <textarea
              id="descricao-item"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva seu item"
              className={classeInput}
              rows={4}
              required
            />
          </div>

          <div>
            <label htmlFor="contato-item" className="mb-1 block text-sm font-medium text-slate-700">
              Meio de contato
            </label>

            <input
              id="contato-item"
              value={contato}
              onChange={(e) => setContato(e.target.value)}
              placeholder="Telefone, e-mail ou WhatsApp"
              className={classeInput}
              required
            />
          </div>

          {erro && (
            <p role="alert" className="text-sm text-red-600">
              {erro}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={aoFechar}
              disabled={salvando}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={salvando}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {salvando
                ? "Salvando..."
                : editando
                  ? "Salvar alterações"
                  : "Cadastrar item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}