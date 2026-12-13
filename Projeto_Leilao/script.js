const API_BASE_URL = "https://api.pokemontcg.io/v2/cards";
const DURACAO_24H = 24 * 60 * 60 * 1000;

let lotes = [
  {
    id: 1,
    titulo: "Mewtwo — Base Set",
    condicao: "SP (Slightly Played)",
    imagem: "https://images.pokemontcg.io/base1/10_hires.png",
    lanceAtual: 80,
    incrementoMinimo: 5,
    ultimoLicitante: "Nenhum lance ainda",
    whatsappLicitante: "",
    fimEm: Date.now() + DURACAO_24H
  },
  {
    id: 2,
    titulo: "Alolan Exeggutor GX",
    condicao: "NM (Near Mint)",
    imagem: "https://images.pokemontcg.io/sm4/74_hires.png",
    lanceAtual: 35,
    incrementoMinimo: 2,
    ultimoLicitante: "Nenhum lance ainda",
    whatsappLicitante: "",
    fimEm: Date.now() + DURACAO_24H
  }
];

const gridLotes = document.getElementById("grid-lotes");
const resultadosApi = document.getElementById("resultados-api");
const inputBusca = document.getElementById("busca-carta");
const btnBuscarApi = document.getElementById("btn-buscar-api");

const modal = document.getElementById("modal-lance");
const fecharModal = document.getElementById("fechar-modal");
const formLance = document.getElementById("form-lance");

// Cria dinamicamente o formulário de cadastro de lote logo acima do grid de lotes
function criarFormularioCadastro() {
  if (document.getElementById("secao-cadastro-lote")) return;

  const secao = document.createElement("section");
  secao.id = "secao-cadastro-lote";
  secao.className = "painel-rapido";
  secao.innerHTML = `
    <h2>📦 Cadastrar Carta no Leilão (24h)</h2>
    <form id="form-cadastro-lote" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; align-items: end;">
      <div>
        <label for="cad-titulo" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Nome da Carta / Edição</label>
        <input type="text" id="cad-titulo" placeholder="Ex: Pikachu — Base Set" required style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
      </div>
      <div>
        <label for="cad-condicao" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Condição</label>
        <input type="text" id="cad-condicao" value="NM (Near Mint)" required style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
      </div>
      <div>
        <label for="cad-lance" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Lance Inicial (R$)</label>
        <input type="number" id="cad-lance" value="30" min="1" required style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
      </div>
      <div>
        <label for="cad-imagem" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">URL da Imagem</label>
        <input type="url" id="cad-imagem" placeholder="Cole ou clique na carta acima" required style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
      </div>
      <button type="submit" class="btn-confirmar" style="height:42px;">+ Publicar Lote</button>
    </form>
  `;

  gridLotes.parentNode.insertBefore(secao, gridLotes);

  document.getElementById("form-cadastro-lote").addEventListener("submit", (e) => {
    e.preventDefault();
    const titulo = document.getElementById("cad-titulo").value.trim();
    const condicao = document.getElementById("cad-condicao").value.trim();
    const lanceInicial = Number(document.getElementById("cad-lance").value);
    const imagem = document.getElementById("cad-imagem").value.trim();

    if (!titulo || !imagem || !Number.isFinite(lanceInicial) || lanceInicial <= 0) {
      alert("Preencha nome, imagem e lance inicial válido.");
      return;
    }

    const novoLote = {
      id: Date.now(),
      titulo,
      condicao,
      imagem,
      lanceAtual: lanceInicial,
      incrementoMinimo: lanceInicial >= 100 ? 10 : 5,
      ultimoLicitante: "Nenhum lance ainda",
      whatsappLicitante: "",
      fimEm: Date.now() + DURACAO_24H
    };

    lotes.unshift(novoLote);
    renderizarLotes();
    e.target.reset();
    document.getElementById("cad-condicao").value = "NM (Near Mint)";
    document.getElementById("cad-lance").value = "30";
  });
}

async function buscarCartasNaApi() {
  if (!inputBusca || !resultadosApi) return;

  const termo = inputBusca.value.trim();
  if (!termo) {
    resultadosApi.innerHTML = `<p style="color:#fbbf24;">Digite o nome de uma carta para buscar (ex: Pikachu, Mewtwo).</p>`;
    return;
  }

  resultadosApi.innerHTML = `<p style="color:#a8a8b3;">Buscando "${termo}" na API...</p>`;

  try {
    const query = encodeURIComponent(`name:*${termo}*`);
    const url = `${API_BASE_URL}?q=${query}&pageSize=12`;

    const resposta = await fetch(url);
    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    const json = await resposta.json();
    const cartas = json.data || [];

    if (cartas.length === 0) {
      resultadosApi.innerHTML = `<p style="color:#fbbf24;">Nenhuma carta encontrada para "${termo}". Tente em inglês (ex: Pikachu, Charizard).</p>`;
      return;
    }

    renderizarResultadosApi(cartas);
  } catch (erro) {
    console.error("Erro na busca da API:", erro);
    resultadosApi.innerHTML = `
      <p style="color:#ef4444;">
        Não foi possível carregar da API agora (${erro.message}). Você ainda pode colar o link da imagem no formulário abaixo e publicar o lote!
      </p>
    `;
  }
}

