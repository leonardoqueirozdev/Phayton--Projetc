import os; os.system('cls')
import csv

PASTA_ATUAL = os.path.dirname(os.path.abspath(__file__))
CAMINHO_CSV = os.path.join(PASTA_ATUAL, 'estudantes.csv')
CAMINHO_HISTORICO = os.path.join(PASTA_ATUAL, 'historico_estudantes.csv')
NOTA_MINIMA_APROVACAO = 7.0


def perguntar_sim_nao(mensagem):
    while True:
        resposta = input(mensagem).strip().lower()
        if resposta in ("s", "n"):
            return resposta
        print("Digite apenas 's' para sim ou 'n' para não.")


def garantir_arquivo_historico(caminho_historico):
    if not os.path.exists(caminho_historico):
        dados_iniciais = [
            ["ID", "Disciplina", "Nota"],
            ["751766201", "Programação com Funções", "9.2"],
            ["751766201", "Cálculo I", "8.0"],
            ["751766201", "Introdução à Computação", "6.4"],
            ["751762102", "Programação com Funções", "8.5"],
            ["751762102", "Banco de Dados", "9.0"],
            ["052058203", "Programação com Funções", "5.8"],
            ["052058203", "Álgebra Linear", "7.5"],
        ]
        with open(caminho_historico, "wt", encoding="utf-8", newline="") as arq:
            escritor = csv.writer(arq)
            escritor.writerows(dados_iniciais)


def criar_dicionario_estudantes(arquivo_csv, chave_id, nome):
    dicionario = {}
    with open(arquivo_csv, "rt", encoding="utf-8", newline="") as arquivo_de_estudantes:
        leitor_de_arquivo = csv.reader(arquivo_de_estudantes)
        next(leitor_de_arquivo, None)

        for linha in leitor_de_arquivo:
            if len(linha) > max(chave_id, nome):
                id_estudante = linha[chave_id].strip().replace("-", "")
                dicionario[id_estudante] = linha[nome].strip()

    return dicionario


def carregar_historico(caminho_historico):
    garantir_arquivo_historico(caminho_historico)
    historico = {}

    with open(caminho_historico, "rt", encoding="utf-8", newline="") as arq:
        leitor = csv.reader(arq)
        next(leitor, None)

        for linha in leitor:
            if len(linha) >= 3:
                id_estudante = linha[0].strip().replace("-", "")
                disciplina = linha[1].strip()
                try:
                    nota = float(linha[2].strip())
                except ValueError:
                    continue

                situacao = "Aprovado" if nota >= NOTA_MINIMA_APROVACAO else "Reprovado"
                historico.setdefault(id_estudante, []).append({
                    "disciplina": disciplina,
                    "nota": nota,
                    "situacao": situacao
                })

    return historico


def salvar_nota_historico(caminho_historico, historico, id_estudante, disciplina, nota):
    situacao = "Aprovado" if nota >= NOTA_MINIMA_APROVACAO else "Reprovado"
    with open(caminho_historico, "a", encoding="utf-8", newline="") as arq:
        escritor = csv.writer(arq)
        escritor.writerow([id_estudante, disciplina, f"{nota:.1f}"])

    historico.setdefault(id_estudante, []).append({
        "disciplina": disciplina,
        "nota": nota,
        "situacao": situacao
    })


def ler_nota_valida():
    while True:
        entrada = input("Informe a nota da disciplina (0 a 10): ").replace(",", ".").strip()
        try:
            nota = float(entrada)
            if 0.0 <= nota <= 10.0:
                return nota
            print("Nota inválida: digite um valor entre 0 e 10.")
        except ValueError:
            print("Nota inválida: digite apenas números (ex.: 8.5).")


