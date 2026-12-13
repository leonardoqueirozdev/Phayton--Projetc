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

// --- Painel de Conta, Cadastro Completo e ViaCEP ---
function criarPainelConta() {
  if (document.getElementById("painel-conta-leilao")) return;

  const alvo = document.querySelector("header") || document.body.firstElementChild;
  const painel = document.createElement("section");
  painel.id = "painel-conta-leilao";
  painel.style.cssText =
    "margin: 1rem auto; max-width: 1100px; padding: 1rem; border-radius: 10px; border: 1px solid #323238; background: #18181b; color: #fff;";

  painel.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.75rem;">
      <div>
        <strong id="status-conta-texto">Carregando sessão...</strong>
        <div id="status-perfil-alerta" style="font-size:0.85rem; color:#fbbf24; margin-top:0.2rem;"></div>
      </div>
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
        <button type="button" id="btn-abrir-auth" style="padding:0.55rem 0.9rem; border-radius:8px; border:1px solid #52525b; background:#27272a; color:#fff; cursor:pointer;">Entrar / Criar Conta</button>
        <button type="button" id="btn-abrir-perfil" style="display:none; padding:0.55rem 0.9rem; border-radius:8px; border:1px solid #52525b; background:#27272a; color:#fff; cursor:pointer;">Meus Dados (CPF / Endereço)</button>
        <button type="button" id="btn-abrir-admin" style="display:none; padding:0.55rem 0.9rem; border-radius:8px; border:none; background:#f59e0b; color:#111; font-weight:700; cursor:pointer;">Painel Admin (Compradores)</button>
        <button type="button" id="btn-sair-conta" style="display:none; padding:0.55rem 0.9rem; border-radius:8px; border:1px solid #ef4444; background:transparent; color:#ef4444; cursor:pointer;">Sair</button>
      </div>
    </div>

    <!-- Área Login / Criar Conta -->
    <div id="box-auth" style="display:none; margin-top:1rem; padding-top:1rem; border-top:1px solid #27272a;">
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:0.75rem; align-items:end;">
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">E-mail *</label>
          <input type="email" id="auth-email" placeholder="seuemail@exemplo.com" style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Senha (mín. 6 caracteres) *</label>
          <input type="password" id="auth-senha" placeholder="******" style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
        </div>
        <div style="display:flex; gap:0.5rem;">
          <button type="button" id="btn-fazer-login" style="flex:1; padding:0.65rem; border-radius:8px; border:none; background:#10b981; color:#111; font-weight:700; cursor:pointer;">Entrar</button>
          <button type="button" id="btn-criar-conta" style="flex:1; padding:0.65rem; border-radius:8px; border:1px solid #10b981; background:transparent; color:#10b981; font-weight:700; cursor:pointer;">Cadastrar Conta</button>
        </div>
      </div>
      <p id="auth-feedback" style="margin-top:0.5rem; font-size:0.85rem;"></p>
    </div>

    <!-- Formulário de Dados Obrigatórios do Comprador -->
    <form id="form-perfil-comprador" style="display:none; margin-top:1rem; padding-top:1rem; border-top:1px solid #27272a;">
      <h3 style="margin-bottom:0.6rem; font-size:1rem;">Dados Obrigatórios para Participar do Leilão</h3>
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap:0.75rem;">
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Nome Completo *</label>
          <input type="text" id="perf-nome" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">CPF *</label>
          <input type="text" id="perf-cpf" maxlength="14" placeholder="000.000.000-00" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">WhatsApp (com DDD) *</label>
          <input type="text" id="perf-whatsapp" placeholder="(71) 99999-9999" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">CEP *</label>
          <input type="text" id="perf-cep" maxlength="9" placeholder="00000-000" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Rua / Logradouro *</label>
          <input type="text" id="perf-logradouro" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Número *</label>
          <input type="text" id="perf-numero" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Complemento</label>
          <input type="text" id="perf-complemento" placeholder="Apto, Bloco..." style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Bairro *</label>
          <input type="text" id="perf-bairro" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">Cidade *</label>
          <input type="text" id="perf-cidade" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
        </div>
        <div>
          <label style="display:block; font-size:0.8rem; margin-bottom:0.2rem;">UF *</label>
          <input type="text" id="perf-uf" maxlength="2" placeholder="BA" required style="width:100%; padding:0.6rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff; text-transform:uppercase;">
        </div>
      </div>
      <div style="margin-top:0.85rem; display:flex; align-items:center; gap:0.75rem; flex-wrap:wrap;">
        <button type="submit" style="padding:0.65rem 1.2rem; border-radius:8px; border:none; background:#10b981; color:#111; font-weight:700; cursor:pointer;">Salvar Cadastro Completo</button>
        <span id="perfil-feedback" style="font-size:0.85rem;"></span>
      </div>
    </form>

    <!-- Painel Exclusivo do Admin -->
    <div id="box-admin-compradores" style="display:none; margin-top:1rem; padding-top:1rem; border-top:1px solid #27272a;">
      <h3 style="margin-bottom:0.5rem; font-size:1rem; color:#f59e0b;">Controle Admin — Vencedores, Lotes e Cadastros</h3>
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

  // Máscaras e ViaCEP automático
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
      fb.innerText = "Cadastro salvo com segurança! Você já está liberado para dar lances.";
      atualizarEstadoVisualConta();
    } catch (erro) {
      fb.style.color = "#ef4444";
      fb.innerText = "Erro ao salvar no Firestore: " + erro.message;
    }
  };
}

