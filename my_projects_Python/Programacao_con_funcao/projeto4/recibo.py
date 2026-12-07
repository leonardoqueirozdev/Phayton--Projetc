# Melhorias e recursos incluídos:
# - Cadastro do cliente (nome e endereço) e cálculo de frete (R$ 25,00 padrão; grátis acima de R$ 200,00).
# - Escolha interativa de itens da lista de produtos (combinada com os itens de pedido.csv),
#   aceitando códigos de produto em maiúsculas ou minúsculas.
# - Desafios extras: dias até a Promoção de Ano Novo (01/01), devolução em 30 dias às 21:00,
#   promoção 50% de desconto em cada 2º item do código D083 e cupom de 15% aplicado
#   diretamente em um dos produtos comprados no pedido.

import csv
import os
import random
from datetime import datetime, timedelta

TAXA_IMPOSTO = 0.06
VALOR_FRETE_PADRAO = 25.0
LIMITE_FRETE_GRATIS = 200.0
CODIGO_DESCONTO_50 = "D083"
DESCONTO_CUPOM = 0.15  # 15% de desconto no produto sorteado
NOME_LOJA = "Mercado do Tio João"


def ler_dicionario(nome_arquivo, indice_coluna_chave):
    """Lê um arquivo CSV e retorna um dicionário indexado pela coluna escolhida."""
    dicionario = {}
    with open(nome_arquivo, "rt", encoding="utf-8", newline="") as arquivo:
        leitor = csv.reader(arquivo)
        next(leitor)  # Pula a linha de cabeçalho
        for linha in leitor:
            if len(linha) > 0:
                chave = linha[indice_coluna_chave].strip().upper()
                dicionario[chave] = [campo.strip() for campo in linha]
    return dicionario


def caminho_arquivo(nome_arquivo):
    """Retorna o caminho completo do arquivo na mesma pasta deste script."""
    pasta_atual = os.path.dirname(os.path.abspath(__file__))
    return os.path.join(pasta_atual, nome_arquivo)


def cadastrar_cliente():
    """Solicita e retorna nome e endereço do cliente."""
    nome = input("Nome do cliente: ").strip() or "Cliente não informado"
    endereco = input("Endereço de entrega: ").strip() or "Endereço não informado"
    return nome, endereco


def exibir_catalogo(produtos):
    """Exibe os produtos disponíveis no catálogo para escolha do cliente."""
    print("\n--- Catálogo de Produtos ---")
    for codigo, dados in produtos.items():
        nome_produto = dados[1]
        preco_unitario = float(dados[2])
        print(f"Código: {codigo} | {nome_produto} - R$ {preco_unitario:.2f}")
    print("----------------------------")


def ler_itens_csv(caminho_pedido):
    """Lê os itens iniciais de pedido.csv como lista de tuplas (codigo, quantidade)."""
    itens = []
    with open(caminho_pedido, "rt", encoding="utf-8", newline="") as arquivo:
        leitor = csv.reader(arquivo)
        next(leitor)  # Pula a linha de cabeçalho
        for linha in leitor:
            if len(linha) > 0:
                codigo_produto = linha[0].strip().upper()
                quantidade = int(linha[1].strip())
                itens.append((codigo_produto, quantidade))
    return itens


def escolher_itens_da_lista(produtos, itens_iniciais=None):
    """Permite ao cliente escolher produtos do catálogo e informar quantidades."""
    itens = list(itens_iniciais) if itens_iniciais else []
    exibir_catalogo(produtos)

    while True:
        codigo = input(
            "Digite o código do item para adicionar (ou ENTER para concluir): "
        ).strip().upper()
        if not codigo:
            break

        if codigo not in produtos:
            print(f"Código {codigo} não encontrado na lista.")
            continue

        try:
            quantidade = int(
                input(f"Quantidade de {produtos[codigo][1]}: ").strip()
            )
            if quantidade <= 0:
                print("Digite uma quantidade maior que zero.")
                continue
        except ValueError:
            print("Quantidade inválida. Digite um número inteiro.")
            continue

        itens.append((codigo, quantidade))
        print(f"Adicionado: {quantidade} x {produtos[codigo][1]}")

    return itens


def calcular_frete(subtotal):
    """Retorna 0.0 para compras acima de 200.00 ou 25.0 caso contrário."""
    if subtotal > LIMITE_FRETE_GRATIS:
        return 0.0
    return VALOR_FRETE_PADRAO


def calcular_valor_item(codigo_produto, quantidade, preco_unitario):
    """Aplica 50% de desconto em cada 2º item quando o código for D083."""
    if codigo_produto.upper() == CODIGO_DESCONTO_50 and quantidade >= 2:
        pares_com_desconto = quantidade // 2
        itens_preco_cheio = quantidade - pares_com_desconto
        return (itens_preco_cheio * preco_unitario) + (
            pares_com_desconto * preco_unitario * 0.5
        )
    return quantidade * preco_unitario


