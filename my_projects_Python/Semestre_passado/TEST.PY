

if usuario_login == usuario_cadastrado and codigo_login == codigo_cadastrado:
    print("Acesso liberado! Bem-vindo ao jogo.\n")
else:
    print("Dados incorretos. Acesso negado!")
    exit()

print(
    Negrito
    + Verde
    + "======================================================================================================="
    + Reset
)
print(
    Negrito
    + Verde
    + "EM UM MUNDO REPLETO DE DESAFIOS E CONFLITOS, O MUNDO ESTÁ CORRENDO UM GRANDE PERIGO.\n"
    "JOVENS GUERREIROS ESTÃO SE REUNINDO PARA COMBATER O MAL QUE AMEAÇA DESTRUIR TUDO.\n"
    + Reset
)
print(
    Negrito
    + Verde
    + "======================================================================================================="
    + Reset
)

personagem = input(
    "ESCOLHA SEU PERSONAGEM (JHON / BILLY / ANA): "
).strip().lower()

# ==============================================================================
# PERSONAGEM 1: JHON
# ==============================================================================
if personagem == "jhon":
    print("\nJHON GUERREIRO BARDO COMEÇA SUA HISTÓRIA NO VALE DOS HUMANOS")

    # PERGUNTA NÍVEL 1
    p1 = (
        input(
            "\n[NÍVEL 1] Jhon acorda com um estrondo! O que fazer? (ESPADA / VILA): "
        )
        .strip()
        .lower()
    )

    if p1 == "espada":
        print("\nJhon pega sua espada e sai para ver o perigo.")

        # PERGUNTA NÍVEL 2 (ANINHADA)
        p2 = (
            input(
                "\n[NÍVEL 2] Um Orc está destruindo a fazenda! (ATACAR / ESCONDER): "
            )
            .strip()
            .lower()
        )

        if p2 == "atacar":
            print("\nJhon avança para o combate contra o Orc.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] O Orc ergue o machado! Como finalizar a luta? (ALAUDE / GOLPE): "
                )
                .strip()
                .lower()
            )

            if p3 == "alaude":
                print(
                    "\nFINAL 1: Jhon toca uma nota dissonante, atordoa o Orc e vence a batalha com glória!"
                )
            elif p3 == "golpe":
                print(
                    "\nFINAL 2: Jhon desfere um corte direto e derruba o inimigo, salvando a fazenda!"
                )
            else:
                print(
                    "\nOpção inválida! Jhon hesitou no momento do ataque e foi atingido."
                )

        elif p2 == "esconder":
            print("\nJhon se esconde atrás do celeiro.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] O Orc se aproxima do celeiro! O que fazer? (SILENCIO / FUGIR): "
                )
                .strip()
                .lower()
            )

            if p3 == "silencio":
                print(
                    "\nFINAL 3: O Orc passa direto sem notar Jhon, que consegue escapar em segurança."
                )
            elif p3 == "fugir":
                print(
                    "\nFINAL 4: Jhon corre em disparada, chamando a atenção de outros monstros da região!"
                )
            else:
                print(
                    "\nOpção inválida! O barulho revelou sua posição para o Orc."
                )

        else:
            print("\nOpção inválida! Jhon ficou paralisado e foi surpreendido.")

    elif p1 == "vila":
        print("\nJhon vai até a praça central falar com o Rei.")

        # PERGUNTA NÍVEL 2 (ANINHADA)
        p2 = (
            input(
                "\n[NÍVEL 2] O Rei pede ajuda às tropas. (FALAR / RECRUTAR): "
            )
            .strip()
            .lower()
        )

        if p2 == "falar":
            print("\nJhon se apresenta diretamente ao Rei.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] O Rei pede uma demonstração. (CANTAR / LIDERAR): "
                )
                .strip()
                .lower()
            )

            if p3 == "cantar":
                print(
                    "\nFINAL 5: Jhon inspira a guarda real com uma canção épica e é nomeado capitão!"
                )
            elif p3 == "liderar":
                print(
                    "\nFINAL 6: Jhon assume a linha de frente e organiza a defesa do castelo!"
                )
            else:
                print(
                    "\nOpção inválida! O Rei achou sua hesitação um sinal de fraqueza."
                )

        elif p2 == "recrutar":
            print("\nJhon tenta motivar os camponeses.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] Como convencer o povo? (DISCURSO / MUSICA): "
                )
                .strip()
                .lower()
            )

            if p3 == "discurso":
                print(
                    "\nFINAL 7: Seu discurso encoraja todos os cidadãos a defenderem o reino!"
                )
            elif p3 == "musica":
                print(
                    "\nFINAL 8: A melodia une os camponeses em um exército imparável!"
                )
            else:
                print(
                    "\nOpção inválida! O povo se dispersou sem entender o comando."
                )

        else:
            print(
                "\nOpção inválida! A multidão se dispersou em pânico antes que Jhon agisse."
            )

    else:
        print(
            "\nOpção inválida! Jhon ficou confuso e foi atacado por um inimigo."
        )


