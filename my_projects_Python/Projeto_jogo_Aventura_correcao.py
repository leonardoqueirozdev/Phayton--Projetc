
"""
Autor: Leonardo Gomes
Objetivo: Projeto Jogo Aventura - 3 Níveis de Profundidade Aninhados
"""

Verde = "\033[32m"
Negrito = "\033[1m"
Reset = "\033[m"

print(Negrito + Verde + "=============================" + Reset)
print(Negrito + Verde + "           O DIA D           " + Reset)
print(Negrito + Verde + "=============================" + Reset)

# Criei loin e senha

usuario_cadastrado = input("Crie seu nome de usuário: ") 
codigo_cadastrado = input("Crie seu código de acesso: ")

 # Novamente pra conferir o acesso ao jogo

print("\n--- TENTATIVA DE ENTRADA ---")

usuario_login = input("Digite seu usuário: ")
codigo_login = input("Digite seu código: ")

if usuario_login == usuario_cadastrado and codigo_login == codigo_cadastrado:
    print("Acesso liberado! Bem-vindo ao prédio.")
else:
    print("Dados incorretos. Acesso negado!")
    exit()

print(Negrito + Verde + "=======================================================================================================" + Reset)
print(Negrito + Verde + "EM UM MUNDO REPLETO DE DESAFIOS E CONFLITOS O MUNDO ESTÁ CORRENDO UM GRANDE PERIGO\n"
                        "JOVENS GUERREIROS ESTÃO SE REUNINDO PARA COMBATER O MAL QUE AMEAÇA DESTRUIR TODO O MUNDO\n"
                        "E COM TANTAS APARIÇÕES DE SERES DE OUTROS MUNDOS 3 JOVENS GUERREIROS ESTÃO PRONTOS PARA SALVAR O MUNDO\n"
                        "A HISTÓRIA COMEÇA AQUI\n" + Reset)
print(Negrito + Verde + "=========================================================================================================" + Reset)

personagem = input("ESCOLHA SEU PERSONAGEM (JHON / BILLY / ANA): ").lower()

