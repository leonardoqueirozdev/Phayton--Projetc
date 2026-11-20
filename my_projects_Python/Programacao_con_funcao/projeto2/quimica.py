"""
Autor: Leonardo Gomes
Objetivo: Projeto: Química

"""

# Melhorias:
# 1. Loops de repetição em caso de erro na fórmula química ou na massa informada.
# 2. Cadastro e autenticação corporativa de usuários com hash seguro 
#    em JSON, com nome completo aceitando espaços e login obrigatório após o cadastro.
# 3. Exibição profissional de fórmulas em formato molecular padrão (subscritos) e
#    detalhamento de cada elemento químico.

import getpass
import hashlib
import json
import os
import secrets
from formula import FormulaError, interpretar_formula

# Constantes de índice para listas compostas
INDICE_SIMBOLO = 0
INDICE_QUANTIDADE = 1
INDICE_NOME = 0
INDICE_MASSA_ATOMICA = 1

ARQUIVO_USUARIOS = "usuarios.json"
MAX_TENTATIVAS_LOGIN = 3

SUBSCRITOS = str.maketrans({
    "0": "₀",
    "1": "₁",
    "2": "₂",
    "3": "₃",
    "4": "₄",
    "5": "₅",
    "6": "₆",
    "7": "₇",
    "8": "₈",
    "9": "₉",
})


def formatar_formula_padrao(formula):
    """Converte dígitos de uma fórmula química para subscritos padrão (ex.: H2O -> H₂O)."""
    return formula.translate(SUBSCRITOS)


def criar_tabela_periodica():
    return {
        "Ac": ["Actínio", 227],
        "Ag": ["Prata", 107.8682],
        "Al": ["Alumínio", 26.9815386],
        "Ar": ["Argônio", 39.948],
        "As": ["Arsênio", 74.9216],
        "At": ["Astato", 210],
        "Au": ["Ouro", 196.966569],
        "B": ["Boro", 10.811],
        "Ba": ["Bário", 137.327],
        "Be": ["Berílio", 9.012182],
        "Bi": ["Bismuto", 208.9804],
        "Br": ["Bromo", 79.904],
        "C": ["Carbono", 12.0107],
        "Ca": ["Cálcio", 40.078],
        "Cd": ["Cádmio", 112.411],
        "Ce": ["Cério", 140.116],
        "Cl": ["Cloro", 35.453],
        "Co": ["Cobalto", 58.933195],
        "Cr": ["Crômio", 51.9961],
        "Cs": ["Césio", 132.9054519],
        "Cu": ["Cobre", 63.546],
        "Dy": ["Disprósio", 162.5],
        "Er": ["Érbio", 167.259],
        "Eu": ["Európio", 151.964],
        "F": ["Flúor", 18.9984032],
        "Fe": ["Ferro", 55.845],
        "Fr": ["Frâncio", 223],
        "Ga": ["Gálio", 69.723],
        "Gd": ["Gadolínio", 157.25],
        "Ge": ["Germânio", 72.64],
        "H": ["Hidrogênio", 1.00794],
        "He": ["Hélio", 4.002602],
        "Hf": ["Háfnio", 178.49],
        "Hg": ["Mercúrio", 200.59],
        "Ho": ["Hólmio", 164.93032],
        "I": ["Iodo", 126.90447],
        "In": ["Índio", 114.818],
        "Ir": ["Irídio", 192.217],
        "K": ["Potássio", 39.0983],
        "Kr": ["Kriptônio", 83.798],
        "La": ["Lantânio", 138.90547],
        "Li": ["Lítio", 6.941],
        "Lu": ["Lutécio", 174.9668],
        "Mg": ["Magnésio", 24.305],
        "Mn": ["Manganês", 54.938045],
        "Mo": ["Molibdênio", 95.96],
        "N": ["Nitrogênio", 14.0067],
        "Na": ["Sódio", 22.98976928],
        "Nb": ["Nióbio", 92.90638],
        "Nd": ["Neodímio", 144.242],
        "Ne": ["Neônio", 20.1797],
        "Ni": ["Níquel", 58.6934],
        "Np": ["Neptúnio", 237],
        "O": ["Oxigênio", 15.9994],
        "Os": ["Ósmio", 190.23],
        "P": ["Fósforo", 30.973762],
        "Pa": ["Protactínio", 231.03588],
        "Pb": ["Chumbo", 207.2],
        "Pd": ["Paládio", 106.42],
        "Pm": ["Promécio", 145],
        "Po": ["Polônio", 209],
        "Pr": ["Praseodímio", 140.90765],
        "Pt": ["Platina", 195.084],
        "Pu": ["Plutônio", 244],
        "Ra": ["Rádio", 226],
        "Rb": ["Rubídio", 85.4678],
        "Re": ["Rênio", 186.207],
        "Rh": ["Ródio", 102.9055],
        "Rn": ["Radônio", 222],
        "Ru": ["Rutênio", 101.07],
        "S": ["Enxofre", 32.065],
        "Sb": ["Antimônio", 121.76],
        "Sc": ["Escândio", 44.955912],
        "Se": ["Selênio", 78.96],
        "Si": ["Silício", 28.0855],
        "Sm": ["Samário", 150.36],
        "Sn": ["Estanho", 118.71],
        "Sr": ["Estrôncio", 87.62],
        "Ta": ["Tântalo", 180.94788],
        "Tb": ["Térbio", 158.92535],
        "Tc": ["Tecnécio", 98],
        "Te": ["Telúrio", 127.6],
        "Th": ["Tório", 232.03806],
        "Ti": ["Titânio", 47.867],
        "Tl": ["Tálio", 204.3833],
        "Tm": ["Túlio", 168.93421],
        "U": ["Urânio", 238.02891],
        "V": ["Vanádio", 50.9415],
        "W": ["Tungstênio", 183.84],
        "Xe": ["Xenônio", 131.293],
        "Y": ["Ítrio", 88.90585],
        "Yb": ["Itérbio", 173.054],
        "Zn": ["Zinco", 65.38],
        "Zr": ["Zircônio", 91.224],
    }


