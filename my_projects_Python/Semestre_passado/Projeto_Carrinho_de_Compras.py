

"""
Autor: Leonardo Queiroz Bastos Gomes
Objetivo: Carrinho de Compras Pokémon TCG - 151 Pokémon de Kanto
"""

# =========================================================
# 1. CADASTRO E LOGIN DE USUÁRIO
# =========================================================

import sys


usuario_cadastrado = input("Crie seu nome de usuário: ") 
codigo_cadastrado = input("Crie seu código de acesso: ")

print("\n--- TENTATIVA DE ENTRADA ---")
usuario_login = input("Digite seu usuário: ")
codigo_login = input("Digite seu código: ")

if usuario_login == usuario_cadastrado and codigo_login == codigo_cadastrado:
    print("\nAcesso liberado! Bem-vindo ao sistema de compras Pokémon TCG.")
else:
    print("\nDados incorretos. Acesso negado!")
    sys.exit()


# =========================================================
# 2. TABELA DE PREÇOS PREDEFINIDOS (151 POKÉMON DE KANTO)
# =========================================================

tabela_precos = {
    # Iniciais e evoluções
    "bulbasaur": 15.00, "ivysaur": 25.00, "venusaur": 120.00,
    "charmander": 20.00, "charmeleon": 35.00, "charizard": 250.00,
    "squirtle": 15.00, "wartortle": 25.00, "blastoise": 180.00,
    
    # Insetos e Aves Iniciais
    "caterpie": 3.00, "metapod": 4.00, "butterfree": 18.00,
    "weedle": 3.00, "kakuna": 4.00, "beedrill": 16.00,
    "pidgey": 3.00, "pidgeotto": 8.00, "pidgeot": 30.00,
    "rattata": 2.00, "raticate": 6.00,
    "spearow": 3.00, "fearow": 10.00,
    "ekans": 4.00, "arbok": 12.00,
    
    # Elétricos e Roedores
    "pikachu": 20.00, "raichu": 45.00,
    "sandshrew": 5.00, "sandslash": 15.00,
    
    # Nidos e Fadas
    "nidoran♀": 5.00, "nidorina": 10.00, "nidoqueen": 40.00,
    "nidoran♂": 5.00, "nidorino": 10.00, "nidoking": 45.00,
    "clefairy": 12.00, "clefable": 28.00,
    "vulpix": 10.00, "ninetales": 50.00,
    "jigglypuff": 10.00, "wigglytuff": 22.00,
    "zubat": 2.00, "golbat": 10.00,
    
    # Plantas, Venenos e Venenosos
    "oddish": 4.00, "gloom": 9.00, "vileplume": 25.00,
    "paras": 3.00, "parasect": 10.00,
    "venonat": 4.00, "venomoth": 14.00,
    "diglett": 4.00, "dugtrio": 12.00,
    "meowth": 8.00, "persian": 20.00,
    "psyduck": 12.00, "golduck": 25.00,
    "mankey": 5.00, "primeape": 18.00,
    "growlithe": 12.00, "arcanine": 65.00,
    
    # Aquáticos e Psíquicos
    "poliwag": 4.00, "poliwhirl": 10.00, "poliwrath": 35.00,
    "abra": 8.00, "kadabra": 20.00, "alakazam": 80.00,
    "machop": 5.00, "machoke": 12.00, "machamp": 55.00,
    "bellsprout": 4.00, "weepinbell": 8.00, "victreebel": 25.00,
    "tentacool": 3.00, "tentacruel": 15.00,
    "geodude": 3.00, "graveler": 8.00, "golem": 35.00,
    "ponyta": 7.00, "rapidash": 22.00,
    "slowpoke": 6.00, "slowbro": 25.00,
    "magnemite": 5.00, "magneton": 18.00,
    "farfetch'd": 15.00, "doduo": 4.00, "dodrio": 12.00,
    "seel": 6.00, "dewgong": 20.00,
    "grimer": 5.00, "muk": 20.00,
    "shellder": 6.00, "cloyster": 28.00,
    "gastly": 10.00, "haunter": 25.00, "gengar": 95.00,
    "onix": 18.00,
    "drowzee": 4.00, "hypno": 15.00,
    "krabby": 4.00, "kingler": 16.00,
    "voltorb": 4.00, "electrode": 15.00,
    "exeggcute": 5.00, "exeggutor": 25.00,
    "cubone": 8.00, "marowak": 22.00,
    
    # Lutadores e Raros
    "hitmonlee": 30.00, "hitmonchan": 30.00,
    "lickitung": 15.00,
    "koffing": 4.00, "weezing": 18.00,
    "rhyhorn": 6.00, "rhydon": 30.00,
    "chansey": 40.00,
    "tangela": 8.00,
    "kangaskhan": 35.00,
    "horsea": 5.00, "seadra": 18.00,
    "goldeen": 3.00, "seaking": 10.00,
    "staryu": 5.00, "starmie": 22.00,
    "mr. mime": 25.00,
    "scyther": 45.00,
    "jynx": 20.00,
    "electabuzz": 35.00,
    "magmar": 35.00,
    "pinsir": 30.00,
    "tauros": 25.00,
    
    # Carpas, Fósseis e Eeveelutions
    "magikarp": 8.00, "gyarados": 85.00,
    "lapras": 75.00,
    "ditto": 30.00,
    "eevee": 25.00, "vaporeon": 55.00, "jolteon": 55.00, "flareon": 55.00,
    "porygon": 35.00,
    "omanyte": 15.00, "omastar": 35.00,
    "kabuto": 15.00, "kabutops": 35.00,
    "aerodactyl": 65.00,
    "snorlax": 45.00,
    
    # Lendários e Míticos
    "articuno": 130.00,
    "zapdos": 130.00,
    "moltres": 130.00,
    "dratini": 20.00, "dragonair": 40.00, "dragonite": 150.00,
    "mewtwo": 220.00,
    "mew": 200.00
}


