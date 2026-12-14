import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// =========================================================================
// CONFIGURAÇÕES DE PAGAMENTO (PREENCHA COM SEUS DADOS REAIS)
// =========================================================================
const CONFIG_PAGAMENTO = {
  chavePix: "+5571981968180",
  nomeRecebedorPix: "LEONARDO Q B GOMES",
  cidadeRecebedorPix: "SALVADOR",
  linkCartaoCredito: "https://link.mercadopago.com.br/pokemontcg"
};
// =========================================================================

const firebaseConfig = {
  apiKey: "AIzaSyCU9YIZGO7CGSm-KHGfmeK_BlXuiLQjX-g",
  authDomain: "leilao-tcg.firebaseapp.com",
  projectId: "leilao-tcg",
  storageBucket: "leilao-tcg.firebasestorage.app",
  messagingSenderId: "255062227689",
  appId: "1:255062227689:web:371652e25aa8ef53ed0e78",
  measurementId: "G-RK22F4DSEC"
};

const ADMIN_EMAIL = "leo.qbgomes@gmail.com";
const DURACAO_24H = 24 * 60 * 60 * 1000;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let usuarioAtual = null;
let perfilUsuario = null;
let ehAdminAtual = false;
let lotes = [];
let loteSelecionadoId = null;
let loteCheckoutAtual = null;
let valorCheckoutAtual = 0;
let filtroStatusAdmin = "todos";
let fotosReaisCadastro = [];

// --- Gerador Oficial de Payload Pix (EMV / CRC16) ---
function calcularCRC16(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc <<= 1;
      }
    }
  }
  return (crc & 0xffff).toString(16).toUpperCase().padStart(4, "0");
}

function campoEMV(id, valor) {
  const tamanho = String(valor.length).padStart(2, "0");
  return `${id}${tamanho}${valor}`;
}