def calcular_massa_molar(lista_quantidade_simbolos, tabela_periodica):
    massa_molar = 0.0
    for item in lista_quantidade_simbolos:
        simbolo = item[INDICE_SIMBOLO]
        quantidade = item[INDICE_QUANTIDADE]
        elemento = tabela_periodica[simbolo]
        massa_atomica = elemento[INDICE_MASSA_ATOMICA]
        massa_molar += massa_atomica * quantidade
    return massa_molar


def _hash_senha(senha, salt_hex=None):
    salt = bytes.fromhex(salt_hex) if salt_hex else secrets.token_bytes(16)
    derivado = hashlib.pbkdf2_hmac("sha256", senha.encode("utf-8"), salt, 100_000)
    return salt.hex(), derivado.hex()


def _carregar_usuarios(caminho=ARQUIVO_USUARIOS):
    if not os.path.exists(caminho):
        return {}
    try:
        with open(caminho, "r", encoding="utf-8") as arquivo:
            dados = json.load(arquivo)
            return dados if isinstance(dados, dict) else {}
    except (json.JSONDecodeError, OSError):
        return {}


def _salvar_usuarios(usuarios, caminho=ARQUIVO_USUARIOS):
    with open(caminho, "w", encoding="utf-8") as arquivo:
        json.dump(usuarios, arquivo, indent=2, ensure_ascii=False)


def _ler_senha(prompt="Senha: "):
    try:
        return getpass.getpass(prompt)
    except (OSError, EOFError):
        return input(prompt)


def _normalizar_usuario(usuario):
    return "".join(usuario.strip().lower().split())


def _realizar_login(usuarios, usuario_sugerido=None):
    print("\n--- Login Corporativo ---")
    for tentativa in range(1, MAX_TENTATIVAS_LOGIN + 1):
        if usuario_sugerido:
            print(f"Usuário cadastrado: {usuario_sugerido}")
            entrada_usuario = input(f"Usuário [{usuario_sugerido}]: ").strip()
            usuario = _normalizar_usuario(entrada_usuario) if entrada_usuario else usuario_sugerido
        else:
            usuario = _normalizar_usuario(input("Usuário: "))

        senha = _ler_senha("Senha: ")
        registro = usuarios.get(usuario)

        if not registro:
            print(f"Usuário não encontrado (tentativa {tentativa}/{MAX_TENTATIVAS_LOGIN}).")
            continue

        _, hash_calculado = _hash_senha(senha, registro["salt"])
        if secrets.compare_digest(hash_calculado, registro["hash"]):
            print(f"Acesso autorizado. Bem-vindo(a), {registro['nome']}!")
            return usuario

        print(f"Senha incorreta (tentativa {tentativa}/{MAX_TENTATIVAS_LOGIN}).")

    print("Limite de tentativas de login atingido. Retornando ao menu.")
    return None


