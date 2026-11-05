"""
Projeto: Análise de Dados - Expectativa de Vida
Autor: Leonardo Gomes
Curso: Programação em Python
"""

# 1. Entrada de dados do usuário
ano_usuario = input("Digite o ano de interesse: ").strip()

# 2. Leitura do arquivo usando a melhor prática 'with open'
caminho_arquivo = "my_projects_Python/expectativa.csv"

with open(caminho_arquivo, encoding="utf-8") as expectativa_vida:
    # Descarta a primeira linha (cabeçalho)
    next(expectativa_vida)

    # Variáveis de controle para a análise GERAL (todo o arquivo)
    maior_expectativa_geral = -1.0
    menor_expectativa_geral = 9999.0
    pais_maior_geral = ""
    ano_maior_geral = ""
    pais_menor_geral = ""
    ano_menor_geral = ""

    # Variáveis de controle para o ANO ESPECÍFICO informado
    soma_expectativa_ano = 0.0
    qtd_paises_ano = 0
    maior_exp_ano = -1.0
    pais_maior_ano = ""
    menor_exp_ano = 9999.0
    pais_menor_ano = ""

    # 3. Processamento linha por linha
    for linha in expectativa_vida:
        # Remove quebras de linha e separa as colunas por vírgula
        partes = linha.strip().split(",")

        # Extração dos dados das colunas
        pais = partes[0]
        codigo = partes[1]
        ano = partes[2]
        expectativa = float(partes[3])

        # --- Análise GERAL do conjunto de dados ---
        if expectativa > maior_expectativa_geral:
            maior_expectativa_geral = expectativa
            pais_maior_geral = pais
            ano_maior_geral = ano

        if expectativa < menor_expectativa_geral:
            menor_expectativa_geral = expectativa
            pais_menor_geral = pais
            ano_menor_geral = ano

        # --- Análise do ANO ESPECÍFICO digitado pelo usuário ---
        if ano == ano_usuario:
            soma_expectativa_ano += expectativa
            qtd_paises_ano += 1

            if expectativa > maior_exp_ano:
                maior_exp_ano = expectativa
                pais_maior_ano = pais

            if expectativa < menor_exp_ano:
                menor_exp_ano = expectativa
                pais_menor_ano = pais

# 4. Exibição dos resultados com formatação limpa
print("\n" + "=" * 50)
print(f"A expectativa de vida máxima geral é: {maior_expectativa_geral:.3f} de {pais_maior_geral} em {ano_maior_geral}.")
print(f"A expectativa de vida mínima geral é: {menor_expectativa_geral:.2f} da {pais_menor_geral} em {ano_menor_geral}.")
print("=" * 50)

# 5. Exibição dos dados do ano consultado
if qtd_paises_ano > 0:
    media_ano = soma_expectativa_ano / qtd_paises_ano
    print(f"\nPara o ano de {ano_usuario}:")
    print(f"A média da expectativa de vida em todos os países era de {media_ano:.2f}.")
    print(f"A expectativa de vida máxima estava na {pais_maior_ano}, com {maior_exp_ano:.2f}.")
    print(f"A expectativa de vida mínima estava no {pais_menor_ano}, com {menor_exp_ano:.3f}.")
else:
    print(f"\nNenhum dado foi encontrado para o ano de {ano_usuario}.")

print("=" * 50)