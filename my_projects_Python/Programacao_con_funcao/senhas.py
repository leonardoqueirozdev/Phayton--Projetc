"""
Autor: Leonardo Queiroz Bastos Gomes
Objetivo: Projeto: Força da Senha 
"""

import os
import math

DIRETORIO_SCRIPT = os.path.dirname(os.path.abspath(__file__))
ARQUIVO_DICIONARIO = os.path.join(DIRETORIO_SCRIPT, "dicionario.txt")
ARQUIVO_COMUNS = os.path.join(DIRETORIO_SCRIPT, "senhas_mais_comuns.txt")

MINUSCULAS = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z"]
MAIUSCULAS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"]
DIGITOS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]
ESPECIAIS = ["!", "@", "#", "$", "%", "^", "&", "*", "(", ")", "-", "_", "=", "+", "[", "]", "{", "}", "|", ";", ":", '"', '"', ",", ".", "<", ">", "?", "/", "`", "~"]


def procurar_palavra(palavra, nome_do_arquivo, maiusculas_e_minusculas=False):
    """Critério 3: Verifica se a palavra existe no arquivo de texto especificado."""
    with open(nome_do_arquivo, "r", encoding="utf-8") as arquivo:
        for linha in arquivo:
            linha_limpa = linha.strip()
            if not maiusculas_e_minusculas:
                if palavra.lower() == linha_limpa.lower():
                    return True
            else:
                if palavra == linha_limpa:
                    return True
    return False

def palavra_tem_caractere(palavra, lista_caracteres):
    for caractere in palavra:
        if caractere in lista_caracteres:
            return True
    return False

def calcular_complexidade(palavra):
    pontos = 0
    if palavra_tem_caractere(palavra, MINUSCULAS):
        pontos += 1
    if palavra_tem_caractere(palavra, MAIUSCULAS):
        pontos += 1
    if palavra_tem_caractere(palavra, DIGITOS):
        pontos += 1
    if palavra_tem_caractere(palavra, ESPECIAIS):
        pontos += 1
    return pontos

def validar_senha(senha, comprimento_min=10, comprimento_forte=16):
    """Critério 2, 6, 7, 8, 9, 10: Aplica regras de segurança, imprime mensagens e retorna força (0 a 5)."""
    
    if procurar_palavra(senha, ARQUIVO_DICIONARIO, False):
        print("A senha está no dicionário e não é segura.")
        return 0
        
    if procurar_palavra(senha, ARQUIVO_COMUNS, True):
        print("A senha é comumente usada e não é segura.")
        return 0
        
    if len(senha) < comprimento_min:
        print("A senha é muito curta e não é segura.")
        return 1
        
    if len(senha) > 15:
        print("A senha é longa, o comprimento supera a complexidade e é uma boa senha.")
        return 5
        
    complexidade = calcular_complexidade(senha)
    forca = 1 + complexidade
    print(f"A força da senha é {forca} (baseada na complexidade de tipos de caracteres).")
    return forca

def main():
    """Critério 1: Fornece o loop de entrada do usuário até digitar 'q' ou 'Q'."""
    print("=== Bem-vindo ao Verificador de Força de Senha ===")
    while True:
        senha = input("\nDigite uma senha para testar a sua força (ou 'q' para sair): ")
        
        if senha.lower() == 'q':
            print("A sair do programa. Até logo!")
            break
            
        validar_senha(senha)

if __name__ == "__main__":
    main()