async function carregarListaCompradoresAdmin() {
  const container = document.getElementById("lista-admin-compradores");
  if (!container || !ehAdminAtual) return;
  container.innerHTML = "Carregando dados administrativos...";

  try {
    const [snapUsuarios, snapLotes] = await Promise.all([
      getDocs(collection(db, "usuarios")),
      getDocs(collection(db, "lotes"))
    ]);

    const usuariosPorUid = {};
    snapUsuarios.forEach((docSnap) => {
      usuariosPorUid[docSnap.id] = docSnap.data();
    });

    container.innerHTML = "";

    // Seção 1: Controle de Lotes, Vencedores e Status Pós-Leilão
    const tituloLotes = document.createElement("h4");
    tituloLotes.style.cssText = "margin: 0.25rem 0; color: #fbbf24;";
    tituloLotes.innerText = "📦 Lotes, Vencedores e Status Pós-Leilão";
    container.appendChild(tituloLotes);

    if (snapLotes.empty) {
      container.innerHTML += "<p>Nenhum lote cadastrado.</p>";
    } else {
      snapLotes.forEach((docSnap) => {
        const lote = { id: docSnap.id, ...docSnap.data() };
        const vencedor = lote.ultimoLicitanteUid ? usuariosPorUid[lote.ultimoLicitanteUid] : null;
        const statusAtual = lote.statusPagamento || "Aguardando pagamento";

        const cardLote = document.createElement("div");
        cardLote.style.cssText =
          "padding:0.7rem; border-radius:8px; border:1px solid #323238; background:#121214; display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.75rem; align-items:center;";

        cardLote.innerHTML = `
          <div>
            <strong>${lote.titulo}</strong> — Lance: <strong>R$ ${Number(lote.lanceAtual || 0).toFixed(2).replace(".", ",")}</strong><br>
            Líder/Vencedor: <strong>${vencedor ? vencedor.nomeCompleto : lote.ultimoLicitante || "Nenhum"}</strong>
            ${
              vencedor
                ? `<br>WhatsApp: <strong>${vencedor.whatsapp || "-"}</strong> | CPF: <strong>${vencedor.cpf || "-"}</strong><br>
                   Entrega: ${vencedor.logradouro || ""}, ${vencedor.numero || ""} ${vencedor.complemento ? "- " + vencedor.complemento : ""} — ${vencedor.bairro || ""}, ${vencedor.cidade || ""}/${vencedor.uf || ""} (${vencedor.cep || "-"})`
                : ""
            }
          </div>
          <div>
            <label style="display:block; font-size:0.75rem; color:#a8a8b3; margin-bottom:0.2rem;">Status do Acerto</label>
            <select class="select-status-lote" style="padding:0.45rem; border-radius:6px; border:1px solid #323238; background:#18181b; color:#fff;">
              <option value="Aguardando pagamento" ${statusAtual === "Aguardando pagamento" ? "selected" : ""}>Aguardando pagamento</option>
              <option value="Pago" ${statusAtual === "Pago" ? "selected" : ""}>Pago</option>
              <option value="Enviado" ${statusAtual === "Enviado" ? "selected" : ""}>Enviado</option>
            </select>
          </div>
        `;

        cardLote.querySelector(".select-status-lote").onchange = async (e) => {
          const novoStatus = e.target.value;
          await updateDoc(doc(db, "lotes", lote.id), { statusPagamento: novoStatus });
        };

        container.appendChild(cardLote);
      });
    }

    // Seção 2: Todos os Usuários Cadastrados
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
        "padding:0.65rem; border-radius:8px; border:1px solid #323238; background:#121214;";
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
    statusAlerta.innerText = "Entre ou crie sua conta com CPF e endereço para poder dar lances.";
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
    statusTexto.innerText = `Conectado: ${perfilUsuario.nomeCompleto} (${usuarioAtual.email})${ehAdminAtual ? " [ADMIN]" : ""}`;
    statusAlerta.style.color = "#10b981";
    statusAlerta.innerText = "Cadastro verificado — pronto para dar lances!";
    formPerfil.style.display = "none";
  } else {
    statusTexto.innerText = `Conectado: ${usuarioAtual.email}`;
    statusAlerta.style.color = "#fbbf24";
    statusAlerta.innerText = "Complete seu Nome Completo, CPF e Endereço abaixo antes de dar o primeiro lance.";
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

// --- Cadastro de Cartas / Lotes (Admin) + Fotos ---
const gridLotes = document.getElementById("grid-lotes");
const resultadosApi = document.getElementById("resultados-api");
const inputBusca = document.getElementById("busca-carta");
const btnBuscarApi = document.getElementById("btn-buscar-api");

const modal = document.getElementById("modal-lance");
const fecharModal = document.getElementById("fechar-modal");
const formLance = document.getElementById("form-lance");

function configurarSeletorIdioma() {
  if (!inputBusca || document.getElementById("idioma-busca")) return;

  inputBusca.placeholder = "Nome, número (ex: 02/102) ou charizard ex...";

  const select = document.createElement("select");
  select.id = "idioma-busca";
  select.style.cssText =
    "padding: 0.75rem; border-radius: 8px; border: 1px solid #323238; background: #121214; color: #fff; font-size: 0.95rem;";
  select.innerHTML = `
    <option value="en">Inglês (EN)</option>
    <option value="pt">Português (PT)</option>
    <option value="ja">Japonês (JA)</option>
    <option value="fr">Francês (FR)</option>
    <option value="es">Espanhol (ES)</option>
    <option value="de">Alemão (DE)</option>
    <option value="it">Italiano (IT)</option>
    <option value="ko">Coreano (KO)</option>
    <option value="zh-tw">Chinês Tradicional (ZH-TW)</option>
    <option value="zh-cn">Chinês Simplificado (ZH-CN)</option>
  `;

  inputBusca.parentNode.insertBefore(select, btnBuscarApi);
}

function atualizarPreviewCadastro(src) {
  const preview = document.getElementById("cad-preview");
  if (!preview) return;
  if (src) {
    preview.src = src;
    preview.style.display = "block";
  } else {
    preview.removeAttribute("src");
    preview.style.display = "none";
  }
}

function criarFormularioCadastro() {
  if (document.getElementById("secao-cadastro-lote") || !gridLotes) return;

  const secao = document.createElement("section");
  secao.id = "secao-cadastro-lote";
  secao.className = "painel-rapido";
  secao.style.display = "none";
  secao.innerHTML = `
    <h2>📦 Cadastrar Carta no Leilão (24h — Admin)</h2>
    <form id="form-cadastro-lote" novalidate style="display: grid; grid-template-columns: repeat(auto-fit, minmax(185px, 1fr)); gap: 0.85rem; align-items: end;">
      <div>
        <label for="cad-titulo" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Nome da Carta / Edição *</label>
        <input type="text" id="cad-titulo" placeholder="Ex: Pikachu — Base Set" style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
      </div>
      <div>
        <label for="cad-condicao" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Condição *</label>
        <input type="text" id="cad-condicao" value="NM (Near Mint)" style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
      </div>
      <div>
        <label for="cad-lance" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Lance Inicial (R$) *</label>
        <input type="number" id="cad-lance" value="30" min="1" step="1" style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
      </div>
      <div>
        <label for="cad-imagem" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Link da Foto (API ou Web)</label>
        <input type="text" id="cad-imagem" placeholder="Clique na carta acima ou cole link" style="width:100%; padding:0.65rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#fff;">
      </div>
      <div>
        <label for="cad-arquivo" style="display:block; font-size:0.85rem; margin-bottom:0.25rem;">Ou Foto do PC/Celular</label>
        <input type="file" id="cad-arquivo" accept="image/*" style="width:100%; padding:0.5rem; border-radius:8px; border:1px solid #323238; background:#121214; color:#a8a8b3; font-size:0.8rem;">
      </div>
      <div style="display:flex; gap:0.6rem; align-items:center;">
        <img id="cad-preview" alt="Prévia" style="display:none; width:46px; height:64px; object-fit:contain; border-radius:6px; border:1px solid #323238; background:#121214;">
        <button type="submit" id="btn-publicar-lote" class="btn-confirmar" style="height:44px; flex:1;">+ Publicar Lote</button>
      </div>
    </form>
    <p id="cad-feedback" style="margin-top:0.65rem; font-size:0.85rem; color:#10b981;"></p>
  `;

  gridLotes.parentNode.insertBefore(secao, gridLotes);

  const inputImg = document.getElementById("cad-imagem");
  const inputArquivo = document.getElementById("cad-arquivo");
  const feedback = document.getElementById("cad-feedback");

  inputImg.addEventListener("input", () => {
    atualizarPreviewCadastro(inputImg.value.trim());
  });

  inputArquivo.addEventListener("change", (e) => {
    const arquivo = e.target.files && e.target.files[0];
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = (evento) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxLargura = 550;
        const escala = Math.min(1, maxLargura / img.width);
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
        inputImg.value = dataUrl;
        atualizarPreviewCadastro(dataUrl);
        feedback.style.color = "#10b981";
        feedback.innerText = "Foto carregada! Clique em '+ Publicar Lote'.";
      };
      img.src = evento.target.result;
    };
    leitor.readAsDataURL(arquivo);
  });

  document.getElementById("form-cadastro-lote").addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!ehAdminAtual) {
      feedback.style.color = "#ef4444";
      feedback.innerText = "Apenas o administrador pode publicar lotes.";
      return;
    }

    const titulo = document.getElementById("cad-titulo").value.trim();
    const condicao = document.getElementById("cad-condicao").value.trim() || "NM";
    const lanceInicial = Number(document.getElementById("cad-lance").value);
    const imagem = document.getElementById("cad-imagem").value.trim();

    if (!titulo || !imagem || !Number.isFinite(lanceInicial) || lanceInicial <= 0) {
      feedback.style.color = "#ef4444";
      feedback.innerText = "Preencha nome da carta, foto (API ou arquivo) e lance inicial válido.";
      return;
    }

    try {
      await addDoc(collection(db, "lotes"), {
        titulo,
        condicao,
        imagem,
        lanceAtual: lanceInicial,
        incrementoMinimo: lanceInicial >= 100 ? 10 : 5,
        ultimoLicitante: "Nenhum lance ainda",
        ultimoLicitanteUid: "",
        statusPagamento: "Aguardando pagamento",
        criadoEm: Date.now(),
        fimEm: Date.now() + DURACAO_24H
      });

      document.getElementById("cad-titulo").value = "";
      document.getElementById("cad-condicao").value = "NM (Near Mint)";
      document.getElementById("cad-lance").value = "30";
      inputImg.value = "";
      inputArquivo.value = "";
      atualizarPreviewCadastro("");

      feedback.style.color = "#10b981";
      feedback.innerText = `Lote "${titulo}" publicado no banco de dados!`;
    } catch (erro) {
      feedback.style.color = "#ef4444";
      feedback.innerText = "Erro ao salvar lote: " + erro.message;
    }
  });
}

