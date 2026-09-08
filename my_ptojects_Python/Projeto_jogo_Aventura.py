"""
Autor: Leonardo Gomes

Objetivo: Projeto: Jogo Aventura.

"""


Verde= "\033[32m"
Negrito= "\033[1m"
Reset='\033[m'


print (Negrito + Verde + "============================="+ Reset)
print (Negrito + Verde + "           O DIA D           "+ Reset)
print (Negrito + Verde + "============================="+ Reset)


usuario_cadastrado = input ("Crie seu nome de usuário: ")
codigo_cadastrado = input ("Crie seu código de acesso: ")

print("\n--- TENTATIVA DE ENTRADA ---")

# 2. Login
usuario_login = input ("Digite seu usuário: ")
codigo_login = input ("Digite seu código: ")

# 3. Verificação
if usuario_login == usuario_cadastrado and codigo_login == codigo_cadastrado:
    print("Acesso liberado! Bem-vindo ao prédio.")
else:
    print("Dados incorretos. Acesso negado!")
    exit()


Verde= "\033[32m"
Negrito= "\033[1m"
Reset='\033[m'

print (Negrito + Verde + "======================================================================================================="+ Reset)
print (Negrito + Verde + "EM UM MUNDO REPLETO DE DESAFIOS E CONFLINETOS O MUNDO ESTAR CORENDO UM GRADE PERIGO\n"
                         "JOVENS GUERREIOS ESTÃO SE REUNIANDO PARA COMBATER O MAL QUE AMEAÇA DESTRUIR TODO MUNDO\n"
                         "E COM TANTA APARIÇÕES DE SERES DE OUTROS MUNDOS 3 JOVENS GUERREIOS ESTÃO PRONTOS PARA SALVADR O MUNDO\n"
                         "A HSTORIA COMEÇA AQUI\n"
" "+ Reset)
print (Negrito + Verde + "========================================================================================================="+ Reset)

personagem=input('ESCOLHA SEU PERSONAGEM  (JHON / BILLY / ANA):').lower()

if personagem == "jhon":
    print("JHON GUERREIRO BARDO COMEÇA SUA HISTORIA NO VALE DOS HUMANOS")
    
    # Jhon Capitulo 1
    print(Negrito + "\n--- CAPÍTULO 1: JHON NO VALE DOS HUMANOS ---" + Reset)
    print("Jhon Guerreiro Bardo que sonha em ser um Musico famoso")
    print("Quando ainda estava em sua casa dormindo, acorda com um grande estrondo!!!!!!")

    # Opção em palavras, convertida para minúsculas para aceitar qualquer formato
    john_escolha = input("\nESCOLHA SUA OPÇÃO (ESPADA / VILA): ").lower()

    if john_escolha == "espada":
        print("\nJhon se assusta e pega sua espada para entrar em confronto.")
    elif john_escolha == "vila":
        print("Jhon se levanta e vai para a vila dos Humanos para saber do Rei o que está acontecendo.")
    else:
        print("Jhon ficou confuso e não sabe o que fazer, logo foi atacado por um Orc que de repente drenou sua vida.")




elif personagem == "billy":
    print("BILLY ELFO COMEÇA SUA HISTORIA NO MONTE NEVADO")

    # Billy Capitulo 1

    print (Negrito + "\n--- CAPÍTULO 1: BILLY NO MONTE NEVADO ---" + Reset)
    print ("Billy Elfo, lider dos Elfos do Monte Nevado medita na monanha de HORN")
    print ("Em meio a meditação e em profunda art magica, se desperta com um grande estrondo!!!!!!")

    Billy_escolha= input("\nESCOLHA SUA OPÇÃO (MEDITA OU ARCO):" ).lower()

    if Billy_escolha ==  "medita" :
        print("\n Billy como sempre pronto pega sua espada e arco e dece o desfiladeiro da montanha .")
    elif Billy_escolha == "arco" :
        print("Billy derrepente criar um campo magico elfico e fica de olho no movimento da montanha .")
    else:
        print("Billy ficou confuso e nao sobre que fazer logo foi atacado por um Orc que derrenpente drenou sua vida.")



elif personagem  == "ana":
    print("ANA MAGA COMEÇA SUA HISTORIA NAS COLINAS SELVAGENS")

    # Ana Capitulo 1


    print (Negrito + "\n--- CAPÍTULO 1: ANA NA COLINA SELVAGEM ---" + Reset)
    print ("Ana Maga, Se encontra na colina selvagem, criando mias uma magia secreta")
    print ("Quando estava criando uma magica nova , se despertou com um grande estrondo!!!!!!")

    Ana_escolha= input("\nESCOLHA SUA OPÇÃO (COLINA OU MAGIA ):" ).lower()

    if Ana_escolha ==  "colina" :
        print("\n Ana logo cria uma campo magico e vai na Colina das Almas buscar um saldado fantasma .")
    elif Ana_escolha == "magia" :
        print("Ana desce com uma legião de almas fantasmas  famintas pra destruição .")
    else:
        print("Ana ficou confuso e nao sobre que fazer logo foi atacado por um Orc que derrenpente drenou sua vida.")
else:
    print("\nPersonagem inválido! Escolha apenas entre JHON, BILLY ou ANA.")




