def autenticar_ou_cadastrar_usuario():
    while True:
        usuarios = _carregar_usuarios()
        print("\n=== Portal de Acesso - Laboratório Químico ===")
        print("1 - Entrar (Login)")
        print("2 - Cadastrar novo usuário")
        opcao = input("Escolha uma opção (1 ou 2): ").strip()

        if opcao == "1":
            usuario_autenticado = _realizar_login(usuarios)
            if usuario_autenticado:
                return usuario_autenticado

        elif opcao == "2":
            print("\n--- Cadastro de Novo Colaborador ---")
            nome = " ".join(input("Nome completo: ").split())
            usuario = _normalizar_usuario(input("Identificador de usuário: "))
            senha = _ler_senha("Crie uma senha (mínimo 6 caracteres): ")
            confirmar_senha = _ler_senha("Confirme a senha: ")

            if len(nome) < 2:
                print("Informe um nome válido.")
                continue
            if not usuario:
                print("Informe um identificador de usuário válido.")
                continue
            if usuario in usuarios:
                print("Esse identificador de usuário já existe. Escolha outro.")
                continue
            if len(senha) < 6:
                print("A senha deve ter pelo menos 6 caracteres.")
                continue
            if senha != confirmar_senha:
                print("As senhas não coincidem. Refaça o cadastro.")
                continue

            salt_hex, hash_hex = _hash_senha(senha)
            usuarios[usuario] = {
                "nome": nome,
                "salt": salt_hex,
                "hash": hash_hex,
            }
            _salvar_usuarios(usuarios)
            print("Cadastro salvo com sucesso! Confirme seu acesso fazendo login.")

            usuario_autenticado = _realizar_login(_carregar_usuarios(), usuario_sugerido=usuario)
            if usuario_autenticado:
                return usuario_autenticado

        else:
            print("Opção inválida. Digite 1 para entrar ou 2 para cadastrar.")


def solicitar_formula(tabela):
    while True:
        formula_bruta = input("Insira a fórmula molecular da amostra: ").strip()
        if not formula_bruta:
            print("A fórmula não pode estar vazia. Tente novamente.")
            continue
        try:
            componentes = interpretar_formula(formula_bruta, tabela)
            return formula_bruta, componentes
        except FormulaError as erro:
            print(f"Fórmula inválida ({erro}). Tente novamente.")


def solicitar_massa():
    while True:
        entrada = input("Insira a massa em gramas da amostra: ").strip().replace(",", ".")
        try:
            massa = float(entrada)
            if massa <= 0:
                print("A massa deve ser maior que zero. Tente novamente.")
                continue
            return massa
        except ValueError:
            print("Valor inválido. Digite um número para a massa em gramas.")


def exibir_composicao_molecular(formula_bruta, componentes, tabela):
    formula_padrao = formatar_formula_padrao(formula_bruta)
    print(f"\nMolécula: {formula_padrao} ({formula_bruta})")
    print("Composição por elemento:")
    for item in componentes:
        simbolo = item[INDICE_SIMBOLO]
        quantidade = item[INDICE_QUANTIDADE]
        elemento = tabela[simbolo]
        nome = elemento[INDICE_NOME]
        massa_atomica = elemento[INDICE_MASSA_ATOMICA]
        subtotal = massa_atomica * quantidade
        print(
            f"  • {nome} ({simbolo}): {quantidade} átomo(s) × "
            f"{massa_atomica} g/mol = {subtotal:.5f} g/mol"
        )


def main():
    autenticar_ou_cadastrar_usuario()
    tabela = criar_tabela_periodica()
    formula_bruta, componentes = solicitar_formula(tabela)
    massa_amostra = solicitar_massa()

    massa_molar = calcular_massa_molar(componentes, tabela)
    mols = massa_amostra / massa_molar

    exibir_composicao_molecular(formula_bruta, componentes, tabela)
    print(f"{massa_molar:.5f} gramas/mol")
    print(f"{mols:.5f} mols")


if __name__ == "__main__":
    main()