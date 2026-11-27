import csv
import os
from datetime import datetime

TAXA_IMPOSTO = 0.06  
VALOR_FRETE_PADRAO = 25.0
LIMITE_FRETE_GRATIS = 200.0


def ler_dicionario(nome_arquivo, indice_coluna_chave):
    """Lê um arquivo CSV e retorna um dicionário indexado pela coluna escolhida."""
    dicionario = {}
    with open(nome_arquivo, "rt", encoding="utf-8", newline="") as arquivo:
        leitor = csv.reader(arquivo)
        next(leitor)  # Pula a linha de cabeçalho
        for linha in leitor:
            if len(linha) > 0:
                chave = linha[indice_coluna_chave]
                dicionario[chave] = linha
    return dicionario


def caminho_arquivo(nome_arquivo):
    """Retorna o caminho completo do arquivo na mesma pasta deste script."""
    pasta_atual = os.path.dirname(os.path.abspath(__file__))
    return os.path.join(pasta_atual, nome_arquivo)


def calcular_frete(subtotal):
    """Retorna 0.0 para compras acima de R$ 200,00 ou 25.0 caso contrário."""
    if subtotal > LIMITE_FRETE_GRATIS:
        return 0.0
    return VALOR_FRETE_PADRAO


def processar_pedido(caminho_pedido, produtos):
    """Lê o arquivo de pedido, imprime os itens e retorna (total_itens, subtotal)."""
    total_itens = 0
    subtotal = 0.0

    with open(caminho_pedido, "rt", encoding="utf-8", newline="") as arquivo:
        leitor = csv.reader(arquivo)
        next(leitor)  # Pula a linha de cabeçalho

        for linha in leitor:
            if len(linha) > 0:
                codigo_produto = linha[0]
                quantidade = int(linha[1])

                # Se o código não existir em produtos, levanta KeyError
                item_catalogo = produtos[codigo_produto]
                nome_produto = item_catalogo[1]
                preco_unitario = float(item_catalogo[2])

                valor_item = quantidade * preco_unitario
                total_itens += quantidade
                subtotal += valor_item

                print(f"{nome_produto}: {quantidade} x R$ {preco_unitario:.2f} = R$ {valor_item:.2f}")

    return total_itens, subtotal


def main():
    os.system("cls" if os.name == "nt" else "clear")
    nome_loja = "Mercado do Tio João"

    try:
        produtos = ler_dicionario(caminho_arquivo("produtos.csv"), 0)

        nome_cliente = input("Nome do comprador: ").strip() or "Cliente não informado"
        endereco_entrega = input("Endereço de entrega: ").strip() or "Endereço não informado"

        agora = datetime.now()
        numero_pedido = agora.strftime("PED-%Y%m%d-%H%M%S")

        print()
        print("=" * 42)
        print(nome_loja)
        print(f"Pedido: {numero_pedido}")
        print(f"Cliente: {nome_cliente}")
        print(f"Endereço de entrega: {endereco_entrega}")
        print("-" * 42)

        total_itens, subtotal = processar_pedido(caminho_arquivo("pedido.csv"), produtos)
        imposto = subtotal * TAXA_IMPOSTO
        frete = calcular_frete(subtotal)
        total = subtotal + imposto + frete

        print("-" * 42)
        print(f"Quantidade de itens: {total_itens}")
        print(f"Subtotal: R$ {subtotal:.2f}")
        print(f"Imposto: R$ {imposto:.2f}")
        print(f"Frete: {'Grátis (R$ 0.00)' if frete == 0 else f'R$ {frete:.2f}'}")
        print(f"Total: R$ {total:.2f}")
        print("=" * 42)
        print(f"Obrigado por comprar na {nome_loja}.")
        print(agora.strftime("%d/%m/%Y %H:%M:%S"))

    except FileNotFoundError as erro:
        print("Erro: arquivo não encontrado.")
        print(erro)
    except KeyError as erro:
        print(f"Erro: código de produto inexistente no catálogo -> {erro}")
    except PermissionError as erro:
        print("Erro: sem permissão para acessar o arquivo.")
        print(erro)
    except ValueError as erro:
        print("Erro: valor numérico inválido no pedido ou catálogo.")
        print(erro)


if __name__ == "__main__":
    main()