# ==============================================================================
# PERSONAGEM 2: BILLY
# ==============================================================================
elif personagem == "billy":
    print("\nBILLY ELFO COMEÇA SUA HISTÓRIA NO MONTE NEVADO")

    # PERGUNTA NÍVEL 1
    p1 = (
        input(
            "\n[NÍVEL 1] Billy escuta o estrondo na montanha. (MEDITAR / ARCO): "
        )
        .strip()
        .lower()
    )

    if p1 == "meditar":
        print("\nBilly mantém o foco e desce o desfiladeiro.")

        # PERGUNTA NÍVEL 2 (ANINHADA)
        p2 = (
            input(
                "\n[NÍVEL 2] Ele encontra o Templo Congelado. (ENTRAR / RASTREAR): "
            )
            .strip()
            .lower()
        )

        if p2 == "entrar":
            print("\nBilly explora o interior do templo.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] Ele vê um baú antigo. (ABRIR / IGNORAR): "
                )
                .strip()
                .lower()
            )

            if p3 == "abrir":
                print(
                    "\nFINAL 9: Billy encontra um amuleto de gelo que dobra seus poderes!"
                )
            elif p3 == "ignorar":
                print(
                    "\nFINAL 10: Billy evita uma armadilha mortal e segue seguro pelo templo."
                )
            else:
                print("\nOpção inválida! Uma ventania congelante o atinge.")

        elif p2 == "rastrear":
            print("\nBilly segue marcas de passos na neve.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] As pegadas levam a uma caverna. (INVESTIGAR / EMBOSCADA): "
                )
                .strip()
                .lower()
            )

            if p3 == "investigar":
                print(
                    "\nFINAL 11: Ele descobre os planos do exército inimigo em segredo!"
                )
            elif p3 == "emboscada":
                print(
                    "\nFINAL 12: Billy prepara uma armadilha e derrota o patrulheiro inimigo!"
                )
            else:
                print(
                    "\nOpção inválida! O rastro se perdeu na tempestade de neve."
                )

        else:
            print("\nOpção inválida! A tempestade congelante prejudicou Billy.")

    elif p1 == "arco":
        print("\nBilly empunha seu arco e cria uma barreira mágica.")

        # PERGUNTA NÍVEL 2 (ANINHADA)
        p2 = (
            input(
                "\n[NÍVEL 2] Uma figura colide na barreira! (DISPARAR / INTERROGAR): "
            )
            .strip()
            .lower()
        )

        if p2 == "disparar":
            print("\nBilly atira uma flecha de luz.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] O alvo cai atordoado. (APREENDER / LIBERTAR): "
                )
                .strip()
                .lower()
            )

            if p3 == "apreender":
                print(
                    "\nFINAL 13: Billy captura o espião e descobre a localização da base inimiga!"
                )
            elif p3 == "libertar":
                print(
                    "\nFINAL 14: O ser agradece a misericórdia e revela ser um aliado secreto!"
                )
            else:
                print(
                    "\nOpção inválida! A criatura se recuperou e fugiu na névoa."
                )

        elif p2 == "interrogar":
            print("\nBilly exige explicações da sombra.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] A sombra oferece um mapa. (ACEITAR / RECUSAR): "
                )
                .strip()
                .lower()
            )

            if p3 == "aceitar":
                print(
                    "\nFINAL 15: O mapa guia Billy com segurança até o cume da montanha!"
                )
            elif p3 == "recusar":
                print(
                    "\nFINAL 16: Billy confia apenas em seus instintos e acha um novo caminho!"
                )
            else:
                print("\nOpção inválida! A sombra sumiu sem dar respostas.")

        else:
            print(
                "\nOpção inválida! A barreira cedeu devido à falta de foco."
            )

    else:
        print("\nOpção inválida! Billy perdeu a oportunidade de agir.")