function renderizarResultadosApi(cartas) {
  resultadosApi.innerHTML = "";

  cartas.forEach((carta) => {
    const imgUrl = (carta.images && (carta.images.large || carta.images.small)) || "";
    const setNome = (carta.set && carta.set.name) || "Set desconhecido";
    const numero = carta.number || "";

    const div = document.createElement("div");
    div.className = "card-api";
    div.innerHTML = `
      <img src="${imgUrl}" alt="${carta.name}">
      <div>
        <p>${carta.name}</p>
        <small>${setNome} (#${numero})</small>
      </div>
      <button type="button" class="btn-usar-carta">Usar no Cadastro</button>
    `;

    div.querySelector(".btn-usar-carta").onclick = () => {
      const inputTitulo = document.getElementById("cad-titulo");
      const inputImg = document.getElementById("cad-imagem");
      if (inputTitulo) inputTitulo.value = `${carta.name} — ${setNome}`;
      if (inputImg) inputImg.value = imgUrl;
      document.getElementById("secao-cadastro-lote")?.scrollIntoView({ behavior: "smooth" });
    };

    resultadosApi.appendChild(div);
  });
}

function formatarTempo(ms) {
  if (ms <= 0) return "ENCERRADO";
  const totalSegundos = Math.floor(ms / 1000);
  const horas = Math.floor(totalSegundos / 3600);
  const minutos = Math.floor((totalSegundos % 3600) / 60);
  const segundos = totalSegundos % 60;

  return `${String(horas).padStart(2, "0")}h ${String(minutos).padStart(2, "0")}m ${String(segundos).padStart(2, "0")}s`;
}

function renderizarLotes() {
  if (!gridLotes) return;
  gridLotes.innerHTML = "";
  const agora = Date.now();

  lotes.forEach((lote) => {
    const tempoRestante = lote.fimEm - agora;
    const encerrado = tempoRestante <= 0;

    const card = document.createElement("div");
    card.className = "card-lote";
    card.innerHTML = `
      <img src="${lote.imagem}" alt="${lote.titulo}">
      <div class="card-corpo">
        <span class="badge-condicao">${lote.condicao}</span>
        <h3>${lote.titulo}</h3>

        <div class="info-preco">
          <div class="lance-atual">R$ ${lote.lanceAtual.toFixed(2).replace(".", ",")}</div>
          <div class="ultimo-licitante">Líder: <strong>${lote.ultimoLicitante}</strong></div>
        </div>

        <div class="cronometro ${encerrado ? "encerrado" : ""}" id="timer-${lote.id}">
          ⏱️ ${formatarTempo(tempoRestante)}
        </div>

        <button class="btn-lance" onclick="abrirModal(${lote.id})" ${encerrado ? "disabled" : ""}>
          ${encerrado ? "Leilão Encerrado" : `Dar Lance (+R$ ${lote.incrementoMinimo})`}
        </button>
      </div>
    `;
    gridLotes.appendChild(card);
  });
}

function abrirModal(id) {
  const lote = lotes.find((item) => item.id === id);
  if (!lote) return;

  const lanceMinimo = lote.lanceAtual + lote.incrementoMinimo;
  document.getElementById("lote-id").value = lote.id;
  document.getElementById("modal-titulo").innerText = lote.titulo;
  document.getElementById("modal-info-atual").innerText = `Lance atual: R$ ${lote.lanceAtual} | Mínimo agora: R$ ${lanceMinimo}`;

  const inputValor = document.getElementById("valor-lance");
  inputValor.min = lanceMinimo;
  inputValor.value = lanceMinimo;

  modal.classList.remove("escondido");
}

if (fecharModal) {
  fecharModal.onclick = () => modal.classList.add("escondido");
}

if (formLance) {
  formLance.onsubmit = (e) => {
    e.preventDefault();
    const id = Number(document.getElementById("lote-id").value);
    const nome = document.getElementById("nome-comprador").value.trim();
    const whatsapp = document.getElementById("whatsapp-comprador").value.trim();
    const valor = Number(document.getElementById("valor-lance").value);

    const lote = lotes.find((item) => item.id === id);
    const lanceMinimo = lote.lanceAtual + lote.incrementoMinimo;

    if (Date.now() >= lote.fimEm) {
      alert("Este leilão já foi encerrado!");
      modal.classList.add("escondido");
      return;
    }

    if (valor < lanceMinimo) {
      alert(`O lance mínimo permitido agora é R$ ${lanceMinimo},00.`);
      return;
    }

    lote.lanceAtual = valor;
    lote.ultimoLicitante = nome;
    lote.whatsappLicitante = whatsapp;

    const doisMinutos = 2 * 60 * 1000;
    if (lote.fimEm - Date.now() < doisMinutos) {
      lote.fimEm = Date.now() + doisMinutos;
    }

    modal.classList.add("escondido");
    renderizarLotes();
  };
}

if (btnBuscarApi) {
  btnBuscarApi.addEventListener("click", buscarCartasNaApi);
}

if (inputBusca) {
  inputBusca.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      buscarCartasNaApi();
    }
  });
}

setInterval(() => {
  const agora = Date.now();
  lotes.forEach((lote) => {
    const el = document.getElementById(`timer-${lote.id}`);
    if (el) {
      const restante = lote.fimEm - agora;
      el.innerText = `⏱️ ${formatarTempo(restante)}`;
      if (restante <= 0 && !el.classList.contains("encerrado")) {
        renderizarLotes();
      }
    }
  });
}, 1000);

criarFormularioCadastro();
renderizarLotes();