# ==========================================
# PERSONAGEM 1: JHON
# ==========================================
if personagem == "jhon":
    print("\nJHON GUERREIRO BARDO COMEÇA SUA HISTÓRIA NO VALE DOS HUMANOS")

    # --- CAPÍTULO 1 (NÍVEL 1) ---
    print(Negrito + "\n--- CAPÍTULO 1: O DESPERTAR NO VALE ---" + Reset)
    print("Jhon acorda com um grande estrondo no vale!")
    jhon_cap1 = input("\nESCOLHA SUA OPÇÃO (ESPADA / VILA): ").lower()

    if jhon_cap1 == "espada":
        print("\nJhon pega sua espada e sai do acampamento para investigar.")

        # --- CAPÍTULO 2 (NÍVEL 2) ---
        print(Negrito + "\n--- CAPÍTULO 2: O CONFRONTO NA FAZENDA ---" + Reset)
        print("Um Orc está destruindo a fazenda local!")
        jhon_cap2 = input("\nESCOLHA SUA OPÇÃO (ATACAR / ESCONDER): ").lower()

        if jhon_cap2 == "atacar":
            print("\nJhon avança destemido para o combate contra o Orc!")

            # --- CAPÍTULO 3 (NÍVEL 3) ---
            print(Negrito + "\n--- CAPÍTULO 3: O GOLPE FINAL ---" + Reset)
            jhon_cap3 = input("\nESCOLHA SUA OPÇÃO (ALAUDE / GOLPE): ").lower()

            if jhon_cap3 == "alaude":
                print("\nFINAL: Jhon toca uma nota dissonante com seu alaude, atordoa o Orc e vence a batalha!")
            elif jhon_cap3 == "golpe":
                print("\nFINAL: Jhon desfere um corte certeiro de espada e salva a fazenda!")
            else:
                print("\nOpção inválida! Jhon hesitou e foi atingido pelo inimigo.")

        elif jhon_cap2 == "esconder":
            print("\nJhon se esconde atrás do celeiro para observar o monstro.")

            # --- CAPÍTULO 3 (NÍVEL 3) ---
            print(Negrito + "\n--- CAPÍTULO 3: A APROXIMAÇÃO ---" + Reset)
            jhon_cap3 = input("\nESCOLHA SUA OPÇÃO (SILENCIO / FUGIR): ").lower()

            if jhon_cap3 == "silencio":
                print("\nFINAL: O Orc passa sem notar Jhon, que consegue escapar em segurança!")
            elif jhon_cap3 == "fugir":
                print("\nFINAL: Jhon corre em disparada, chamando a atenção de outros monstros da região.")
            else:
                print("\nOpção inválida! O barulho revelou sua posição ao Orc.")

        else:
            print("\nOpção inválida no Capítulo 2! Jhon ficou paralisado e foi surpreendido.")

    elif jhon_cap1 == "vila":
        print("\nJhon corre até a praça central para alertar os guardas e o Rei.")

        # --- CAPÍTULO 2 (NÍVEL 2) ---
        print(Negrito + "\n--- CAPÍTULO 2: A AUDIÊNCIA COM O REI ---" + Reset)
        print("O Rei pede ajuda para organizar as tropas de defesa.")
        jhon_cap2 = input("\nESCOLHA SUA OPÇÃO (FALAR / RECRUTAR): ").lower()

        if jhon_cap2 == "falar":
            print("\nJhon se apresenta diretamente ao Rei no trono.")

            # --- CAPÍTULO 3 (NÍVEL 3) ---
            print(Negrito + "\n--- CAPÍTULO 3: O PROVATION DO BARDO ---" + Reset)
            jhon_cap3 = input("\nESCOLHA SUA OPÇÃO (CANTAR / LIDERAR): ").lower()

            if jhon_cap3 == "cantar":
                print("\nFINAL: Jhon inspira a guarda real com uma canção de guerra e é nomeado capitão!")
            elif jhon_cap3 == "liderar":
                print("\nFINAL: Jhon assume a linha de frente e organiza a defesa do castelo!")
            else:
                print("\nOpção inválida! O Rei achou sua hesitação um sinal de fraqueza.")

        elif jhon_cap2 == "recrutar":
            print("\nJhon tenta motivar os camponeses na praça.")

            # --- CAPÍTULO 3 (NÍVEL 3) ---
            print(Negrito + "\n--- CAPÍTULO 3: A REUNIÃO DO POVO ---" + Reset)
            jhon_cap3 = input("\nESCOLHA SUA OPÇÃO (DISCURSO / MUSICA): ").lower()

            if jhon_cap3 == "discurso":
                print("\nFINAL: Seu discurso inflamado encoraja os cidadãos a pegarem em armas!")
            elif jhon_cap3 == "musica":
                print("\nFINAL: A melodia do alaude une os camponeses em um exército imbatível!")
            else:
                print("\nOpção inválida! O povo se dispersou sem entender o comando.")

        else:
            print("\nOpção inválida no Capítulo 2! A multidão se dispersou em pânico.")

    else:
        print("\nOpção inválida no Capítulo 1! Jhon perdeu tempo precioso.")


