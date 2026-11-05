
"""
Autor: Leonardo Queiroz Bastos Gomes

Objetivo: Adivinhação de Palavras.
"""

import random


# Criei uma introdução ao jogo

print("*************************************")
print("Bem-Vindo ao Adivinhação de Palavras")
print("*************************************")
print()


palavra = ["jeremias", "helaman", "moroni"]
palavra_secreta = random.choice(palavra).lower()


dica = "_ " * len(palavra_secreta)
print(f"Sua dica é: {dica}")

tentativas = 1
palpite = input("Qual é o seu palpite? ").lower()

while palpite != palavra_secreta:
    if len(palpite) != len(palavra_secreta):
        print("Desculpe, o palpite precisa ter o mesmo número de letras que a palavra secreta.")
    else:
        letras_restantes = list(palavra_secreta)
        resultado = ["_ "] * len(palavra_secreta)

        for i in range(len(palavra_secreta)):
            if palpite[i] == palavra_secreta[i]:
                resultado[i] = palpite[i].upper() + " "
                letras_restantes[i] = None 

        for i in range(len(palavra_secreta)):
            if resultado[i] == "_ ": 
                if palpite[i] in letras_restantes and palpite[i] is not None:
                    resultado[i] = palpite[i].lower() + " "
                    letras_restantes[letras_restantes.index(palpite[i])] = None

        dica_2 = "".join(resultado)
        print(f"Sua dica é: {dica_2}")  

    tentativas += 1  
    palpite = input("Qual é o seu palpite? ").lower() 

print("\nParabéns! Você adivinhou!")
print(f"Você precisou de {tentativas} palpites.")