# ==============================================================================
# PERSONAGEM 3: ANA (Possui um cenário com 3 opções no Nível 1)
# ==============================================================================
elif personagem == "ana":
    print("\nANA MAGA COMEÇA SUA HISTÓRIA NAS COLINAS SELVAGENS")

    # PERGUNTA NÍVEL 1 (ESTE CENÁRIO TEM 3 OPÇÕES)
    p1 = (
        input(
            "\n[NÍVEL 1] Ana acorda com o estrondo! Qual caminho seguir? (COLINA / MAGIA / RITUAL): "
        )
        .strip()
        .lower()
    )

    if p1 == "colina":
        print("\nAna vai até a Colina das Almas buscar auxílio.")

        # PERGUNTA NÍVEL 2 (ANINHADA)
        p2 = (
            input(
                "\n[NÍVEL 2] Um soldado fantasma aparece! (ACEITAR / RECUSAR): "
            )
            .strip()
            .lower()
        )

        if p2 == "aceitar":
            print("\nAna faz o pacto com o espírito.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] O fantasma pede uma oferenda. (ENERGIA / MANTRA): "
                )
                .strip()
                .lower()
            )

            if p3 == "energia":
                print(
                    "\nFINAL 17: O soldado ganha forma física e vira um guardião eterno de Ana!"
                )
            elif p3 == "mantra":
                print(
                    "\nFINAL 18: O feitiço estabiliza o espírito sem gastar mana de Ana!"
                )
            else:
                print(
                    "\nOpção inválida! O espírito se enfureceu e quebrou o pacto."
                )

        elif p2 == "recusar":
            print("\nAna nega o pacto e tenta dominar o espírito.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] Como subjugar a alma? (CAJADO / ORBE): "
                )
                .strip()
                .lower()
            )

            if p3 == "cajado":
                print(
                    "\nFINAL 19: O cajado absorve a essência do soldado, aumentando o poder de Ana!"
                )
            elif p3 == "orbe":
                print(
                    "\nFINAL 20: O orbe aprisiona o espírito para uso posterior em batalha!"
                )
            else:
                print(
                    "\nOpção inválida! A alma se libertou do controle arcano."
                )

        else:
            print("\nOpção inválida! O espírito desapareceu na névoa.")

    elif p1 == "magia":
        print("\nAna invoca uma legião de almas e vai ao portal sombrio.")

        # PERGUNTA NÍVEL 2 (ANINHADA)
        p2 = (
            input(
                "\n[NÍVEL 2] Monstros saem da fenda! (FECHAR / CANALIZAR): "
            )
            .strip()
            .lower()
        )

        if p2 == "fechar":
            print("\nAna tenta selar o portal.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] Qual encantamento usar? (FOGO / LUZ): "
                )
                .strip()
                .lower()
            )

            if p3 == "fogo":
                print(
                    "\nFINAL 21: As chamas arcanas queimam a fenda e fecham o portal!"
                )
            elif p3 == "luz":
                print(
                    "\nFINAL 22: A luz purificadora bane todas as criaturas sombrias!"
                )
            else:
                print(
                    "\nOpção inválida! O feitiço falhou e a fenda se expandiu."
                )

        elif p2 == "canalizar":
            print("\nAna absorve a energia da fenda.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] Onde armazenar a mana? (CORPO / GEMAS): "
                )
                .strip()
                .lower()
            )

            if p3 == "corpo":
                print(
                    "\nFINAL 23: Ana se torna uma maga suprema com poder ilimitado!"
                )
            elif p3 == "gemas":
                print(
                    "\nFINAL 24: As gemas armazenam poder suficiente para salvar todo o reino!"
                )
            else:
                print(
                    "\nOpção inválida! A sobrecarga de energia causou uma explosão."
                )

        else:
            print("\nOpção inválida! Os monstros do portal se multiplicaram.")

    elif p1 == "ritual":
        print("\nAna realiza um ritual de proteção ao redor da colina.")

        # PERGUNTA NÍVEL 2 (ANINHADA)
        p2 = (
            input(
                "\n[NÍVEL 2] O ritual cria um escudo. (EXPANDIR / FORTALECER): "
            )
            .strip()
            .lower()
        )

        if p2 == "expandir":
            print("\nAna estende o escudo para salvar as vilas próximas.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] Como sustentar a barreira? (ERVAS / CRISTAIS): "
                )
                .strip()
                .lower()
            )

            if p3 == "ervas":
                print(
                    "\nFINAL 25: As ervas mantêm a barreira ativa por semanas!"
                )
            elif p3 == "cristais":
                print(
                    "\nFINAL 26: Os cristais refletem os ataques inimigos com sucesso!"
                )
            else:
                print("\nOpção inválida! A barreira enfraqueceu rapidamente.")

        elif p2 == "fortalecer":
            print("\nAna concentra toda a proteção apenas no seu santuário.")

            # PERGUNTA NÍVEL 3 (ANINHADA)
            p3 = (
                input(
                    "\n[NÍVEL 3] O santuário está seguro. (DESCANSAR / PREPARAR): "
                )
                .strip()
                .lower()
            )

            if p3 == "descansar":
                print(
                    "\nFINAL 27: Ana recupera toda sua energia para a guerra que virá."
                )
            elif p3 == "preparar":
                print(
                    "\nFINAL 28: Ana cria poções e pergaminhos para o combate final."
                )
            else:
                print(
                    "\nOpção inválida! A falta de ação deixou o santuário vulnerável."
                )

        else:
            print(
                "\nOpção inválida! O ritual foi interrompido antes do fim."
            )

    else:
        print("\nOpção inválida! Ana errou a conjuração do feitiço inicial.")

else:
    print("\nPersonagem inválido! Escolha apenas entre JHON, BILLY ou ANA.")

```