# ==========================================
# PERSONAGEM 2: BILLY
# ==========================================
elif personagem == "billy":
    print("\nBILLY ELFO COMEÇA SUA HISTÓRIA NO MONTE NEVADO")

    # --- CAPÍTULO 1 (NÍVEL 1) ---
    print(Negrito + "\n--- CAPÍTULO 1: O DESPERTAR ---" + Reset)
    billy_cap1 = input("\nESCOLHA SUA OPÇÃO (ADAGA / ARCO): ").lower()

    if billy_cap1 == "adaga":
        print("\nBilly pega sua adaga e desce o desfiladeiro da montanha.")

        # --- CAPÍTULO 2 (NÍVEL 2) ---
        print(Negrito + "\n--- CAPÍTULO 2: O TEMPLO CONGELADO ---" + Reset)
        billy_cap2 = input("\nESCOLHA SUA OPÇÃO (ENTRAR / RASTREAR): ").lower()

        if billy_cap2 == "entrar":
            print("\nBilly adentra o templo antigo.")

            # --- CAPÍTULO 3 (NÍVEL 3) ---
            print(Negrito + "\n--- CAPÍTULO 3: A RELÍQUIA ---" + Reset)
            billy_cap3 = input("\nESCOLHA SUA OPÇÃO (ABRIR / IGNORAR): ").lower()

            if billy_cap3 == "abrir":
                print("\nFINAL: Billy encontra uma relíquia mágica e ganha um poder ancestral!")
            elif billy_cap3 == "ignorar":
                print("\nFINAL: Billy evita uma armadilha mortal e sai em segurança do templo.")
            else:
                print("\nOpção inválida no Nível 3!")

        elif billy_cap2 == "rastrear":
            print("\nBilly segue as pegadas na neve.")

            # --- CAPÍTULO 3 (NÍVEL 3) ---
            print(Negrito + "\n--- CAPÍTULO 3: O ACAMPAMENTO ---" + Reset)
            billy_cap3 = input("\nESCOLHA SUA OPÇÃO (ATACAR / ESPIONAR): ").lower()

            if billy_cap3 == "atacar":
                print("\nFINAL: Billy pega os inimigos de surpresa e derrota as criaturas das sombras!")
            elif billy_cap3 == "espionar":
                print("\nFINAL: Billy descobre os planos do exército inimigo sem ser visto!")
            else:
                print("\nOpção inválida no Nível 3!")

        else:
            print("\nOpção inválida no Nível 2!")

    elif billy_cap1 == "arco":
        print("\nBilly cria um campo mágico élfico para proteger a montanha.")

        # --- CAPÍTULO 2 (NÍVEL 2) ---
        print(Negrito + "\n--- CAPÍTULO 2: A SOMBRA NA BARREIRA ---" + Reset)
        billy_cap2 = input("\nESCOLHA SUA OPÇÃO (DISPARAR / INTERROGAR): ").lower()

        if billy_cap2 == "disparar":
            print("\nBilly dispara uma flecha encantada de luz!")

            # --- CAPÍTULO 3 (NÍVEL 3) ---
            print(Negrito + "\n--- CAPÍTULO 3: O DESTINO DA SOMBRA ---" + Reset)
            billy_cap3 = input("\nESCOLHA SUA OPÇÃO (CAPTURAR / FINALIZAR): ").lower()

            if billy_cap3 == "capturar":
                print("\nFINAL: Billy rende o inimigo e o leva para o conselho élfico!")
            elif billy_cap3 == "finalizar":
                print("\nFINAL: Billy elimina a ameaça da montanha com precisão!")
            else:
                print("\nOpção inválida no Nível 3!")

        elif billy_cap2 == "interrogar":
            print("\nBilly exige respostas da sombra.")

            # --- CAPÍTULO 3 (NÍVEL 3) ---
            print(Negrito + "\n--- CAPÍTULO 3: O PACTO DE LUZ ---" + Reset)
            billy_cap3 = input("\nESCOLHA SUA OPÇÃO (ACORDO / BANIR): ").lower()

            if billy_cap3 == "acordo":
                print("\nFINAL: A sombra revela um segredo vital para salvar todo o reino!")
            elif billy_cap3 == "banir":
                print("\nFINAL: Billy usa sua magia e bane a sombra para outra dimensão!")
            else:
                print("\nOpção inválida no Nível 3!")

        else:
            print("\nOpção inválida no Nível 2!")

    else:
        print("\nOpção inválida no Nível 1!")


