from datetime import datetime
import math

"""
Projeto: Projeto volume de Pneu
Author: Leonardo Gomes
Curso: Programação em Python
"""

# Obtém a data atual no formato YYYY-MM-DD
hoje = datetime.now().strftime("%Y-%m-%d")

usuario_cadastrado = input("Crie seu nome de usuário: ") 
codigo_cadastrado = input("Crie sua senha (pode usar letras e números): ")

acesso = False

while not acesso:
    print("\n--- TENTATIVA DE ENTRADA ---")
    usuario_login = input("Digite seu usuário: ")
    tentativa_codigo = input("Digite sua senha: ")
    
    if usuario_login == usuario_cadastrado and tentativa_codigo == codigo_cadastrado:
        print("\nAcesso liberado! Bem-vindo ao sistema de Pneus.")
        acesso = True
    else:
        print("\nUsuário ou senha incorretos. Tente novamente.")


catalogo_pneus = [
    {"largura": 175, "perfil": 65, "diametro": 14, "descricao": "175/65 R14 - Popular/Compacto", "preco": 280.00},
    {"largura": 185, "perfil": 65, "diametro": 15, "descricao": "185/65 R15 - Sedan/Hatch", "preco": 340.00},
    {"largura": 195, "perfil": 65, "diametro": 15, "descricao": "195/65 R15 - Médio/Conforto", "preco": 390.00},
    {"largura": 205, "perfil": 55, "diametro": 16, "descricao": "205/55 R16 - Premium", "preco": 450.00},
    {"largura": 215, "perfil": 65, "diametro": 16, "descricao": "215/65 R16 - SUV/Pickup", "preco": 520.00}
]

continuar_comprando = "s"

while continuar_comprando.lower() == "s":
    print("\n--- CATÁLOGO DE PNEUS DISPONÍVEIS ---")
    for pneu in catalogo_pneus:
        print(f"Largura: {pneu['largura']} / Perfil: {pneu['perfil']} R{pneu['diametro']} - R$ {pneu['preco']:.2f}")

    largura_escolhida = int(input("\nDigite o número/medida da largura do pneu desejado (ex: 175, 185, 195): "))

    pneu_selecionado = None
    for pneu in catalogo_pneus:
        if pneu['largura'] == largura_escolhida:
            pneu_selecionado = pneu
            break

    if pneu_selecionado:
        quantidade = int(input(f"Quantas unidades do pneu {pneu_selecionado['descricao']} você deseja? "))
        
        largura = pneu_selecionado['largura']
        perfil = pneu_selecionado['perfil']
        diametro = pneu_selecionado['diametro']
        preco_unitario = pneu_selecionado['preco']
        preco_total = preco_unitario * quantidade
        
        # Cálculo do volume aproximado do pneu (fórmula com math.pi)
        volume = (math.pi * largura**2 * perfil * (largura * perfil + 2540 * diametro)) / 1000000000
        
        # Arredondando o volume para duas casas decimais
        volume_arredondado = round(volume, 2)
        
        print(f"\n--- DETALHES DA COMPRA ---")
        print(f"Pneu: {pneu_selecionado['descricao']}")
        print(f"Quantidade: {quantidade} unidade(s)")
        print(f"Preço Total: R$ {preco_total:.2f}")
        print(f"Volume aproximado: {volume_arredondado} litros")
        print(f"Data: {hoje}")
        
        # Gravando no arquivo volumes.txt exatamente no formato: Data, Largura, Perfil, Diâmetro, Volume
        with open("volumes.txt", "a", encoding="utf-8") as arquivo:
            arquivo.write(f"{hoje}, {largura}, {perfil}, {diametro}, {volume_arredondado}\n")
        
        print("\nRegistro salvo com sucesso no arquivo 'volumes.txt'!")
    else:
        print("\nPneu não encontrado no catálogo.")
    
    continuar_comprando = input("\nDeseja adicionar outro tipo de pneu ao pedido? (s/n): ")

print("\nObrigado por utilizar o sistema de Pneus! Volte sempre.")