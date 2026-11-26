"use client";

import { useState, useEffect } from "react";
import Pagina from "./components/shared/pagina.component";
import ModalDetalhes from "./components/shared/modal-detalhes.component";

interface Item {
  id: number;
  nome: string;
  categoria: string;
  estado: string;
  descricao: string;
  contato: string;
}

interface ItemDetalhes {
  id: string;
  titulo: string;
  categoria: string;
  estado: string;
  descricao: string;
  contato: string;
}

export default function Home() {
  const [itens, setItens] = useState<Item[]>([]);
  const [pesquisa, setPesquisa] = useState("");
  const [itemSelecionado, setItemSelecionado] =
    useState<ItemDetalhes | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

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
  }, []);

  const itensFiltrados = itens.filter((item) =>
    item.nome.toLowerCase().includes(pesquisa.toLowerCase())
  );

  return (
    <Pagina
      titulo="Mural de Trocas"
      subtitulo="Encontre itens disponíveis para troca."
    >
      <section className="mural-conteudo">
        <input
          type="text"
          placeholder="Pesquisar itens..."
          value={pesquisa}
          onChange={(e) => setPesquisa(e.target.value)}
          className="mural-pesquisa"
          aria-label="Pesquisar itens"
        />

        <div className="mural-lista">
          {itensFiltrados.map((item) => (
            <div key={item.id} className="mural-card">
              <h2 className="mural-titulo">{item.nome}</h2>

              <p className="mural-categoria">{item.categoria}</p>

              <p className="mural-descricao">{item.descricao}</p>

              {/* Botão para ver detalhes */}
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

        {/* Modal Detalhes */}
        <ModalDetalhes
          item={itemSelecionado}
          aoFechar={() => setItemSelecionado(null)}
        />
      </section>
    </Pagina>
  );
}