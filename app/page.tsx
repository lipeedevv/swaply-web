"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";

import Pagina from "./components/shared/pagina.component";
import ModalDetalhes from "./components/shared/modal-detalhes.component";
import ModalItem, {
  type Item,
} from "./components/shared/modal-item.component";

interface ItemDetalhes {
  id: string;
  titulo: string;
  categoria: string;
  estado: string;
  descricao: string;
  contato: string;
}

interface Usuario {
  id: number;
  nome: string;
  email: string;
}

export default function Home() {
  const router = useRouter();

  const [itens, setItens] = useState<Item[]>([]);
  const [pesquisa, setPesquisa] = useState("");

  const [itemSelecionado, setItemSelecionado] =
    useState<ItemDetalhes | null>(null);

  const [usuario, setUsuario] = useState<Usuario | null>(null);

  const [modalAberto, setModalAberto] = useState(false);
  const [itemEditando, setItemEditando] = useState<Item | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [excluindoId, setExcluindoId] = useState<number | null>(null);

  useEffect(() => {
  async function buscarItens() {
    try {
      const resposta = await fetch("/api/itens");

      if (!resposta.ok) {
        throw new Error("Erro ao buscar itens.");
      }

      const dados = await resposta.json();
      setItens(dados);
    } catch {
      setErro("Não foi possível carregar os itens.");
    } finally {
      setCarregando(false);
    }
  }

  buscarItens();

  const carregarUsuario = () => {
    const usuarioSalvo = localStorage.getItem("usuario");

    if (usuarioSalvo) {
      try {
        const dados = JSON.parse(usuarioSalvo);

        if (Number.isInteger(dados.id) && dados.id > 0) {
          setUsuario(dados);
          return;
        }
      } catch {
        localStorage.removeItem("usuario");
      }
    }

    setUsuario(null);
  };

  const temporizador = window.setTimeout(carregarUsuario, 0);

  return () => window.clearTimeout(temporizador);
}, []);

  function abrirCadastro() {
    if (!usuario) {
      alert("Faça login para cadastrar um item.");
      router.push("/login");
      return;
    }

    setItemEditando(null);
    setModalAberto(true);
  }

  function abrirEdicao(item: Item) {
    setItemEditando(item);
    setModalAberto(true);
  }

  function fecharModal() {
    setModalAberto(false);
    setItemEditando(null);
  }

  function salvarItem(itemSalvo: Item) {
    setItens((itensAtuais) => {
      const existe = itensAtuais.some(
        (item) => item.id === itemSalvo.id
      );

      if (existe) {
        return itensAtuais.map((item) =>
          item.id === itemSalvo.id ? itemSalvo : item
        );
      }

      return [...itensAtuais, itemSalvo];
    });
  }

  async function excluirItem(item: Item) {
    const confirmar = window.confirm(
      `Deseja realmente excluir "${item.nome}"?`
    );

    if (!confirmar) return;

    setExcluindoId(item.id);

    try {
      const resposta = await fetch(`/api/itens/${item.id}`, {
        method: "DELETE",
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || "Erro ao excluir item.");
      }

      setItens((itensAtuais) =>
        itensAtuais.filter((i) => i.id !== item.id)
      );
    } catch (erro) {
      alert(
        erro instanceof Error
          ? erro.message
          : "Não foi possível excluir o item."
      );
    } finally {
      setExcluindoId(null);
    }
  }

  const itensFiltrados = itens.filter((item) =>
    item.nome.toLowerCase().includes(pesquisa.toLowerCase())
  );

  return (
    <Pagina
      titulo="Mural de Trocas"
      subtitulo="Encontre itens disponíveis para troca."
    >
      <section className="mural-conteudo">

        {/* Pesquisa e cadastro */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            placeholder="Pesquisar itens..."
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
            className="mural-pesquisa flex-1"
            aria-label="Pesquisar itens"
          />

          <button
            onClick={abrirCadastro}
            className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Cadastrar item
          </button>
        </div>

        {/* Lista de itens */}
        <div className="mural-lista">
          {itensFiltrados.map((item) => (
            <div key={item.id} className="mural-card">
              <h2 className="mural-titulo">{item.nome}</h2>

              <p className="mural-categoria">{item.categoria}</p>

              <p className="mural-descricao">{item.descricao}</p>

              <button
                onClick={() =>
                  setItemSelecionado({
                    id: String(item.id),
                    titulo: item.nome,
                    categoria: item.categoria,
                    estado: item.estado,
                    descricao: item.descricao,
                    contato: item.contato,
                  })
                }
                className="mural-botao"
              >
                Ver detalhes
              </button>

              {/* Ações disponíveis para o dono do item */}
              {usuario && usuario.id === item.usuarioId && (
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => abrirEdicao(item)}
                    disabled={excluindoId !== null}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                  >
                    <Pencil className="h-4 w-4" />
                    Editar
                  </button>

                  <button
                    onClick={() => excluirItem(item)}
                    disabled={excluindoId !== null}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    {excluindoId === item.id
                      ? "Excluindo..."
                      : "Excluir"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {carregando && (
          <p className="mural-vazio">Carregando itens...</p>
        )}

        {erro && (
          <p className="mural-vazio">{erro}</p>
        )}

        {!carregando && !erro && itensFiltrados.length === 0 && (
          <p className="mural-vazio">Nenhum item encontrado.</p>
        )}

        {/* Modal de detalhes */}
        <ModalDetalhes
          item={itemSelecionado}
          aoFechar={() => setItemSelecionado(null)}
        />

        {/* Modal de cadastro e edição */}
        {modalAberto && usuario && (
          <ModalItem
            item={itemEditando}
            usuarioId={usuario.id}
            aoFechar={fecharModal}
            aoSalvar={salvarItem}
          />
        )}
      </section>
    </Pagina>
  );
}