def exibir_historico_estudante(id_aluno, nome_aluno, historico, caminho_historico):
    print(f"\nO nome do aluno é {nome_aluno} (ID: {id_aluno}).")
    registros = historico.get(id_aluno, [])

    if not registros:
        print("Status: estudante cadastrado, mas ainda sem disciplinas ou notas registradas no histórico.")
        registrar = perguntar_sim_nao("Deseja adicionar uma disciplina e nota para esse aluno agora? (s/n): ")
        while registrar == "s":
            while True:
                disciplina = input("Nome da disciplina: ").strip()
                if disciplina:
                    break
                print("Disciplina inválida: não pode ficar vazia.")

            nota = ler_nota_valida()
            salvar_nota_historico(caminho_historico, historico, id_aluno, disciplina, nota)
            print(f"Disciplina '{disciplina}' registrada com nota {nota:.1f}.")
            registrar = perguntar_sim_nao("Adicionar outra disciplina para esse aluno? (s/n): ")

        registros = historico.get(id_aluno, [])
        if not registros:
            return

    print("\n--- Histórico Escolar ---")
    soma_notas = 0.0
    aprovadas = 0
    reprovadas = 0

    for item in registros:
        print(f"• {item['disciplina']}: Nota {item['nota']:.1f} -> {item['situacao']}")
        soma_notas += item["nota"]
        if item["situacao"] == "Aprovado":
            aprovadas += 1
        else:
            reprovadas += 1

    media = soma_notas / len(registros)
    situacao_geral = "Aprovado" if media >= NOTA_MINIMA_APROVACAO else "Reprovado"
    print("-------------------------")
    print(f"Média geral: {media:.1f} | Aprovadas: {aprovadas} | Reprovadas: {reprovadas}")
    print(f"Situação geral: {situacao_geral}")


def main():
    INDICE_ID = 0
    INDICE_NOME = 1

    d_estudante = criar_dicionario_estudantes(CAMINHO_CSV, INDICE_ID, INDICE_NOME)
    historico = carregar_historico(CAMINHO_HISTORICO)

    # 1. Cadastro no início (estudante + disciplinas/notas)
    cadastrar = perguntar_sim_nao("Deseja cadastrar um novo estudante antes de consultar? (s/n): ")
    if cadastrar == "s":
        while True:
            novo_id = input("Informe o ID do novo estudante (9 dígitos): ").replace("-", "").strip()
            if novo_id in d_estudante:
                print(f"Esse ID já está cadastrado para {d_estudante[novo_id]}.")
            elif not novo_id.isdigit():
                print("Número de identificação inválido.")
            elif len(novo_id) < 9:
                print("Número de identificação inválido: dígitos insuficientes.")
            elif len(novo_id) > 9:
                print("Número de identificação inválido: ultrapassa o limite de dígitos.")
            else:
                break

        while True:
            novo_nome = input("Informe o nome do novo estudante: ").strip()
            if novo_nome:
                break
            print("Nome inválido: não pode ficar vazio.")

        with open(CAMINHO_CSV, "a", encoding="utf-8", newline="") as arquivo_de_estudantes:
            escritor = csv.writer(arquivo_de_estudantes)
            escritor.writerow([novo_id, novo_nome])

        d_estudante[novo_id] = novo_nome
        print(f"Estudante '{novo_nome}' cadastrado com sucesso!")

        while True:
            adicionar_notas = input("Deseja adicionar disciplinas e notas para esse estudante agora? (s/n): ").strip().lower()
            if adicionar_notas in ("s", "n"):
                break
            print("Digite apenas 's' para sim ou 'n' para não.")

        while adicionar_notas == "s":
            while True:
                disciplina = input("Nome da disciplina: ").strip()
                if disciplina:
                    break
                print("Disciplina inválida: não pode ficar vazia.")

            nota = ler_nota_valida()
            salvar_nota_historico(CAMINHO_HISTORICO, historico, novo_id, disciplina, nota)
            print(f"Disciplina '{disciplina}' registrada com nota {nota:.1f}.")
            adicionar_notas = perguntar_sim_nao("Adicionar outra disciplina? (s/n): ")

    # 2. Consulta completa com histórico escolar
    id = input("Por favor, informe qual o ID do estudante que você deseja saber o nome: ")
    id = id.replace("-", "").strip()

    if id in d_estudante:
        exibir_historico_estudante(id, d_estudante[id], historico, CAMINHO_HISTORICO)
    elif not id.isdigit():
        print("Número de identificação inválido.")
    elif len(id) < 9:
        print("Número de identificação inválido: dígitos insuficientes.")
    elif len(id) > 9:
        print("Número de identificação inválido: ultrapassa o limite de dígitos.")
    else:
        print("Estudante inexistente.")


if __name__ == '__main__':
    main()