# =========================================================
# 3. CARRINHO DE COMPRAS (INICIA TOTALMENTE ZERADO)
# =========================================================

produtos = []
numeracoes = []
precos = []

opcao = ""

while opcao != "5":
    print("\n=================================")
    print("   CARRINHO POKÉMON TCG - MENU   ")
    print("=================================")
    print("1. Adicionar um novo item")
    print("2. Exibir o conteúdo do carrinho de compras")
    print("3. Remover um item (pop + índice)")
    print("4. Calcular o total")
    print("5. Sair")
    
    opcao = input("Escolha uma opção (1-5): ").strip()

    # 1. ADICIONAR ITEM (PREÇO AUTOMÁTICO)
    if opcao == "1":
        nome_carta = input("\nDigite o nome da carta Pokémon: ").strip()
        
        if nome_carta:
            num_carta = input(f"Digite a numeração da carta '{nome_carta}' (ex: #001/165): ").strip()
            
               # Busca o preço nos 151 Pokémon da tabela
            nome_busca = nome_carta.lower()
            if nome_busca in tabela_precos:
                preco_carta = tabela_precos[nome_busca]
            else:
                preco_carta = 10.00  # Valor padrão para nomes fora da 1ª geração
            
            produtos.append(nome_carta)
            numeracoes.append(num_carta)
            precos.append(preco_carta)
            
               # Resultado exibido na parte inferior
            print("\n--- DETALHES DA ADIÇÃO ---")
            print(f"Carta Adicionada : {nome_carta}")
            print(f"Numeração        : {num_carta}")
            print(f"Preço Definido   : R$ {preco_carta:.2f}")
            print(f"Total no Carrinho: {len(produtos)} item(ns)")
            print("---------------------------")
        else:
            print("\nErro: O nome da carta não pode ser vazio.")

    # 2. EXIBIR CONTEÚDO DO CARRINHO
    elif opcao == "2":
        if not produtos:
            print("\nO seu carrinho de compras está vazio.")
        else:
            print("\n--- CONTEÚDO DO CARRINHO ---")
            for i in range(len(produtos)):
                print(f"{i + 1}. Carta: {produtos[i]} | N°: {numeracoes[i]} | R$ {precos[i]:.2f}")
            print("----------------------------")
            print(f"Total de cartas cadastradas: {len(produtos)}")

    # 3. REMOVER ITEM COM POP() E ÍNDICE
    elif opcao == "3":
        if not produtos:
            print("\nO carrinho está vazio. Não há itens para remover.")
        else:
            print("\n--- ITENS NO CARRINHO ---")
            for i in range(len(produtos)):
                print(f"{i + 1}. {produtos[i]} ({numeracoes[i]}) - R$ {precos[i]:.2f}")
            
            try:
                numero_digitado = int(input("\nDigite o número do item que deseja remover: "))
                indice = numero_digitado - 1
                
                if 0 <= indice < len(produtos):
                    # Remoção utilizando .pop(indice) nas três listas
                    item_removido = produtos.pop(indice)
                    num_removido = numeracoes.pop(indice)
                    preco_removido = precos.pop(indice)
                    
                    print("\n--- DETALHES DA REMOÇÃO ---")
                    print(f"Carta Removida : {item_removido}")
                    print(f"Numeração      : {num_removido}")
                    print(f"Preço          : R$ {preco_removido:.2f}")
                    print(f"Itens Restantes: {len(produtos)}")
                    print("---------------------------")
                else:
                    print("\nNúmero inválido! Escolha um item presente na lista.")

            except ValueError:
                print("\nEntrada inválida! Digite apenas o número do item.")

    # 4. CALCULAR O TOTAL
    elif opcao == "4":
        if not produtos:
            print("\nO carrinho está vazio. O total é R$ 0.00.")
        else:
            total = sum(precos)
            print("\n--- DETALHES DO TOTAL ---")
            print(f"Quantidade total de cartas: {len(produtos)}")
            print(f"Valor TOTAL acumulado     : R$ {total:.2f}")
            print("--------------------------")

    # 5. SAIR DO SISTEMA
    elif opcao == "5":
        print("\nSaindo do sistema... Obrigado por comprar no Pokémon TCG Shop!\n")

    else:
        print("\nOpção inválida! Escolha um número entre 1 e 5.")
    



