"""
Autor: Leonardo Gomes

Objetivo: Converta graus de Fahrenheit em Celsius.
"""

graus_f = float(input("Qual é a temperatura em Fahrenheit? "))
graus_c = (graus_f - 32) * 5/9
print(f"A temperatura em Celsius é {graus_c:.1f} graus.")