# ==========================================
# PERSONAGEM 3: ANA
# ==========================================
elif personagem == "ana":
    print("\nANA MAGA COMEÇA SUA HISTÓRIA NAS COLINAS SELVAGENS")

    # --- CAPÍTULO 1 (NÍVEL 1) ---
    print(Negrito + "\n--- CAPÍTULO 1: ANA NA COLINA SELVAGEM ---" + Reset)
    print("Ana Maga encontra-se na colina criando uma magia secreta e desperta com um estrondo!")
    ana_cap1 = input("\nESCOLHA SUA OPÇÃO (COLINA / MAGIA): ").lower()

    if ana_cap1 == "colina":
        print("\nAna cria um campo mágico e vai até a Colina das Almas.")

        # --- CAPÍTULO 2 (NÍVEL 2) ---
        print(Negrito + "\n--- CAPÍTULO 2: O PACTO DAS ALMAS ---" + Reset)
        print("O soldado fantasma exige um pacto de energia mágica.")
        ana_cap2 = input("\nESCOLHA SUA OPÇÃO (ACEITAR / RECUSAR): ").lower()

        if ana_cap2 == "aceitar":
            print("\nAna aceita o pacto de energia com o soldado.")

            # --- CAPÍTULO 3 (NÍVEL 3) ---
            print(Negrito + "\n--- CAPÍTULO 3: A VINCULAÇÃO ---" + Reset)
            ana_cap3 = input("\nESCOLHA SUA OPÇÃO (OFERENDA / CANALIZAR): ").lower()

            if ana_cap3 == "oferenda":
                print("\nFINAL: O soldado fantasma se torna um guardião espectral invencível!")
            elif ana_cap3 == "canalizar":
                print("\nFINAL: Ana estabiliza o espírito e funde seu poder com a alma do soldado!")
            else:
                print("\nOpção inválida no Nível 3!")

        elif ana_cap2 == "recusar":
            print("\nAna nega o pacto e decide subjugar a alma do soldado.")

            # --- CAPÍTULO 3 (NÍVEL 3) ---
            print(Negrito + "\n--- CAPÍTULO 3: A DOMINAÇÃO ---" + Reset)
            ana_cap3 = input("\nESCOLHA SUA OPÇÃO (DOMINAR / APRISIONAR): ").lower()

            if ana_cap3 == "dominar":
                print("\nFINAL: Ana força a alma a servir ao seu exército sem oferecer nada em troca!")
            elif ana_cap3 == "aprisionar":
                print("\nFINAL: Ana tranca o espírito em seu orbe arcano para uso futuro!")
            else:
                print("\nOpção inválida no Nível 3!")

        else:
            print("\nO espírito se enfurece com a demora de Ana e desaparece na névoa.")

    elif ana_cap1 == "magia":
        print("\nAna desce com uma legião de almas fantasmas.")

        # --- CAPÍTULO 2 (NÍVEL 2) ---
        print(Negrito + "\n--- CAPÍTULO 2: O PORTAL SOMBRIO ---" + Reset)
        print("Ana e sua legião chegam a uma fenda dimensional no céu.")
        ana_cap2 = input("\nESCOLHA SUA OPÇÃO (FECHAR / CANALIZAR): ").lower()

        if ana_cap2 == "fechar":
            print("\nAna tenta selar o portal arcano.")

            # --- CAPÍTULO 3 (NÍVEL 3) ---
            print(Negrito + "\n--- CAPÍTULO 3: O SELAMENTO ---" + Reset)
            ana_cap3 = input("\nESCOLHA SUA OPÇÃO (FOGO / LUZ): ").lower()

            if ana_cap3 == "fogo":
                print("\nFINAL: O fogo arcano queima a fenda dimensional e fecha o portal para sempre!")
            elif ana_cap3 == "luz":
                print("\nFINAL: A luz purificadora bane todas as criaturas das sombras!")
            else:
                print("\nOpção inválida no Nível 3!")

        elif ana_cap2 == "canalizar":
            print("\nAna absorve o poder vindo da fenda.")

            # --- CAPÍTULO 3 (NÍVEL 3) ---
            print(Negrito + "\n--- CAPÍTULO 3: A ABSORÇÃO DE MANA ---" + Reset)
            ana_cap3 = input("\nESCOLHA SUA OPÇÃO (CORPO / GEMAS): ").lower()

            if ana_cap3 == "corpo":
                print("\nFINAL: Ana absorve a mana sombria e atinge o ápice de seu poder supremo!")
            elif ana_cap3 == "gemas":
                print("\nFINAL: Ana armazena a energia do portal em cristais arcanos de alto poder!")
            else:
                print("\nOpção inválida no Nível 3!")

        else:
            print("\nOs monstros do portal se multiplicam enquanto Ana hesita.")

    else:
        print("\nOpção inválida no Nível 1!")

else:
    print("\nPersonagem inválido! Escolha apenas entre JHON, BILLY ou ANA.")