def processar_itens(itens, produtos):
    """
    Processa a lista de itens (codigo, quantidade), imprime com R$ e retorna:
    (total_itens, subtotal_bruto, itens_processados)
    """
    total_itens = 0
    subtotal_bruto = 0.0
    itens_processados = []

    for codigo_produto, quantidade in itens:
        codigo_normalizado = codigo_produto.strip().upper()
        item_catalogo = produtos[codigo_normalizado]
        nome_produto = item_catalogo[1]
        preco_unitario = float(item_catalogo[2])

        valor_item = calcular_valor_item(
            codigo_normalizado, quantidade, preco_unitario
        )
        total_itens += quantidade
        subtotal_bruto += valor_item
        itens_processados.append(
            {
                "codigo": codigo_normalizado,
                "nome": nome_produto,
                "quantidade": quantidade,
                "preco_unitario": preco_unitario,
                "valor_item": valor_item,
            }
        )

        if codigo_normalizado == CODIGO_DESCONTO_50 and quantidade >= 2:
            print(
                f"{nome_produto}: {quantidade} x R$ {preco_unitario:.2f} = R$ {valor_item:.2f} "
                f"(desconto 50% D083 aplicado)"
            )
        else:
            print(
                f"{nome_produto}: {quantidade} x R$ {preco_unitario:.2f} = R$ {valor_item:.2f}"
            )

    return total_itens, subtotal_bruto, itens_processados


def aplicar_cupom_produto(itens_processados):
    """
    Sorteia um item comprado e aplica 15% de desconto no valor daquele item.
    Retorna (descricao_cupom, valor_desconto).
    """
    if not itens_processados:
        return None, 0.0

    item_sorteado = random.choice(itens_processados)
    valor_desconto = item_sorteado["valor_item"] * DESCONTO_CUPOM
    descricao = (
        f"Cupom aplicado: 15% OFF em {item_sorteado['nome']} "
        f"(-R$ {valor_desconto:.2f})"
    )
    return descricao, valor_desconto


def calcular_dias_para_ano_novo(data_atual):
    """Calcula quantos dias faltam para o próximo 1º de janeiro."""
    proximo_ano_novo = datetime(data_atual.year + 1, 1, 1)
    return (proximo_ano_novo.date() - data_atual.date()).days


def calcular_limite_devolucao(data_atual):
    """Retorna exatamente 30 dias após a compra, às 21:00."""
    limite = data_atual + timedelta(days=30)
    return limite.replace(hour=21, minute=0, second=0, microsecond=0)


def main():
    try:
        produtos = ler_dicionario(caminho_arquivo("produtos.csv"), 0)
        nome_cliente, endereco_entrega = cadastrar_cliente()

        # Carrega itens de pedido.csv e permite adicionar itens da lista
        itens_csv = ler_itens_csv(caminho_arquivo("pedido.csv"))
        itens_finais = escolher_itens_da_lista(produtos, itens_csv)

        print()
        print(NOME_LOJA)
        print(f"Cliente: {nome_cliente}")
        print(f"Endereço: {endereco_entrega}")

        total_itens, subtotal_bruto, itens_processados = processar_itens(
            itens_finais, produtos
        )

        descricao_cupom, desconto_cupom = aplicar_cupom_produto(itens_processados)
        subtotal_com_cupom = max(0.0, subtotal_bruto - desconto_cupom)

        imposto = subtotal_com_cupom * TAXA_IMPOSTO
        frete = calcular_frete(subtotal_com_cupom)
        total = subtotal_com_cupom + imposto + frete
        agora = datetime.now()

        print(f"Número de itens: {total_itens}")
        print(f"Subtotal: R$ {subtotal_bruto:.2f}")
        if descricao_cupom:
            print(descricao_cupom)
            print(f"Desconto do cupom: -R$ {desconto_cupom:.2f}")
            print(f"Subtotal com cupom: R$ {subtotal_com_cupom:.2f}")
        print(f"Imposto sobre vendas: R$ {imposto:.2f}")
        print(f"Frete: R$ {frete:.2f}")
        print(f"Total: R$ {total:.2f}")
        print(f"Obrigado por comprar no {NOME_LOJA}.")
        print(agora.strftime("%d/%m/%Y %H:%M:%S"))

        # Desafios adicionais no rodapé do recibo
        dias_ano_novo = calcular_dias_para_ano_novo(agora)
        limite_devolucao = calcular_limite_devolucao(agora)
        print(f"Dias até a Promoção de Ano Novo (01/01): {dias_ano_novo}")
        print(
            f"Data limite para devolução: {limite_devolucao.strftime('%d/%m/%Y às %H:%M')}"
        )

    except FileNotFoundError as erro:
        print("Error: missing file")
        print(erro)
    except KeyError as erro:
        print("Error: unknown product ID in the request.csv file")
        print(erro)
    except PermissionError as erro:
        print("Error: permission denied")
        print(erro)
    except ValueError as erro:
        print("Error: invalid numeric value in CSV")
        print(erro)


if __name__ == "__main__":
    main()