function gerarPayloadPix({ chave, nome, cidade, valor }) {
  const nomeLimpo = String(nome || "LOJA TCG")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .slice(0, 25);

  const cidadeLimpa = String(cidade || "SALVADOR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .slice(0, 15);

  const valorFormatado = Number(valor).toFixed(2);

  const gui = campoEMV("00", "br.gov.bcb.pix");
  const chaveCampo = campoEMV("01", String(chave).trim());
  const merchantAccount = campoEMV("26", gui + chaveCampo);
  const additionalData = campoEMV("62", campoEMV("05", "***"));

  const semCrc =
    campoEMV("00", "01") +
    merchantAccount +
    campoEMV("52", "0000") +
    campoEMV("53", "986") +
    campoEMV("54", valorFormatado) +
    campoEMV("58", "BR") +
    campoEMV("59", nomeLimpo) +
    campoEMV("60", cidadeLimpa) +
    additionalData +
    "6304";

  return semCrc + calcularCRC16(semCrc);
}

// --- Validação matemática de CPF ---
function validarCPF(cpfBruto) {
  const cpf = String(cpfBruto || "").replace(/\D/g, "");
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(cpf[i]) * (10 - i);
  let d1 = (soma * 10) % 11;
  if (d1 === 10) d1 = 0;
  if (d1 !== Number(cpf[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) soma += Number(cpf[i]) * (11 - i);
  let d2 = (soma * 10) % 11;
  if (d2 === 10) d2 = 0;
  return d2 === Number(cpf[10]);
}

function formatarCPF(valor) {
  const d = String(valor || "").replace(/\D/g, "").slice(0, 11);
  return d
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function formatarCEP(valor) {
  const d = String(valor || "").replace(/\D/g, "").slice(0, 8);
  return d.replace(/(\d{5})(\d)/, "$1-$2");
}

function formatarMoeda(valor) {
  return `R$ ${Number(valor || 0).toFixed(2).replace(".", ",")}`;
}

function primeiroNome(nomeCompleto) {
  const partes = String(nomeCompleto || "").trim().split(/\s+/).filter(Boolean);
  return partes[0] || "Comprador";
}

function perfilEstaCompleto(perfil) {
  return Boolean(
    perfil &&
      perfil.nomeCompleto &&
      validarCPF(perfil.cpf) &&
      perfil.whatsapp &&
      perfil.cep &&
      perfil.logradouro &&
      perfil.numero &&
      perfil.cidade &&
      perfil.uf
  );
}

function exigirCompradorVerificado() {
  if (!usuarioAtual) {
    alert("Você precisa entrar ou criar uma conta antes de continuar.");
    document.getElementById("box-auth").style.display = "block";
    document.getElementById("painel-conta-leilao")?.scrollIntoView({ behavior: "smooth" });
    return false;
  }

  if (!perfilEstaCompleto(perfilUsuario)) {
    alert("Complete seu cadastro (Nome Completo, CPF e Endereço) antes de dar lances ou comprar.");
    document.getElementById("form-perfil-comprador").style.display = "block";
    document.getElementById("painel-conta-leilao")?.scrollIntoView({ behavior: "smooth" });
    return false;
  }

  return true;
}

let carrinho = [];

function adicionarCarrinho(lote, valor) {
  if (!exigirCompradorVerificado()) return;
  if (carrinho.some((item) => item.id === lote.id)) {
    alert("Essa carta já está no carrinho.");
    abrirCarrinho();
    return;
  }
  carrinho.push({
    id: lote.id,
    titulo: lote.titulo,
    preco: Number(valor || lote.precoCompreJa || lote.lanceAtual || 0),
    imagem: Array.isArray(lote.fotos) && lote.fotos.length ? lote.fotos[0] : lote.imagem
  });
  atualizarBadgeCarrinho();
  abrirCarrinho();
}

function removerCarrinho(id) {
  carrinho = carrinho.filter((item) => item.id !== id);
  atualizarBadgeCarrinho();
  renderizarCarrinho();
}

function criarBotaoCarrinho() {
  if (document.getElementById("btn-carrinho-flutuante")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.id = "btn-carrinho-flutuante";
  btn.style.cssText =
    "position:fixed; right:1.2rem; bottom:1.2rem; z-index:1050; padding:0.8rem 1.15rem; border-radius:999px; border:none; background:#10b981; color:#09110e; font-weight:800; cursor:pointer; box-shadow:0 8px 20px rgba(0,0,0,0.4);";
  btn.innerHTML = `🛒 Carrinho (<span id="badge-carrinho">0</span>)`;
  btn.onclick = () => abrirCarrinho();
  document.body.appendChild(btn);
}

function atualizarBadgeCarrinho() {
  criarBotaoCarrinho();
  const badge = document.getElementById("badge-carrinho");
  if (badge) badge.innerText = String(carrinho.length);
}

function criarModalCarrinho() {
  if (document.getElementById("modal-carrinho")) return;
  const modalCar = document.createElement("div");
  modalCar.id = "modal-carrinho";
  modalCar.className = "escondido";
  modalCar.style.cssText =
    "position:fixed; inset:0; background:rgba(0,0,0,0.82); display:flex; align-items:center; justify-content:center; padding:1rem; z-index:1150;";
  modalCar.innerHTML = `
    <div style="background:#141821; border:1px solid rgba(255,255,255,0.1); border-radius:16px; padding:1.3rem; width:100%; max-width:520px; color:#fff; position:relative;">
      <button type="button" id="fechar-carrinho" style="position:absolute; top:0.8rem; right:0.8rem; background:none; border:none; color:#9aa3b2; font-size:1.2rem; cursor:pointer;">✕</button>
      <h3 style="margin:0 0 0.8rem;">🛒 Seu Carrinho</h3>
      <div id="itens-carrinho" style="display:grid; gap:0.55rem; margin-bottom:0.9rem;"></div>
      <div id="cliente-carrinho" style="padding:0.75rem; border-radius:10px; border:1px solid rgba(255,255,255,0.08); background:#1b202c; margin-bottom:0.9rem; font-size:0.85rem;"></div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.9rem;">
        <span>Total:</span>
        <strong id="total-carrinho" style="font-size:1.2rem; color:#34d399;">R$ 0,00</strong>
      </div>
      <button type="button" id="btn-finalizar-carrinho" style="width:100%; padding:0.8rem; border-radius:10px; border:none; background:#10b981; color:#09110e; font-weight:800; cursor:pointer;">
        ✅ Fechar Pedido
      </button>
    </div>
  `;
  document.body.appendChild(modalCar);

  document.getElementById("fechar-carrinho").onclick = () => modalCar.classList.add("escondido");
  document.getElementById("btn-finalizar-carrinho").onclick = () => {
    if (!exigirCompradorVerificado()) return;
    if (!carrinho.length) return alert("Carrinho vazio.");
    const total = carrinho.reduce((s, i) => s + Number(i.preco || 0), 0);
    const titulo = carrinho.length === 1 ? carrinho[0].titulo : `${carrinho.length} cartas no carrinho`;
    modalCar.classList.add("escondido");
    abrirCheckout({ id: carrinho[0].id, titulo }, total);
  };
}

function renderizarCarrinho() {
  const lista = document.getElementById("itens-carrinho");
  const cliente = document.getElementById("cliente-carrinho");
  const totalEl = document.getElementById("total-carrinho");
  if (!lista || !cliente || !totalEl) return;

  lista.innerHTML = carrinho.length
    ? ""
    : `<p style="color:#9aa3b2; font-size:0.88rem;">Nenhuma carta adicionada.</p>`;

  carrinho.forEach((item) => {
    const div = document.createElement("div");
    div.style.cssText =
      "display:flex; justify-content:space-between; align-items:center; gap:0.6rem; padding:0.55rem; border-radius:10px; background:#1b202c; border:1px solid rgba(255,255,255,0.08);";
    div.innerHTML = `
      <div style="display:flex; align-items:center; gap:0.6rem;">
        <img src="${item.imagem}" alt="${item.titulo}" style="width:36px; height:48px; object-fit:cover; border-radius:4px;">
        <span style="font-size:0.88rem; font-weight:600;">${item.titulo}</span>
      </div>
      <div style="display:flex; align-items:center; gap:0.5rem;">
        <strong style="color:#34d399;">${formatarMoeda(item.preco)}</strong>
        <button type="button" data-del="${item.id}" style="background:#27272a; border:none; color:#f87171; border-radius:6px; padding:0.25rem 0.5rem; cursor:pointer;">✕</button>
      </div>
    `;
    div.querySelector("[data-del]").onclick = () => removerCarrinho(item.id);
    lista.appendChild(div);
  });

  cliente.innerHTML = perfilEstaCompleto(perfilUsuario)
    ? `<strong>Comprador:</strong> ${perfilUsuario.nomeCompleto}<br><strong>Endereço:</strong> ${perfilUsuario.logradouro}, ${perfilUsuario.numero} - ${perfilUsuario.bairro}, ${perfilUsuario.cidade}/${perfilUsuario.uf} (${perfilUsuario.cep})`
    : `<span style="color:#fbbf24;">⚠️ Complete seu cadastro (Nome e Endereço) para fechar o pedido.</span>`;

  const total = carrinho.reduce((s, i) => s + Number(i.preco || 0), 0);
  totalEl.innerText = formatarMoeda(total);
}

function abrirCarrinho() {
  criarModalCarrinho();
  renderizarCarrinho();
  document.getElementById("modal-carrinho").classList.remove("escondido");
}

function normalizarCategoriaStatus(statusBruto) {
  const s = String(statusBruto || "Aguardando pagamento").toLowerCase();
  if (s.includes("enviado")) return "enviado";
  if (s === "pago") return "pago";
  return "aguardando";
}

function estiloBadgeStatus(statusBruto) {
  const cat = normalizarCategoriaStatus(statusBruto);
  if (cat === "enviado") {
    return { bg: "#3b82f622", color: "#60a5fa", border: "#3b82f655" };
  }
  if (cat === "pago") {
    return { bg: "#10b98122", color: "#10b981", border: "#10b98155" };
  }
  return { bg: "#f59e0b22", color: "#fbbf24", border: "#f59e0b55" };
}

// --- Modal de Zoom / Inspeção das Fotos Reais ---
function abrirZoomFoto(src, legenda = "") {
  let modalZoom = document.getElementById("modal-zoom-foto");
  if (!modalZoom) {
    modalZoom = document.createElement("div");
    modalZoom.id = "modal-zoom-foto";
    modalZoom.style.cssText =
      "position:fixed; inset:0; background:rgba(0,0,0,0.88); display:flex; flex-direction:column; align-items:center; justify-content:center; padding:1rem; z-index:1200; cursor:zoom-out;";
    modalZoom.innerHTML = `
      <img id="zoom-foto-img" alt="Zoom Carta" style="max-width:92vw; max-height:82vh; border-radius:12px; border:1px solid #3f3f46; object-fit:contain; background:#141821;">
      <p id="zoom-foto-legenda" style="color:#e4e4e7; margin-top:0.65rem; font-size:0.9rem; text-align:center;"></p>
    `;
    modalZoom.onclick = () => {
      modalZoom.style.display = "none";
    };
    document.body.appendChild(modalZoom);
  }
  document.getElementById("zoom-foto-img").src = src;
  document.getElementById("zoom-foto-legenda").innerText = legenda;
  modalZoom.style.display = "flex";
}

// --- Painel de Conta, Cadastro Completo, ViaCEP e Admin ---
function criarPainelConta() {
  if (document.getElementById("painel-conta-leilao")) return;

  const alvo = document.querySelector("header") || document.body.firstElementChild;
  const painel = document.createElement("section");
  painel.id = "painel-conta-leilao";
  painel.style.cssText =
    "margin: 0.75rem auto 1.25rem; max-width: 1160px; padding: 1rem 1.25rem; border-radius: 16px; border: 1px solid rgba(255,255,255,0.09); background: #141821; color: #f3f5f8; box-shadow: 0 10px 26px rgba(0,0,0,0.25);";

  painel.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.75rem;">
      <div>
        <strong id="status-conta-texto">Carregando sessão...</strong>
        <div id="status-perfil-alerta" style="font-size:0.84rem; color:#fbbf24; margin-top:0.15rem;"></div>
      </div>
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
        <button type="button" id="btn-abrir-auth" style="padding:0.55rem 0.9rem; border-radius:10px; border:1px solid rgba(255,255,255,0.16); background:#1b202c; color:#fff; cursor:pointer; font-weight:600;">Entrar / Criar Conta</button>
        <button type="button" id="btn-abrir-perfil" style="display:none; padding:0.55rem 0.9rem; border-radius:10px; border:1px solid rgba(255,255,255,0.16); background:#1b202c; color:#fff; cursor:pointer; font-weight:600;">Meus Dados</button>
        <button type="button" id="btn-abrir-admin" style="display:none; padding:0.55rem 0.9rem; border-radius:10px; border:none; background:#f59e0b; color:#111; font-weight:800; cursor:pointer;">Painel Admin</button>
        <button type="button" id="btn-sair-conta" style="display:none; padding:0.55rem 0.9rem; border-radius:10px; border:1px solid #ef4444; background:transparent; color:#ef4444; cursor:pointer; font-weight:600;">Sair</button>
      </div>
    </div>

    <div id="box-auth" style="display:none; margin-top:1rem; padding-top:1rem; border-top:1px solid rgba(255,255,255,0.08);">
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:0.75rem; align-items:end;">
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">E-mail *</label>
          <input type="email" id="auth-email" placeholder="seuemail@exemplo.com" style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Senha (mín. 6 caracteres) *</label>
          <input type="password" id="auth-senha" placeholder="******" style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
        </div>
        <div style="display:flex; gap:0.5rem;">
          <button type="button" id="btn-fazer-login" style="flex:1; padding:0.65rem; border-radius:8px; border:none; background:#10b981; color:#09110e; font-weight:800; cursor:pointer;">Entrar</button>
          <button type="button" id="btn-criar-conta" style="flex:1; padding:0.65rem; border-radius:8px; border:1px solid #10b981; background:transparent; color:#34d399; font-weight:700; cursor:pointer;">Cadastrar</button>
        </div>
      </div>
      <p id="auth-feedback" style="margin-top:0.5rem; font-size:0.85rem;"></p>
    </div>

    <form id="form-perfil-comprador" style="display:none; margin-top:1rem; padding-top:1rem; border-top:1px solid rgba(255,255,255,0.08);">
      <h3 style="margin-bottom:0.6rem; font-size:1rem;">Dados Obrigatórios para Participar</h3>
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap:0.75rem;">
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Nome Completo *</label>
          <input type="text" id="perf-nome" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">CPF *</label>
          <input type="text" id="perf-cpf" maxlength="14" placeholder="000.000.000-00" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">WhatsApp (com DDD) *</label>
          <input type="text" id="perf-whatsapp" placeholder="(71) 99999-9999" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">CEP *</label>
          <input type="text" id="perf-cep" maxlength="9" placeholder="00000-000" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Rua / Logradouro *</label>
          <input type="text" id="perf-logradouro" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Número *</label>
          <input type="text" id="perf-numero" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Complemento</label>
          <input type="text" id="perf-complemento" placeholder="Apto, Bloco..." style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Bairro *</label>
          <input type="text" id="perf-bairro" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Cidade *</label>
          <input type="text" id="perf-cidade" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">UF *</label>
          <input type="text" id="perf-uf" maxlength="2" placeholder="BA" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff; text-transform:uppercase;">
        </div>
      </div>
      <div style="margin-top:0.85rem; display:flex; align-items:center; gap:0.75rem; flex-wrap:wrap;">
        <button type="submit" style="padding:0.65rem 1.2rem; border-radius:8px; border:none; background:#10b981; color:#09110e; font-weight:800; cursor:pointer;">Salvar Cadastro Completo</button>
        <span id="perfil-feedback" style="font-size:0.85rem;"></span>
      </div>
    </form>

    <div id="box-admin-compradores" style="display:none; margin-top:1rem; padding-top:1rem; border-top:1px solid rgba(255,255,255,0.08);">
      <h3 style="margin-bottom:0.5rem; font-size:1rem; color:#f59e0b;">Controle Admin — Pedidos & Compradores</h3>
      <div id="lista-admin-compradores" style="font-size:0.85rem; display:grid; gap:0.5rem;"></div>
    </div>
  `;

  if (alvo && alvo.parentNode) {
    alvo.parentNode.insertBefore(painel, alvo.nextSibling);
  } else {
    document.body.prepend(painel);
  }

  document.getElementById("btn-abrir-auth").onclick = () => {
    const box = document.getElementById("box-auth");
    box.style.display = box.style.display === "none" ? "block" : "none";
  };

  document.getElementById("btn-abrir-perfil").onclick = () => {
    const form = document.getElementById("form-perfil-comprador");
    form.style.display = form.style.display === "none" ? "block" : "none";
  };

  document.getElementById("btn-abrir-admin").onclick = async () => {
    const box = document.getElementById("box-admin-compradores");
    const abrindo = box.style.display === "none";
    box.style.display = abrindo ? "block" : "none";
    if (abrindo) await carregarListaCompradoresAdmin();
  };

  document.getElementById("btn-sair-conta").onclick = async () => {
    await signOut(auth);
  };

  document.getElementById("btn-fazer-login").onclick = async () => {
    const email = document.getElementById("auth-email").value.trim();
    const senha = document.getElementById("auth-senha").value;
    const fb = document.getElementById("auth-feedback");
    try {
      await signInWithEmailAndPassword(auth, email, senha);
      fb.style.color = "#10b981";
      fb.innerText = "Login realizado com sucesso!";
    } catch (erro) {
      fb.style.color = "#ef4444";
      fb.innerText = "Erro ao entrar: verifique e-mail e senha (" + erro.code + ").";
    }
  };

  document.getElementById("btn-criar-conta").onclick = async () => {
    const email = document.getElementById("auth-email").value.trim();
    const senha = document.getElementById("auth-senha").value;
    const fb = document.getElementById("auth-feedback");
    if (!email || senha.length < 6) {
      fb.style.color = "#ef4444";
      fb.innerText = "Informe um e-mail válido e senha com pelo menos 6 caracteres.";
      return;
    }
    try {
      await createUserWithEmailAndPassword(auth, email, senha);
      fb.style.color = "#10b981";
      fb.innerText = "Conta criada! Preencha seu Nome Completo, CPF e Endereço abaixo.";
    } catch (erro) {
      fb.style.color = "#ef4444";
      fb.innerText = "Não foi possível criar conta (" + erro.code + ").";
    }
  };

  const inputCpf = document.getElementById("perf-cpf");
  inputCpf.addEventListener("input", () => {
    inputCpf.value = formatarCPF(inputCpf.value);
  });

  const inputCep = document.getElementById("perf-cep");
  inputCep.addEventListener("input", async () => {
    inputCep.value = formatarCEP(inputCep.value);
    const limpo = inputCep.value.replace(/\D/g, "");
    if (limpo.length === 8) {
      try {
        const resp = await fetch(`https://viacep.com.br/ws/${limpo}/json/`);
        const dados = await resp.json();
        if (!dados.erro) {
          document.getElementById("perf-logradouro").value = dados.logradouro || "";
          document.getElementById("perf-bairro").value = dados.bairro || "";
          document.getElementById("perf-cidade").value = dados.localidade || "";
          document.getElementById("perf-uf").value = dados.uf || "";
          document.getElementById("perf-numero").focus();
        }
      } catch (e) {
        console.warn("ViaCEP indisponível:", e);
      }
    }
  });

  document.getElementById("form-perfil-comprador").onsubmit = async (e) => {
    e.preventDefault();
    if (!usuarioAtual) return;

    const fb = document.getElementById("perfil-feedback");
    const cpf = document.getElementById("perf-cpf").value.trim();

    if (!validarCPF(cpf)) {
      fb.style.color = "#ef4444";
      fb.innerText = "CPF inválido! Confira os números digitados.";
      inputCpf.focus();
      return;
    }

    const dadosPerfil = {
      uid: usuarioAtual.uid,
      email: usuarioAtual.email,
      nomeCompleto: document.getElementById("perf-nome").value.trim(),
      cpf,
      whatsapp: document.getElementById("perf-whatsapp").value.trim(),
      cep: document.getElementById("perf-cep").value.trim(),
      logradouro: document.getElementById("perf-logradouro").value.trim(),
      numero: document.getElementById("perf-numero").value.trim(),
      complemento: document.getElementById("perf-complemento").value.trim(),
      bairro: document.getElementById("perf-bairro").value.trim(),
      cidade: document.getElementById("perf-cidade").value.trim(),
      uf: document.getElementById("perf-uf").value.trim().toUpperCase(),
      atualizadoEm: Date.now()
    };

    try {
      await setDoc(doc(db, "usuarios", usuarioAtual.uid), dadosPerfil, { merge: true });
      perfilUsuario = dadosPerfil;
      fb.style.color = "#10b981";
      fb.innerText = "Cadastro salvo com segurança! Você já está liberado para dar lances e comprar.";
      atualizarEstadoVisualConta();
    } catch (erro) {
      fb.style.color = "#ef4444";
      fb.innerText = "Erro ao salvar no Firestore: " + erro.message;
    }
  };
}

// --- Modal de Checkout (Pix + Cartão de Crédito) ---
function criarModalCheckout() {
  if (document.getElementById("modal-checkout")) return;

  const modalEl = document.createElement("div");
  modalEl.id = "modal-checkout";
  modalEl.className = "escondido";
  modalEl.style.cssText =
    "position: fixed; inset: 0; background: rgba(0,0,0,0.82); display: flex; align-items: center; justify-content: center; padding: 1rem; z-index: 1100; overflow-y: auto;";

  modalEl.innerHTML = `
    <div style="background: #141821; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 1.4rem; width: 100%; max-width: 470px; color: #fff; position: relative;">
      <button type="button" id="fechar-checkout" style="position: absolute; top: 0.9rem; right: 0.9rem; background: none; border: none; color: #9aa3b2; font-size: 1.2rem; cursor: pointer;">✕</button>
      <h3 style="margin: 0 0 0.35rem;">💳 Finalizar Pagamento</h3>
      <p id="chk-titulo-carta" style="margin: 0; font-weight: 700; color: #f4f4f5;"></p>
      <p id="chk-valor-total" style="margin: 0.25rem 0 1rem; font-size: 1.2rem; font-weight: 800; color: #34d399;"></p>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-bottom: 1rem;">
        <button type="button" id="tab-pix" style="padding: 0.65rem; border-radius: 8px; border: 2px solid #10b981; background: #10b98122; color: #10b981; font-weight: 700; cursor: pointer;">⚡ Pix (QR Code)</button>
        <button type="button" id="tab-cartao" style="padding: 0.65rem; border-radius: 8px; border: 1px solid rgba(255,255,255,0.12); background: #1b202c; color: #e4e4e7; font-weight: 700; cursor: pointer;">💳 Cartão de Crédito</button>
      </div>

      <div id="painel-pix" style="text-align: center;">
        <div style="background: #fff; padding: 0.65rem; border-radius: 10px; display: inline-block; margin-bottom: 0.75rem;">
          <img id="chk-qr-pix" alt="QR Code Pix" style="width: 190px; height: 190px; display: block;">
        </div>
        <div style="text-align: left; margin-bottom: 0.75rem;">
          <label style="display: block; font-size: 0.78rem; color: #9aa3b2; margin-bottom: 0.25rem;">Pix Copia e Cola (valor exato já incluso):</label>
          <div style="display: flex; gap: 0.4rem;">
            <input type="text" id="chk-codigo-pix" readonly style="flex: 1; padding: 0.55rem; border-radius: 8px; border: 1px solid rgba(255,255,255,0.12); background: #1b202c; color: #9aa3b2; font-size: 0.78rem;">
            <button type="button" id="btn-copiar-pix" style="padding: 0.55rem 0.85rem; border-radius: 8px; border: none; background: #27272a; color: #fff; font-weight: 700; cursor: pointer;">Copiar</button>
          </div>
        </div>
        <button type="button" id="btn-confirmar-pix" style="width: 100%; padding: 0.8rem; border-radius: 10px; border: none; background: #10b981; color: #09110e; font-weight: 800; cursor: pointer;">
          ✅ Já fiz o Pix — Reservar / Confirmar Pedido
        </button>
      </div>

      <div id="painel-cartao" style="display: none;">
        <div style="padding: 0.9rem; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1); background: #1b202c; margin-bottom: 0.85rem; font-size: 0.88rem; color: #d4d4d8;">
          Você será direcionado ao ambiente seguro de pagamento para escolher o parcelamento no <strong>Cartão de Crédito</strong>.
        </div>
        <a id="btn-link-cartao" href="#" target="_blank" rel="noopener noreferrer" style="display: block; text-align: center; text-decoration: none; width: 100%; padding: 0.8rem; border-radius: 10px; background: #3b82f6; color: #fff; font-weight: 800; margin-bottom: 0.6rem;">
          Abrir Pagamento no Cartão ↗
        </a>
        <button type="button" id="btn-confirmar-cartao" style="width: 100%; padding: 0.7rem; border-radius: 10px; border: 1px solid #3b82f6; background: transparent; color: #60a5fa; font-weight: 700; cursor: pointer;">
          ✅ Concluí o pagamento no Cartão
        </button>
      </div>

      <p id="chk-feedback" style="margin-top: 0.75rem; font-size: 0.85rem; text-align: center;"></p>
    </div>
  `;

  document.body.appendChild(modalEl);

  const tabPix = document.getElementById("tab-pix");
  const tabCartao = document.getElementById("tab-cartao");
  const painelPix = document.getElementById("painel-pix");
  const painelCartao = document.getElementById("painel-cartao");

  document.getElementById("fechar-checkout").onclick = () => {
    modalEl.classList.add("escondido");
  };

  tabPix.onclick = () => {
    painelPix.style.display = "block";
    painelCartao.style.display = "none";
    tabPix.style.border = "2px solid #10b981";
    tabPix.style.background = "#10b98122";
    tabPix.style.color = "#10b981";
    tabCartao.style.border = "1px solid rgba(255,255,255,0.12)";
    tabCartao.style.background = "#1b202c";
    tabCartao.style.color = "#e4e4e7";
  };

  tabCartao.onclick = () => {
    painelPix.style.display = "none";
    painelCartao.style.display = "block";
    tabCartao.style.border = "2px solid #3b82f6";
    tabCartao.style.background = "#3b82f622";
    tabCartao.style.color = "#60a5fa";
    tabPix.style.border = "1px solid rgba(255,255,255,0.12)";
    tabPix.style.background = "#1b202c";
    tabPix.style.color = "#e4e4e7";
  };

  document.getElementById("btn-copiar-pix").onclick = async () => {
    const input = document.getElementById("chk-codigo-pix");
    await navigator.clipboard.writeText(input.value);
    const fb = document.getElementById("chk-feedback");
    fb.style.color = "#10b981";
    fb.innerText = "Código Pix Copia e Cola copiado!";
  };

  async function registrarPedidoCheckout(metodoPagamento) {
    if (!loteCheckoutAtual || !usuarioAtual || !perfilUsuario) return;
    const fb = document.getElementById("chk-feedback");

    try {
      const itensPedido =
        carrinho.length > 0
          ? carrinho.map((item) => ({
              id: item.id,
              titulo: item.titulo,
              preco: Number(item.preco || 0),
              imagem: item.imagem || ""
            }))
          : [
              {
                id: loteCheckoutAtual.id,
                titulo: loteCheckoutAtual.titulo,
                preco: valorCheckoutAtual,
                imagem: loteCheckoutAtual.imagem || ""
              }
            ];

      const statusInicial = `Aguardando conferência (${metodoPagamento})`;

      // Registro permanente na coleção "pedidos" (não apaga mesmo se remover a carta da vitrine)
      await addDoc(collection(db, "pedidos"), {
        titulo: loteCheckoutAtual.titulo,
        itens: itensPedido,
        valorTotal: valorCheckoutAtual,
        compradorUid: usuarioAtual.uid,
        compradorNome: perfilUsuario.nomeCompleto,
        compradorCpf: perfilUsuario.cpf || "",
        compradorWhatsapp: perfilUsuario.whatsapp || "",
        enderecoEntrega: `${perfilUsuario.logradouro || ""}, ${perfilUsuario.numero || ""} ${perfilUsuario.complemento ? "- " + perfilUsuario.complemento : ""} — ${perfilUsuario.bairro || ""}, ${perfilUsuario.cidade || ""}/${perfilUsuario.uf || ""} (CEP: ${perfilUsuario.cep || "-"})`,
        formaPagamento: metodoPagamento,
        statusPagamento: statusInicial,
        criadoEm: Date.now()
      });

      for (const item of itensPedido) {
        await updateDoc(doc(db, "lotes", item.id), {
          lanceAtual: item.preco,
          ultimoLicitante: primeiroNome(perfilUsuario.nomeCompleto),
          ultimoLicitanteUid: usuarioAtual.uid,
          fimEm: Date.now() - 1000,
          vendidoPorCompraDireta: true,
          formaPagamento: metodoPagamento,
          statusPagamento: statusInicial
        });
      }

      if (carrinho.length > 0) {
        carrinho = [];
        atualizarBadgeCarrinho();
      }

      fb.style.color = "#10b981";
      fb.innerText = "Pedido registrado permanentemente! Status: Aguardando conferência.";
      setTimeout(() => {
        modalEl.classList.add("escondido");
      }, 1500);
    } catch (erro) {
      fb.style.color = "#ef4444";
      fb.innerText = "Erro ao registrar pedido: " + erro.message;
    }
  }

  document.getElementById("btn-confirmar-pix").onclick = () => registrarPedidoCheckout("Pix");
  document.getElementById("btn-confirmar-cartao").onclick = () =>
    registrarPedidoCheckout("Cartão de Crédito");
}

function abrirCheckout(lote, valorFinal) {
  if (!exigirCompradorVerificado()) return;
  criarModalCheckout();

  loteCheckoutAtual = lote;
  valorCheckoutAtual = Number(valorFinal);

  document.getElementById("chk-titulo-carta").innerText = lote.titulo;
  document.getElementById("chk-valor-total").innerText = `Total: ${formatarMoeda(valorCheckoutAtual)}`;
  document.getElementById("chk-feedback").innerText = "";

  const payloadPix = gerarPayloadPix({
    chave: CONFIG_PAGAMENTO.chavePix,
    nome: CONFIG_PAGAMENTO.nomeRecebedorPix,
    cidade: CONFIG_PAGAMENTO.cidadeRecebedorPix,
    valor: valorCheckoutAtual
  });

  document.getElementById("chk-codigo-pix").value = payloadPix;
  document.getElementById("chk-qr-pix").src =
    `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(payloadPix)}`;
  document.getElementById("btn-link-cartao").href = CONFIG_PAGAMENTO.linkCartaoCredito;

  document.getElementById("tab-pix").click();
  document.getElementById("modal-checkout").classList.remove("escondido");
}

// --- Painel Admin (Histórico Permanente de Pedidos + Compradores) ---
async function carregarListaCompradoresAdmin() {
  const container = document.getElementById("lista-admin-compradores");
  if (!container || !ehAdminAtual) return;
  container.innerHTML = "Carregando pedidos e cadastros...";

  try {
    const [snapUsuarios, snapPedidos, snapLotes] = await Promise.all([
      getDocs(collection(db, "usuarios")),
      getDocs(collection(db, "pedidos")),
      getDocs(collection(db, "lotes"))
    ]);

    const usuariosPorUid = {};
    snapUsuarios.forEach((docSnap) => {
      usuariosPorUid[docSnap.id] = docSnap.data();
    });

    const pedidos = [];
    snapPedidos.forEach((docSnap) => {
      pedidos.push({ id: docSnap.id, origem: "pedidos", ...docSnap.data() });
    });

    snapLotes.forEach((docSnap) => {
      const l = { id: docSnap.id, ...docSnap.data() };
      const jaRegistrado = pedidos.some(
        (p) => Array.isArray(p.itens) && p.itens.some((it) => it.id === l.id)
      );
      if (l.ultimoLicitanteUid && !jaRegistrado) {
        pedidos.push({
          id: l.id,
          origem: "lotes",
          titulo: l.titulo,
          valorTotal: Number(l.lanceAtual || 0),
          compradorUid: l.ultimoLicitanteUid,
          compradorNome: l.ultimoLicitante,
          formaPagamento: l.formaPagamento || "Leilão",
          statusPagamento: l.statusPagamento || "Aguardando pagamento",
          criadoEm: l.criadoEm || 0
        });
      }
    });

    pedidos.sort((a, b) => Number(b.criadoEm || 0) - Number(a.criadoEm || 0));

    const qtdAguardando = pedidos.filter(
      (p) => normalizarCategoriaStatus(p.statusPagamento) === "aguardando"
    ).length;
    const qtdPagos = pedidos.filter(
      (p) => normalizarCategoriaStatus(p.statusPagamento) === "pago"
    ).length;
    const qtdEnviados = pedidos.filter(
      (p) => normalizarCategoriaStatus(p.statusPagamento) === "enviado"
    ).length;
    const totalPagoReais = pedidos
      .filter((p) => ["pago", "enviado"].includes(normalizarCategoriaStatus(p.statusPagamento)))
      .reduce((acc, p) => acc + Number(p.valorTotal || 0), 0);

    container.innerHTML = "";

    const barraResumo = document.createElement("div");
    barraResumo.style.cssText =
      "display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.6rem; padding:0.75rem; border-radius:10px; border:1px solid rgba(255,255,255,0.08); background:#1b202c;";

    barraResumo.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; gap:0.5rem; align-items:center;">
        <button type="button" data-filtro="todos" class="btn-filtro-pedido" style="padding:0.4rem 0.7rem; border-radius:8px; border:1px solid #52525b; background:${filtroStatusAdmin === "todos" ? "#f59e0b" : "#141821"}; color:${filtroStatusAdmin === "todos" ? "#111" : "#fff"}; font-weight:700; cursor:pointer;">
          Todos (${pedidos.length})
        </button>
        <button type="button" data-filtro="aguardando" class="btn-filtro-pedido" style="padding:0.4rem 0.7rem; border-radius:8px; border:1px solid #f59e0b66; background:${filtroStatusAdmin === "aguardando" ? "#f59e0b" : "#141821"}; color:${filtroStatusAdmin === "aguardando" ? "#111" : "#fbbf24"}; font-weight:700; cursor:pointer;">
          ⏳ Aguardando (${qtdAguardando})
        </button>
        <button type="button" data-filtro="pago" class="btn-filtro-pedido" style="padding:0.4rem 0.7rem; border-radius:8px; border:1px solid #10b98166; background:${filtroStatusAdmin === "pago" ? "#10b981" : "#141821"}; color:${filtroStatusAdmin === "pago" ? "#111" : "#10b981"}; font-weight:700; cursor:pointer;">
          ✅ Pagos (${qtdPagos})
        </button>
        <button type="button" data-filtro="enviado" class="btn-filtro-pedido" style="padding:0.4rem 0.7rem; border-radius:8px; border:1px solid #3b82f666; background:${filtroStatusAdmin === "enviado" ? "#3b82f6" : "#141821"}; color:${filtroStatusAdmin === "enviado" ? "#fff" : "#60a5fa"}; font-weight:700; cursor:pointer;">
          📦 Enviados (${qtdEnviados})
        </button>
      </div>
      <div style="color:#34d399; font-weight:700;">
        Recebido confirmado: ${formatarMoeda(totalPagoReais)}
      </div>
    `;

    barraResumo.querySelectorAll(".btn-filtro-pedido").forEach((btn) => {
      btn.onclick = async () => {
        filtroStatusAdmin = btn.getAttribute("data-filtro");
        await carregarListaCompradoresAdmin();
      };
    });

    container.appendChild(barraResumo);

    const pedidosFiltrados = pedidos.filter((p) => {
      if (filtroStatusAdmin === "todos") return true;
      return normalizarCategoriaStatus(p.statusPagamento) === filtroStatusAdmin;
    });

    const tituloPedidos = document.createElement("h4");
    tituloPedidos.style.cssText = "margin: 0.35rem 0 0.1rem; color: #fbbf24;";
    tituloPedidos.innerText = "🧾 Histórico Permanente de Pedidos";
    container.appendChild(tituloPedidos);

    if (pedidosFiltrados.length === 0) {
      container.innerHTML += "<p style='color:#9aa3b2;'>Nenhum pedido encontrado para este filtro.</p>";
    } else {
      pedidosFiltrados.forEach((pedido) => {
        const comprador = usuariosPorUid[pedido.compradorUid];
        const statusAtual = pedido.statusPagamento || "Aguardando pagamento";
        const badge = estiloBadgeStatus(statusAtual);
        const cat = normalizarCategoriaStatus(statusAtual);

        const listaItensTexto =
          Array.isArray(pedido.itens) && pedido.itens.length > 1
            ? `<div style="font-size:0.8rem; color:#d4d4d8; margin:0.2rem 0;">Itens: ${pedido.itens.map((i) => i.titulo).join(" • ")}</div>`
            : "";

        const enderecoTexto =
          pedido.enderecoEntrega ||
          (comprador
            ? `${comprador.logradouro || ""}, ${comprador.numero || ""} ${comprador.complemento ? "- " + comprador.complemento : ""} — ${comprador.bairro || ""}, ${comprador.cidade || ""}/${comprador.uf || ""} (${comprador.cep || "-"})`
            : "");

        const cardPedido = document.createElement("div");
        cardPedido.style.cssText =
          "padding:0.75rem; border-radius:10px; border:1px solid rgba(255,255,255,0.08); background:#1b202c; display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.75rem; align-items:center;";

        cardPedido.innerHTML = `
          <div>
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.45rem; margin-bottom:0.2rem;">
              <strong>${pedido.titulo}</strong>
              <span style="padding:0.15rem 0.5rem; border-radius:999px; font-size:0.75rem; font-weight:700; background:${badge.bg}; color:${badge.color}; border:1px solid ${badge.border};">
                ${statusAtual}
              </span>
              ${pedido.formaPagamento ? `<small style="color:#9aa3b2;">(${pedido.formaPagamento})</small>` : ""}
            </div>
            ${listaItensTexto}
            Valor: <strong>${formatarMoeda(pedido.valorTotal)}</strong> | Comprador: <strong>${comprador ? comprador.nomeCompleto : pedido.compradorNome}</strong><br>
            WhatsApp: <strong>${pedido.compradorWhatsapp || comprador?.whatsapp || "-"}</strong> | CPF: <strong>${pedido.compradorCpf || comprador?.cpf || "-"}</strong><br>
            ${enderecoTexto ? `Entrega: ${enderecoTexto}` : ""}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:0.45rem; align-items:center;">
            ${
              cat === "aguardando"
                ? `<button type="button" class="btn-marcar-pago" style="padding:0.45rem 0.7rem; border-radius:8px; border:none; background:#10b981; color:#09110e; font-weight:800; cursor:pointer;">✓ Marcar Pago</button>`
                : ""
            }
            <select class="select-status-lote" style="padding:0.45rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#141821; color:#fff;">
              <option value="Aguardando pagamento" ${statusAtual === "Aguardando pagamento" ? "selected" : ""}>Aguardando pagamento</option>
              <option value="Aguardando conferência (Pix)" ${statusAtual === "Aguardando conferência (Pix)" ? "selected" : ""}>Aguardando conferência (Pix)</option>
              <option value="Aguardando conferência (Cartão de Crédito)" ${statusAtual === "Aguardando conferência (Cartão de Crédito)" ? "selected" : ""}>Aguardando conferência (Cartão)</option>
              <option value="Pago" ${statusAtual === "Pago" ? "selected" : ""}>Pago</option>
              <option value="Enviado" ${statusAtual === "Enviado" ? "selected" : ""}>Enviado</option>
            </select>
          </div>
        `;

        const atualizarStatusPedido = async (novoStatus) => {
          await updateDoc(doc(db, pedido.origem, pedido.id), { statusPagamento: novoStatus });
          if (Array.isArray(pedido.itens)) {
            for (const item of pedido.itens) {
              try {
                await updateDoc(doc(db, "lotes", item.id), { statusPagamento: novoStatus });
              } catch (_) {}
            }
          }
          await carregarListaCompradoresAdmin();
        };

        const btnPago = cardPedido.querySelector(".btn-marcar-pago");
        if (btnPago) {
          btnPago.onclick = () => atualizarStatusPedido("Pago");
        }

        cardPedido.querySelector(".select-status-lote").onchange = (e) =>
          atualizarStatusPedido(e.target.value);

        container.appendChild(cardPedido);
      });
    }

    const tituloUsers = document.createElement("h4");
    tituloUsers.style.cssText = "margin: 0.75rem 0 0.25rem; color: #fbbf24;";
    tituloUsers.innerText = "👤 Usuários Cadastrados";
    container.appendChild(tituloUsers);

    const listaUsers = Object.values(usuariosPorUid);
    if (listaUsers.length === 0) {
      container.innerHTML += "<p>Nenhum comprador cadastrado ainda.</p>";
      return;
    }

    listaUsers.forEach((u) => {
      const item = document.createElement("div");
      item.style.cssText =
        "padding:0.65rem; border-radius:10px; border:1px solid rgba(255,255,255,0.08); background:#1b202c;";
      item.innerHTML = `
        <strong>${u.nomeCompleto || "Sem nome"}</strong> (${u.email || ""})<br>
        CPF: <strong>${u.cpf || "-"}</strong> | WhatsApp: <strong>${u.whatsapp || "-"}</strong><br>
        Endereço: ${u.logradouro || ""}, ${u.numero || ""} ${u.complemento ? "- " + u.complemento : ""} — ${u.bairro || ""}, ${u.cidade || ""}/${u.uf || ""} (CEP: ${u.cep || "-"})
      `;
      container.appendChild(item);
    });
  } catch (erro) {
    container.innerHTML = `<p style="color:#ef4444;">Erro ao ler cadastros: ${erro.message}</p>`;
  }
}

function atualizarEstadoVisualConta() {
  const statusTexto = document.getElementById("status-conta-texto");
  const statusAlerta = document.getElementById("status-perfil-alerta");
  const btnAuth = document.getElementById("btn-abrir-auth");
  const btnPerfil = document.getElementById("btn-abrir-perfil");
  const btnAdmin = document.getElementById("btn-abrir-admin");
  const btnSair = document.getElementById("btn-sair-conta");
  const boxAuth = document.getElementById("box-auth");
  const formPerfil = document.getElementById("form-perfil-comprador");
  const secaoCadLote = document.getElementById("secao-cadastro-lote");

  if (!usuarioAtual) {
    statusTexto.innerText = "Visitante (não logado)";
    statusAlerta.style.color = "#fbbf24";
    statusAlerta.innerText = "Entre ou crie sua conta com CPF e endereço para dar lances ou comprar.";
    btnAuth.style.display = "inline-block";
    btnPerfil.style.display = "none";
    btnAdmin.style.display = "none";
    btnSair.style.display = "none";
    formPerfil.style.display = "none";
    if (secaoCadLote) secaoCadLote.style.display = "none";
    return;
  }

  boxAuth.style.display = "none";
  btnAuth.style.display = "none";
  btnPerfil.style.display = "inline-block";
  btnSair.style.display = "inline-block";
  btnAdmin.style.display = ehAdminAtual ? "inline-block" : "none";
  if (secaoCadLote) secaoCadLote.style.display = ehAdminAtual ? "block" : "none";

  if (perfilUsuario) {
    document.getElementById("perf-nome").value = perfilUsuario.nomeCompleto || "";
    document.getElementById("perf-cpf").value = perfilUsuario.cpf || "";
    document.getElementById("perf-whatsapp").value = perfilUsuario.whatsapp || "";
    document.getElementById("perf-cep").value = perfilUsuario.cep || "";
    document.getElementById("perf-logradouro").value = perfilUsuario.logradouro || "";
    document.getElementById("perf-numero").value = perfilUsuario.numero || "";
    document.getElementById("perf-complemento").value = perfilUsuario.complemento || "";
    document.getElementById("perf-bairro").value = perfilUsuario.bairro || "";
    document.getElementById("perf-cidade").value = perfilUsuario.cidade || "";
    document.getElementById("perf-uf").value = perfilUsuario.uf || "";
  }

  if (perfilEstaCompleto(perfilUsuario)) {
    statusTexto.innerText = `Conectado: ${perfilUsuario.nomeCompleto}${ehAdminAtual ? " [ADMIN]" : ""}`;
    statusAlerta.style.color = "#34d399";
    statusAlerta.innerText = "Cadastro verificado — liberado para lances e compras!";
    formPerfil.style.display = "none";
  } else {
    statusTexto.innerText = `Conectado: ${usuarioAtual.email}`;
    statusAlerta.style.color = "#fbbf24";
    statusAlerta.innerText = "Complete seu Nome Completo, CPF e Endereço abaixo antes de comprar ou dar lances.";
    formPerfil.style.display = "block";
  }
}

onAuthStateChanged(auth, async (user) => {
  usuarioAtual = user;
  ehAdminAtual = Boolean(user && user.email === ADMIN_EMAIL);
  perfilUsuario = null;

  if (user) {
    try {
      const snap = await getDoc(doc(db, "usuarios", user.uid));
      if (snap.exists()) {
        perfilUsuario = snap.data();
      }
    } catch (e) {
      console.warn("Erro ao carregar perfil:", e);
    }
  }

  atualizarEstadoVisualConta();
  renderizarLotes();
});

// --- Cadastro de Cartas / Lotes ---
const gridLotes = document.getElementById("grid-lotes");
const resultadosApi = document.getElementById("resultados-api");
const inputBusca = document.getElementById("busca-carta");
const btnBuscarApi = document.getElementById("btn-buscar-api");

const modal = document.getElementById("modal-lance");
const fecharModal = document.getElementById("fechar-modal");
const formLance = document.getElementById("form-lance");

function configurarSeletorIdioma() {
  if (!inputBusca || document.getElementById("idioma-busca")) return;

  inputBusca.placeholder = "Ex: Charizard, Pikachu ou 78/110...";

  const select = document.createElement("select");
  select.id = "idioma-busca";
  select.style.cssText =
    "padding: 0.75rem 0.85rem; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1); background: #1b202c; color: #f3f5f8; font-size: 0.92rem;";
  select.innerHTML = `
    <option value="en">Inglês (EN)</option>
    <option value="pt">Português (PT)</option>
    <option value="ja">Japonês (JA)</option>
    <option value="fr">Francês (FR)</option>
    <option value="es">Espanhol (ES)</option>
    <option value="de">Alemão (DE)</option>
    <option value="it">Italiano (IT)</option>
    <option value="ko">Coreano (KO)</option>
    <option value="zh-tw">Chinês Tradicional</option>
    <option value="zh-cn">Chinês Simplificado</option>
  `;

  inputBusca.parentNode.insertBefore(select, btnBuscarApi);
}

function renderizarGaleriaPreviewCadastro() {
  const container = document.getElementById("cad-galeria-preview");
  if (!container) return;

  const urlPrincipal = document.getElementById("cad-imagem")?.value.trim() || "";
  container.innerHTML = "";

  if (urlPrincipal) {
    const itemApi = document.createElement("div");
    itemApi.style.cssText = "position:relative; text-align:center;";
    itemApi.innerHTML = `
      <img src="${urlPrincipal}" alt="Capa" style="width:48px; height:66px; object-fit:contain; border-radius:6px; border:1px solid #10b981; background:#1b202c; display:block;">
      <small style="font-size:0.65rem; color:#10b981;">Capa</small>
    `;
    container.appendChild(itemApi);
  }

  fotosReaisCadastro.forEach((fotoBase64, idx) => {
    const itemReal = document.createElement("div");
    itemReal.style.cssText = "position:relative; text-align:center;";
    itemReal.innerHTML = `
      <img src="${fotoBase64}" alt="Foto Real ${idx + 1}" style="width:48px; height:66px; object-fit:cover; border-radius:6px; border:1px solid #3b82f6; background:#1b202c; display:block;">
      <button type="button" title="Remover foto" style="position:absolute; top:-5px; right:-5px; width:16px; height:16px; border-radius:50%; border:none; background:#ef4444; color:#fff; font-size:0.65rem; line-height:1; cursor:pointer;">✕</button>
      <small style="font-size:0.65rem; color:#60a5fa;">Real ${idx + 1}</small>
    `;
    itemReal.querySelector("button").onclick = () => {
      fotosReaisCadastro.splice(idx, 1);
      renderizarGaleriaPreviewCadastro();
    };
    container.appendChild(itemReal);
  });
}

function comprimirImagemArquivo(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error("Falha ao ler arquivo."));
    leitor.onload = (evento) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Imagem inválida."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxLargura = 480;
        const escala = Math.min(1, maxLargura / img.width);
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.src = evento.target.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}

function criarFormularioCadastro() {
  if (document.getElementById("secao-cadastro-lote") || !gridLotes) return;

  const secao = document.createElement("section");
  secao.id = "secao-cadastro-lote";
  secao.className = "painel-rapido";
  secao.style.display = "none";
  secao.innerHTML = `
    <h2>📦 Novo Anúncio de Carta (Admin)</h2>
    <form id="form-cadastro-lote" novalidate style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.85rem; align-items: end;">
      <div>
        <label for="cad-titulo" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Nome da Carta / Edição *</label>
        <input type="text" id="cad-titulo" placeholder="Ex: Charizard EX (xy2-11)" style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
      </div>
      <div>
        <label for="cad-idioma" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Idioma da Carta *</label>
        <select id="cad-idioma" style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
          <option value="PT">Português (PT)</option>
          <option value="EN">Inglês (EN)</option>
          <option value="JA">Japonês (JA)</option>
          <option value="ES">Espanhol (ES)</option>
          <option value="FR">Francês (FR)</option>
          <option value="DE">Alemão (DE)</option>
          <option value="IT">Italiano (IT)</option>
          <option value="KO">Coreano (KO)</option>
        </select>
      </div>
      <div>
        <label for="cad-modalidade" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Modalidade *</label>
        <select id="cad-modalidade" style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
          <option value="leilao">Só Leilão (24h)</option>
          <option value="avulsa">Venda Avulsa (Preço Fixo)</option>
          <option value="hibrido">Leilão + Compre Já</option>
        </select>
      </div>
      <div>
        <label for="cad-condicao" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Condição *</label>
        <select id="cad-condicao" style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
          <option value="M (Mint)">M (Mint)</option>
          <option value="NM (Near Mint)" selected>NM (Near Mint)</option>
          <option value="SP (Slightly Played)">SP (Slightly Played)</option>
          <option value="MP (Moderately Played)">MP (Moderately Played)</option>
          <option value="HP (Heavily Played)">HP (Heavily Played)</option>
          <option value="D / MD (Damaged)">D / MD (Damaged)</option>
        </select>
      </div>
      <div id="wrap-cad-lance">
        <label for="cad-lance" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Lance Inicial (R$) *</label>
        <input type="number" id="cad-lance" value="30" min="1" step="1" style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
      </div>
      <div id="wrap-cad-compre-ja" style="display:none;">
        <label for="cad-compre-ja" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Preço Avulso / Compre Já (R$) *</label>
        <input type="number" id="cad-compre-ja" placeholder="Ex: 80" min="1" step="1" style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
      </div>
      <div>
        <label for="cad-imagem" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Foto Principal (Catálogo ou Link)</label>
        <input type="text" id="cad-imagem" placeholder="Clique na carta acima ou cole link" style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#fff;">
      </div>
      <div>
        <label for="cad-arquivo" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">+ Fotos Reais (até 3)</label>
        <input type="file" id="cad-arquivo" accept="image/*" multiple style="width:100%; padding:0.5rem; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#1b202c; color:#9aa3b2; font-size:0.8rem;">
      </div>
      <div style="display:flex; gap:0.6rem; align-items:center; flex-wrap:wrap;">
        <div id="cad-galeria-preview" style="display:flex; gap:0.45rem; align-items:center;"></div>
        <button type="submit" id="btn-publicar-lote" class="btn-confirmar" style="height:44px; flex:1; min-width:120px;">+ Publicar</button>
      </div>
    </form>
    <p id="cad-feedback" style="margin-top:0.65rem; font-size:0.85rem; color:#10b981;"></p>
  `;

  gridLotes.parentNode.insertBefore(secao, gridLotes);

  const selectModalidade = document.getElementById("cad-modalidade");
  const wrapLance = document.getElementById("wrap-cad-lance");
  const wrapCompreJa = document.getElementById("wrap-cad-compre-ja");

  selectModalidade.addEventListener("change", () => {
    const modo = selectModalidade.value;
    wrapLance.style.display = modo === "avulsa" ? "none" : "block";
    wrapCompreJa.style.display = modo === "leilao" ? "none" : "block";
  });

  const inputImg = document.getElementById("cad-imagem");
  const inputArquivo = document.getElementById("cad-arquivo");
  const feedback = document.getElementById("cad-feedback");

  inputImg.addEventListener("input", () => {
    renderizarGaleriaPreviewCadastro();
  });

  inputArquivo.addEventListener("change", async (e) => {
    const arquivos = Array.from(e.target.files || []);
    if (arquivos.length === 0) return;

    const espacoRestante = Math.max(0, 3 - fotosReaisCadastro.length);
    if (espacoRestante === 0) {
      feedback.style.color = "#fbbf24";
      feedback.innerText = "Limite de 3 fotos reais por anúncio atingido. Remova uma para trocar.";
      inputArquivo.value = "";
      return;
    }

    try {
      const selecionados = arquivos.slice(0, espacoRestante);
      for (const arq of selecionados) {
        const comprimida = await comprimirImagemArquivo(arq);
        fotosReaisCadastro.push(comprimida);
      }
      inputArquivo.value = "";
      renderizarGaleriaPreviewCadastro();
      feedback.style.color = "#10b981";
      feedback.innerText = `${fotosReaisCadastro.length} foto(s) real(is) anexada(s) ao anúncio!`;
    } catch (erro) {
      feedback.style.color = "#ef4444";
      feedback.innerText = "Erro ao carregar foto: " + erro.message;
    }
  });

  document.getElementById("form-cadastro-lote").addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!ehAdminAtual) {
      feedback.style.color = "#ef4444";
      feedback.innerText = "Apenas o administrador pode publicar anúncios.";
      return;
    }

    const titulo = document.getElementById("cad-titulo").value.trim();
    const idioma = document.getElementById("cad-idioma").value;
    const modalidade = selectModalidade.value;
    const condicao = document.getElementById("cad-condicao").value || "NM (Near Mint)";
    const lanceInicial = Number(document.getElementById("cad-lance").value);
    const precoCompreJa = Number(document.getElementById("cad-compre-ja").value);
    const imagemLink = document.getElementById("cad-imagem").value.trim();

    const galeriaFotos = [];
    if (imagemLink) galeriaFotos.push(imagemLink);
    fotosReaisCadastro.forEach((f) => {
      if (!galeriaFotos.includes(f)) galeriaFotos.push(f);
    });

    if (!titulo || galeriaFotos.length === 0) {
      feedback.style.color = "#ef4444";
      feedback.innerText = "Preencha o nome da carta e adicione pelo menos uma foto.";
      return;
    }

    if (modalidade !== "avulsa" && (!Number.isFinite(lanceInicial) || lanceInicial <= 0)) {
      feedback.style.color = "#ef4444";
      feedback.innerText = "Informe um lance inicial válido.";
      return;
    }

    if (modalidade !== "leilao" && (!Number.isFinite(precoCompreJa) || precoCompreJa <= 0)) {
      feedback.style.color = "#ef4444";
      feedback.innerText = "Informe um preço de Venda Avulsa / Compre Já válido.";
      return;
    }

    const valorBase = modalidade === "avulsa" ? precoCompreJa : lanceInicial;

    try {
      await addDoc(collection(db, "lotes"), {
        titulo,
        idioma,
        modalidade,
        condicao,
        imagem: galeriaFotos[0],
        fotos: galeriaFotos,
        lanceAtual: valorBase,
        precoCompreJa: modalidade === "leilao" ? 0 : precoCompreJa,
        incrementoMinimo: valorBase >= 100 ? 10 : 5,
        ultimoLicitante: modalidade === "avulsa" ? "Disponível" : "Nenhum lance ainda",
        ultimoLicitanteUid: "",
        statusPagamento: "Aguardando pagamento",
        criadoEm: Date.now(),
        fimEm: modalidade === "avulsa" ? Date.now() + 30 * DURACAO_24H : Date.now() + DURACAO_24H
      });

      document.getElementById("cad-titulo").value = "";
      document.getElementById("cad-condicao").value = "NM (Near Mint)";
      document.getElementById("cad-lance").value = "30";
      document.getElementById("cad-compre-ja").value = "";
      inputImg.value = "";
      inputArquivo.value = "";
      fotosReaisCadastro = [];
      renderizarGaleriaPreviewCadastro();

      feedback.style.color = "#10b981";
      feedback.innerText = `"${titulo}" [${idioma}] (${condicao}) publicado com ${galeriaFotos.length} foto(s)!`;
    } catch (erro) {
      feedback.style.color = "#ef4444";
      feedback.innerText = "Erro ao salvar: " + erro.message;
    }
  });
}

// --- Busca de Cartas no Catálogo ---
function normalizarTermoBusca(termoBruto) {
  return termoBruto.replace(/([a-zA-Z]{3,})-(ex|gx|v|vmax|vstar)\b/gi, "$1 $2").trim();
}

function interpretarBusca(termoBruto) {
  const limpo = normalizarTermoBusca(termoBruto);
  const tokens = limpo.split(/\s+/).filter(Boolean);

  let numeroCarta = "";
  let totalSet = "";
  let idExato = "";
  const palavrasNome = [];

  tokens.forEach((token) => {
    const semHash = token.replace(/^#/, "");
    if (/^[a-z0-9]+-[a-z0-9]+$/i.test(semHash) && !/-(ex|gx|v|vmax|vstar)$/i.test(semHash)) {
      idExato = semHash.toLowerCase();
      return;
    }
    if (/^([a-z]{0,3}\d+[a-z]?)(\/([a-z]{0,3}\d+))?$/i.test(semHash)) {
      const partes = semHash.split("/");
      numeroCarta = partes[0];
      if (partes[1]) totalSet = partes[1];
      return;
    }
    palavrasNome.push(token);
  });

  return { idExato, numeroCarta, totalSet, nomeBuscado: palavrasNome.join(" ") };
}

function gerarVariacoesNumero(numero) {
  if (!numero) return [""];
  const semZeros = numero.replace(/^0+/, "") || "0";
  const comTresDigitos = /^\d+$/.test(semZeros) ? semZeros.padStart(3, "0") : numero;
  const comDoisDigitos = /^\d+$/.test(semZeros) ? semZeros.padStart(2, "0") : numero;
  return [...new Set([numero, semZeros, comTresDigitos, comDoisDigitos])];
}

async function consultarEndpointCards(idioma, paramsObj) {
  const params = new URLSearchParams(paramsObj);
  const resp = await fetch(`https://api.tcgdex.net/v2/${idioma}/cards?${params.toString()}`);
  if (!resp.ok) return [];
  const data = await resp.json();
  return Array.isArray(data) ? data : [];
}

async function buscarPorIdioma(idioma, { idExato, numeroCarta, totalSet, nomeBuscado }) {
  if (idExato) {
    const resp = await fetch(`https://api.tcgdex.net/v2/${idioma}/cards/${encodeURIComponent(idExato)}`);
    if (resp.ok) {
      const cartaUnica = await resp.json();
      if (cartaUnica && cartaUnica.id) return [cartaUnica];
    }
  }

  const variacoesNum = gerarVariacoesNumero(numeroCarta);
  const mapaResultados = new Map();

  for (const num of variacoesNum) {
    const params = {};
    if (nomeBuscado) params.name = nomeBuscado;
    if (num) params.localId = num;

    const encontrados = await consultarEndpointCards(idioma, params);
    encontrados.forEach((c) => {
      if (c && c.id && c.image) mapaResultados.set(c.id, c);
    });

    if (mapaResultados.size > 0 && num === numeroCarta) break;
  }

  let lista = Array.from(mapaResultados.values());

  if (totalSet && lista.length > 1) {
    const totalLimpo = totalSet.replace(/^0+/, "");
    const filtradas = lista.filter((c) => String(c.id || "").includes(totalLimpo));
    if (filtradas.length > 0) lista = filtradas;
  }

  return lista;
}

async function buscarCartasNaApi() {
  if (!inputBusca || !resultadosApi) return;

  const termoOriginal = inputBusca.value.trim();
  const idiomaEscolhido = document.getElementById("idioma-busca")?.value || "en";

  if (!termoOriginal) {
    resultadosApi.innerHTML = `<p style="color:#fbbf24;">Digite nome, número (ex: 78/110) ou ID da carta.</p>`;
    return;
  }

  resultadosApi.innerHTML = `<p style="color:#9aa3b2;">Buscando "${termoOriginal}" (${idiomaEscolhido.toUpperCase()})...</p>`;

  try {
    const parsed = interpretarBusca(termoOriginal);
    let idiomaUsado = idiomaEscolhido;
    let lista = await buscarPorIdioma(idiomaEscolhido, parsed);

    if (lista.length === 0 && idiomaEscolhido !== "en") {
      lista = await buscarPorIdioma("en", parsed);
      if (lista.length > 0) idiomaUsado = "en";
    }

    const cartas = lista.slice(0, 36);

    if (cartas.length === 0) {
      resultadosApi.innerHTML = `<p style="color:#fbbf24;">Nenhuma carta encontrada para "${termoOriginal}".</p>`;
      return;
    }

    resultadosApi.innerHTML = "";
    cartas.forEach((carta) => {
      const imgUrl = `${carta.image}/high.webp`;
      const div = document.createElement("div");
      div.className = "card-api";
      div.innerHTML = `
        <img src="${imgUrl}" alt="${carta.name}" loading="lazy">
        <div>
          <p>${carta.name}</p>
          <small>${carta.id || ""} • #${carta.localId || "?"} [${idiomaUsado.toUpperCase()}]</small>
        </div>
        <button type="button" class="btn-usar-carta">Usar no Anúncio</button>
      `;

      div.querySelector(".btn-usar-carta").onclick = () => {
        const inputTitulo = document.getElementById("cad-titulo");
        const inputImg = document.getElementById("cad-imagem");
        const selectIdiomaCad = document.getElementById("cad-idioma");
        const feedback = document.getElementById("cad-feedback");

        if (inputTitulo) inputTitulo.value = `${carta.name} (${carta.id})`;
        if (inputImg) inputImg.value = imgUrl;
        if (selectIdiomaCad) {
          const sigla = idiomaUsado.toUpperCase().slice(0, 2);
          if ([...selectIdiomaCad.options].some((o) => o.value === sigla)) {
            selectIdiomaCad.value = sigla;
          }
        }
        renderizarGaleriaPreviewCadastro();

        if (feedback) {
          feedback.style.color = "#fbbf24";
          feedback.innerText = `Carta "${carta.name}" selecionada! Anexe fotos reais abaixo se desejar.`;
        }
        document.getElementById("secao-cadastro-lote")?.scrollIntoView({ behavior: "smooth" });
      };

      resultadosApi.appendChild(div);
    });
  } catch (erro) {
    resultadosApi.innerHTML = `<p style="color:#ef4444;">Erro na busca: ${erro.message}</p>`;
  }
}

// --- Lotes e Vendas em Tempo Real ---
function formatarTempo(ms) {
  if (ms <= 0) return "ENCERRADO";
  const totalSegundos = Math.floor(ms / 1000);
  const horas = Math.floor(totalSegundos / 3600);
  const minutos = Math.floor((totalSegundos % 3600) / 60);
  const segundos = totalSegundos % 60;
  return `${String(horas).padStart(2, "0")}h ${String(minutos).padStart(2, "0")}m ${String(segundos).padStart(2, "0")}s`;
}

function escutarLotesTempoReal() {
  const q = query(collection(db, "lotes"), orderBy("criadoEm", "desc"));
  onSnapshot(
    q,
    async (snapshot) => {
      lotes = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderizarLotes();
      const boxAdmin = document.getElementById("box-admin-compradores");
      if (ehAdminAtual && boxAdmin && boxAdmin.style.display !== "none") {
        await carregarListaCompradoresAdmin();
      }
    },
    (erro) => {
      console.error("Erro ao escutar lotes:", erro);
    }
  );
}

function renderizarLotes() {
  if (!gridLotes) return;
  gridLotes.innerHTML = "";
  const agora = Date.now();

  if (lotes.length === 0) {
    gridLotes.innerHTML = `<p style="color:#9aa3b2;">Nenhuma carta ativa no momento.</p>`;
    return;
  }

  lotes.forEach((lote) => {
    const modalidade = lote.modalidade || "leilao";
    const vendidoDireto = Boolean(lote.vendidoPorCompraDireta);
    const tempoRestante = lote.fimEm - agora;
    const encerrado = vendidoDireto || tempoRestante <= 0;
    const temComprador = Boolean(lote.ultimoLicitanteUid);
    const ehVencedorAtual = usuarioAtual && lote.ultimoLicitanteUid === usuarioAtual.uid;
    const statusAtual = lote.statusPagamento || "Aguardando pagamento";
    const catStatus = normalizarCategoriaStatus(statusAtual);
    const badgeStatus = estiloBadgeStatus(statusAtual);

    const listaFotos =
      Array.isArray(lote.fotos) && lote.fotos.length > 0 ? lote.fotos : [lote.imagem];

    const card = document.createElement("div");
    card.className = "card-lote";

    let blocoAcoes = "";

    if (vendidoDireto) {
      blocoAcoes =
        ehVencedorAtual && catStatus === "aguardando"
          ? `<button type="button" class="btn-pagar-vencedor" style="width:100%; padding:0.75rem; border-radius:10px; border:none; background:#f59e0b; color:#111; font-weight:800; cursor:pointer;">💳 Concluir Pagamento (${formatarMoeda(lote.lanceAtual)})</button>`
          : `<button type="button" class="btn-lance" disabled style="background:#3f3f46; color:#d4d4d8;">
               ${catStatus === "aguardando" ? "Reservado — Aguardando Pagamento" : `Vendido (${statusAtual})`}
             </button>`;
    } else if (encerrado) {
      blocoAcoes =
        ehVencedorAtual && catStatus === "aguardando"
          ? `<button type="button" class="btn-pagar-vencedor" style="width:100%; padding:0.75rem; border-radius:10px; border:none; background:#10b981; color:#09110e; font-weight:800; cursor:pointer;">💳 Pagar Arremate (${formatarMoeda(lote.lanceAtual)})</button>`
          : `<button type="button" class="btn-lance" disabled>${temComprador ? `Encerrado (${statusAtual})` : "Leilão Encerrado"}</button>`;
    } else if (modalidade === "avulsa") {
      blocoAcoes = `
        <button type="button" class="btn-add-carrinho" style="width:100%; padding:0.72rem; border-radius:10px; border:none; background:#10b981; color:#09110e; font-weight:800; cursor:pointer;">
          🛒 Adicionar (${formatarMoeda(lote.precoCompreJa || lote.lanceAtual)})
        </button>
      `;
    } else if (modalidade === "hibrido") {
      blocoAcoes = `
        <div style="display:grid; gap:0.45rem;">
          <button type="button" class="btn-lance">Dar Lance (+R$ ${lote.incrementoMinimo})</button>
          <button type="button" class="btn-add-carrinho" style="width:100%; padding:0.65rem; border-radius:10px; border:1px solid #10b981; background:#10b98122; color:#34d399; font-weight:700; cursor:pointer;">
            🛒 Carrinho (${formatarMoeda(lote.precoCompreJa)})
          </button>
        </div>
      `;
    } else {
      blocoAcoes = `
        <button type="button" class="btn-lance">Dar Lance (+R$ ${lote.incrementoMinimo})</button>
      `;
    }

    const seloPedidoHtml =
      vendidoDireto || (encerrado && temComprador)
        ? `<div style="margin:0.2rem 0; padding:0.25rem 0.5rem; border-radius:6px; font-size:0.75rem; font-weight:700; background:${badgeStatus.bg}; color:${badgeStatus.color}; border:1px solid ${badgeStatus.border};">
             Status: ${statusAtual}
           </div>`
        : "";

    const miniaturasHtml =
      listaFotos.length > 1
        ? `<div style="display:flex; justify-content:center; gap:0.4rem; padding:0.45rem 0.5rem 0; background:#0d1017;">
             ${listaFotos
               .map(
                 (fotoUrl, idx) => `
                   <img
                     src="${fotoUrl}"
                     data-idx="${idx}"
                     class="thumb-lote"
                     title="${idx === 0 ? "Foto 1" : `Foto Real ${idx}`}"
                     style="width:36px; height:48px; object-fit:cover; border-radius:5px; border:${idx === 0 ? "2px solid #10b981" : "1px solid #3f3f46"}; cursor:pointer; background:#141821;"
                   >
                 `
               )
               .join("")}
           </div>`
        : "";

    card.innerHTML = `
      <div style="position:relative;">
        <img src="${listaFotos[0]}" alt="${lote.titulo}" class="img-principal-lote" title="Clique para ampliar" style="cursor:zoom-in;">
        ${
          listaFotos.length > 1
            ? `<span style="position:absolute; bottom:8px; right:8px; background:rgba(0,0,0,0.78); color:#fff; font-size:0.7rem; padding:0.15rem 0.45rem; border-radius:6px; border:1px solid #3f3f46;">📷 ${listaFotos.length} fotos</span>`
            : ""
        }
      </div>
      ${miniaturasHtml}
      <div class="card-corpo">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.35rem;">
          <div style="display:flex; gap:0.35rem; align-items:center; flex-wrap:wrap;">
            <span class="badge-condicao">${lote.condicao}</span>
            ${
              lote.idioma
                ? `<span style="font-size:0.72rem; font-weight:700; padding:0.15rem 0.45rem; border-radius:6px; background:#3b82f622; color:#60a5fa; border:1px solid #3b82f644;">🌐 ${lote.idioma}</span>`
                : ""
            }
          </div>
          <div style="display:flex; gap:0.35rem; align-items:center;">
            <span style="font-size:0.72rem; padding:0.15rem 0.45rem; border-radius:6px; background:#1b202c; color:#d4d4d8;">
              ${modalidade === "avulsa" ? "Avulsa" : modalidade === "hibrido" ? "Híbrido" : "Leilão"}
            </span>
            ${
              ehAdminAtual
                ? `<button type="button" class="btn-excluir-lote" title="Remover" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:0.95rem;">✕</button>`
                : ""
            }
          </div>
        </div>
        <h3>${lote.titulo}</h3>
        <div class="info-preco">
          <div class="lance-atual">${formatarMoeda(modalidade === "avulsa" ? lote.precoCompreJa || lote.lanceAtual : lote.lanceAtual)}</div>
          <div class="ultimo-licitante">
            ${modalidade === "avulsa" ? (vendidoDireto ? `Comprador: <strong>${lote.ultimoLicitante}</strong>` : "Pix ou Cartão") : `Líder: <strong>${lote.ultimoLicitante}</strong>`}
          </div>
        </div>
        ${seloPedidoHtml}
        ${
          modalidade !== "avulsa" && !vendidoDireto
            ? `<div class="cronometro ${encerrado ? "encerrado" : ""}" id="timer-${lote.id}">⏱️ ${formatarTempo(tempoRestante)}</div>`
            : !vendidoDireto
            ? `<div style="font-size:0.78rem; color:#34d399;">⚡ Envio imediato após pagamento</div>`
            : ""
        }
        ${blocoAcoes}
      </div>
    `;

    const imgPrincipal = card.querySelector(".img-principal-lote");
    if (imgPrincipal) {
      imgPrincipal.onclick = () => {
        abrirZoomFoto(imgPrincipal.src, `${lote.titulo}${lote.idioma ? ` [${lote.idioma}]` : ""} — ${lote.condicao}`);
      };
    }

    const thumbs = card.querySelectorAll(".thumb-lote");
    thumbs.forEach((thumb) => {
      thumb.onclick = () => {
        const idx = Number(thumb.getAttribute("data-idx"));
        if (imgPrincipal && listaFotos[idx]) {
          imgPrincipal.src = listaFotos[idx];
        }
        thumbs.forEach((t) => (t.style.border = "1px solid #3f3f46"));
        thumb.style.border = "2px solid #10b981";
      };
    });

    const btnExcluir = card.querySelector(".btn-excluir-lote");
    if (btnExcluir) {
      btnExcluir.onclick = async () => {
        if (confirm(`Remover "${lote.titulo}" da vitrine? (O histórico de vendas já concluídas permanece salvo no Painel Admin.)`)) {
          await deleteDoc(doc(db, "lotes", lote.id));
        }
      };
    }

    const btnLance = card.querySelector(".btn-lance");
    if (btnLance && !encerrado) {
      btnLance.onclick = () => abrirModalLance(lote.id);
    }

    const btnAddCarrinho = card.querySelector(".btn-add-carrinho");
    if (btnAddCarrinho && !encerrado) {
      btnAddCarrinho.onclick = () =>
        adicionarCarrinho(lote, lote.precoCompreJa || lote.lanceAtual);
    }

    const btnPagarVencedor = card.querySelector(".btn-pagar-vencedor");
    if (btnPagarVencedor) {
      btnPagarVencedor.onclick = () => abrirCheckout(lote, lote.lanceAtual);
    }

    gridLotes.appendChild(card);
  });
}

function abrirModalLance(id) {
  if (!exigirCompradorVerificado()) return;

  const lote = lotes.find((item) => item.id === id);
  if (!lote) return;

  loteSelecionadoId = id;
  const lanceMinimo = Number(lote.lanceAtual) + Number(lote.incrementoMinimo);

  document.getElementById("modal-titulo").innerText = lote.titulo;
  document.getElementById("modal-info-atual").innerText =
    `Lance atual: R$ ${lote.lanceAtual} | Mínimo agora: R$ ${lanceMinimo} | Licitante: ${perfilUsuario.nomeCompleto}`;

  const inputNome = document.getElementById("nome-comprador");
  const inputWhats = document.getElementById("whatsapp-comprador");
  if (inputNome) inputNome.value = perfilUsuario.nomeCompleto;
  if (inputWhats) inputWhats.value = perfilUsuario.whatsapp;

  const inputValor = document.getElementById("valor-lance");
  inputValor.min = lanceMinimo;
  inputValor.value = lanceMinimo;

  modal.classList.remove("escondido");
}

if (fecharModal) {
  fecharModal.onclick = () => modal.classList.add("escondido");
}

if (formLance) {
  formLance.onsubmit = async (e) => {
    e.preventDefault();
    if (!exigirCompradorVerificado() || !loteSelecionadoId) return;

    const lote = lotes.find((item) => item.id === loteSelecionadoId);
    if (!lote) return;

    const valor = Number(document.getElementById("valor-lance").value);
    const lanceMinimo = Number(lote.lanceAtual) + Number(lote.incrementoMinimo);

    if (Date.now() >= lote.fimEm || lote.vendidoPorCompraDireta) {
      alert("Este lote já foi encerrado!");
      modal.classList.add("escondido");
      return;
    }

    if (valor < lanceMinimo) {
      alert(`O lance mínimo permitido agora é R$ ${lanceMinimo},00.`);
      return;
    }

    const doisMinutos = 2 * 60 * 1000;
    const novoFim = lote.fimEm - Date.now() < doisMinutos ? Date.now() + doisMinutos : lote.fimEm;

    try {
      await updateDoc(doc(db, "lotes", lote.id), {
        lanceAtual: valor,
        ultimoLicitante: primeiroNome(perfilUsuario.nomeCompleto),
        ultimoLicitanteUid: usuarioAtual.uid,
        fimEm: novoFim
      });
      modal.classList.add("escondido");
    } catch (erro) {
      alert("Não foi possível registrar o lance: " + erro.message);
    }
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

function criarRodape() {
  if (document.getElementById("rodape-leilao")) return;
  const footer = document.createElement("footer");
  footer.id = "rodape-leilao";
  footer.innerHTML = `
    <div>
      <strong style="color:#f3f5f8;">Leilão & Vitrine Pokémon TCG</strong> — Pagamentos via Pix e Cartão • Envio seguro com cadastro verificado
    </div>
    <div>
      Desenvolvido por <strong>Leonardo Gomes</strong>
    </div>
  `;
  document.body.appendChild(footer);
}

setInterval(() => {
  const agora = Date.now();
  lotes.forEach((lote) => {
    if (lote.modalidade === "avulsa" || lote.vendidoPorCompraDireta) return;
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

criarPainelConta();
configurarSeletorIdioma();
criarFormularioCadastro();
atualizarBadgeCarrinho();
criarRodape();
escutarLotesTempoReal();