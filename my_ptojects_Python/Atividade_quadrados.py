
"""
Autor: Leonardo Gomes

Objetivo: Áreas de formas
"""

import math

lado = float(input("Qual é o comprimento de um lado do quadrado? "))
area = lado ** 2
print(f"A área do quadrado é: {area}")

comprimento = float(input("Qual é o comprimento do retângulo? "))
largura = float(input("Qual é a largura do retângulo? "))
area = comprimento * largura
print(f"A área do retângulo é: {area}")

raio = float(input("Qual é o raio do círculo? "))
print(f"A área do círculo é: {area}")

lado = float(input("Qual é o comprimento de um lado do quadrado (em cm)? "))
area = lado ** 2

print(f"A área do quadrado é: {area} cm^2")

print(f"A área do quadrado é: {area / 10000} m^2")

comprimento = float(input("Qual é o comprimento do retângulo (em cm)? "))
largura = float(input("Qual é a largura do retângulo (em cm)? "))
area = comprimento * largura
print(f"A área do retângulo é: {area} cm^2")
print(f"A área do retângulo é: {area / 10000} m^2")