// --- Busca de Cartas na API TCGdex ---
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

async function consultarEndpointCards(idioma, paramsObj) {
  const params = new URLSearchParams(paramsObj);
  const resp = await fetch(`https://api.tcgdex.net/v2/${idioma}/cards?${params.toString()}`);
  if (!resp.ok) return [];
  const data = await resp.json();
  return Array.isArray(data) ? data : [];
}

async function buscarCartasNaApi() {
  if (!inputBusca || !resultadosApi) return;

  const termoOriginal = inputBusca.value.trim();
  const idioma = document.getElementById("idioma-busca")?.value || "en";

  if (!termoOriginal) {
    resultadosApi.innerHTML = `<p style="color:#fbbf24;">Digite nome, número (ex: 02/102) ou ID da carta.</p>`;
    return;
  }

  resultadosApi.innerHTML = `<p style="color:#a8a8b3;">Buscando "${termoOriginal}" (${idioma.toUpperCase()})...</p>`;

  try {
    const { idExato, numeroCarta, nomeBuscado } = interpretarBusca(termoOriginal);
    let lista = [];

    if (idExato) {
      const resp = await fetch(`https://api.tcgdex.net/v2/${idioma}/cards/${encodeURIComponent(idExato)}`);
      if (resp.ok) {
        const cartaUnica = await resp.json();
        if (cartaUnica && cartaUnica.id) lista = [cartaUnica];
      }
    }

    if (lista.length === 0) {
      const params = {};
      if (nomeBuscado) params.name = nomeBuscado;
      if (numeroCarta) params.localId = numeroCarta;
      lista = await consultarEndpointCards(idioma, params);
    }

    const cartas = lista.filter((c) => c.image).slice(0, 36);

    if (cartas.length === 0) {
      resultadosApi.innerHTML = `<p style="color:#fbbf24;">Nenhuma carta encontrada para "${termoOriginal}" em ${idioma.toUpperCase()}.</p>`;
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
          <small>${carta.id || ""} • #${carta.localId || "?"} [${idioma.toUpperCase()}]</small>
        </div>
        <button type="button" class="btn-usar-carta">Usar no Cadastro</button>
      `;

      div.querySelector(".btn-usar-carta").onclick = () => {
        const inputTitulo = document.getElementById("cad-titulo");
        const inputImg = document.getElementById("cad-imagem");
        const feedback = document.getElementById("cad-feedback");

        if (inputTitulo) inputTitulo.value = `${carta.name} (${carta.id}) [${idioma.toUpperCase()}]`;
        if (inputImg) inputImg.value = imgUrl;
        atualizarPreviewCadastro(imgUrl);

        if (feedback) {
          feedback.style.color = "#fbbf24";
          feedback.innerText = `Carta "${carta.name}" selecionada! Clique em '+ Publicar Lote'.`;
        }
        document.getElementById("secao-cadastro-lote")?.scrollIntoView({ behavior: "smooth" });
      };

      resultadosApi.appendChild(div);
    });
  } catch (erro) {
    resultadosApi.innerHTML = `<p style="color:#ef4444;">Erro na busca: ${erro.message}</p>`;
  }
}

// --- Lotes em Tempo Real (Firestore) ---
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
    (snapshot) => {
      lotes = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderizarLotes();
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
    gridLotes.innerHTML = `<p style="color:#a8a8b3;">Nenhum lote ativo no momento.</p>`;
    return;
  }

  lotes.forEach((lote) => {
    const tempoRestante = lote.fimEm - agora;
    const encerrado = tempoRestante <= 0;

    const card = document.createElement("div");
    card.className = "card-lote";
    card.innerHTML = `
      <img src="${lote.imagem}" alt="${lote.titulo}">
      <div class="card-corpo">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.45rem;">
          <span class="badge-condicao" style="margin-bottom:0;">${lote.condicao}</span>
          ${
            ehAdminAtual
              ? `<button type="button" class="btn-excluir-lote" title="Remover lote" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:0.9rem;">✕</button>`
              : ""
          }
        </div>
        <h3>${lote.titulo}</h3>
        <div class="info-preco">
          <div class="lance-atual">R$ ${Number(lote.lanceAtual).toFixed(2).replace(".", ",")}</div>
          <div class="ultimo-licitante">Líder: <strong>${lote.ultimoLicitante}</strong></div>
        </div>
        <div class="cronometro ${encerrado ? "encerrado" : ""}" id="timer-${lote.id}">
          ⏱️ ${formatarTempo(tempoRestante)}
        </div>
        <button type="button" class="btn-lance" ${encerrado ? "disabled" : ""}>
          ${encerrado ? "Leilão Encerrado" : `Dar Lance (+R$ ${lote.incrementoMinimo})`}
        </button>
      </div>
    `;

    const btnExcluir = card.querySelector(".btn-excluir-lote");
    if (btnExcluir) {
      btnExcluir.onclick = async () => {
        if (confirm(`Excluir o lote "${lote.titulo}"?`)) {
          await deleteDoc(doc(db, "lotes", lote.id));
        }
      };
    }

    const btnLance = card.querySelector(".btn-lance");
    if (btnLance && !encerrado) {
      btnLance.onclick = () => abrirModalLance(lote.id);
    }

    gridLotes.appendChild(card);
  });
}

function abrirModalLance(id) {
  if (!usuarioAtual) {
    alert("Você precisa entrar ou criar uma conta antes de dar um lance.");
    document.getElementById("box-auth").style.display = "block";
    document.getElementById("painel-conta-leilao")?.scrollIntoView({ behavior: "smooth" });
    return;
  }

  if (!perfilEstaCompleto(perfilUsuario)) {
    alert("Complete seu cadastro (Nome Completo, CPF e Endereço) antes de dar lances.");
    document.getElementById("form-perfil-comprador").style.display = "block";
    document.getElementById("painel-conta-leilao")?.scrollIntoView({ behavior: "smooth" });
    return;
  }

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
    if (!usuarioAtual || !perfilEstaCompleto(perfilUsuario) || !loteSelecionadoId) return;

    const lote = lotes.find((item) => item.id === loteSelecionadoId);
    if (!lote) return;

    const valor = Number(document.getElementById("valor-lance").value);
    const lanceMinimo = Number(lote.lanceAtual) + Number(lote.incrementoMinimo);

    if (Date.now() >= lote.fimEm) {
      alert("Este leilão já foi encerrado!");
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

criarPainelConta();
configurarSeletorIdioma();
criarFormularioCadastro();
escutarLotesTempoReal();