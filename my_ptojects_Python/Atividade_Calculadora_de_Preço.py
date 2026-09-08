"""
Autor: Leonardo Gomes

Objetivo: Projeto: Calculadora de Preço de Refeições.
"""


preço_da_refeição_criança=float(input(f'Qual é o preço da refeição de uma criança?'))
print(preço_da_refeição_criança)

preço_da_refeição_adulto=float(input(f'Qual é o preço da refeição de um adulto?'))
print(preço_da_refeição_adulto)

quantidades_crianças=int(input(f'Há quantas crianças?'))
print(quantidades_crianças)

quantidades_adultos=int(input(f'Há quantos adultos?'))
print(quantidades_adultos)

Subtotal_Crianças= preço_da_refeição_criança * quantidades_crianças
print (Subtotal_Crianças)

Subtotal_Adultos= preço_da_refeição_adulto * quantidades_adultos
print (Subtotal_Adultos)

Subtotal=(Subtotal_Adultos+Subtotal_Crianças)
print(f"valor R${Subtotal:.2f}")

Taxa_de_imposto=float(input(f'Qual valor do imposto?'))                       
print(f"valor {Taxa_de_imposto:.2f}%")

imposto=(Subtotal * (Taxa_de_imposto)/100)
print(f"valor R${imposto:.2f}")

Valor_total=(Subtotal + imposto)
print(f"valor R${Valor_total:.2f}")

Valor_de_pagamento=float(input('Qual é o valor do pagamento?'))
valor_troco=((Valor_de_pagamento) - (Valor_total))
print(f"valor R${valor_troco:.2f}")