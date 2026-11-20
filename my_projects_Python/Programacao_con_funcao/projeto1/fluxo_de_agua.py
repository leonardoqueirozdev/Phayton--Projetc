"""
Autor: Leonardo Gomes
Objetivo: Projeto: Pressão da Água

"""

# Constantes dos tubos e da água
PVC_SCHED80_DIAMETRO_INTERNO = 0.28687   # (metros)  11.294 polegadas
PVC_SCHED80_FATOR_ATRITO = 0.013         # (sem unidade)
VELOCIDADE_ABASTECIMENTO = 1.65          # (metros / segundo)
HDPE_SDR11_DIAMETRO_INTERNO = 0.048692   # (metros)  1.917 polegadas
HDPE_SDR11_FATOR_ATRITO = 0.018          # (sem unidade)
VELOCIDADE_RESIDENCIAL = 1.75            # (metros / segundo)

ACELERACAO_DA_GRAVIDADE_TERRA = 9.8066500
DENSIDADE_AGUA = 998.2000000
VISCOSIDADE_DINAMICA_AGUA = 0.0010016


def main():
    altura_torre = float(input("Altura da torre de água (metros): "))
    altura_tanque = float(input("Altura das paredes do tanque de água (metros): "))
    comprimento1 = float(input("Comprimento do tubo de abastecimento, do tanque até o terreno (metros): "))
    quantidade_angulos = int(input("Número de ângulos de 90° no tubo de abastecimento: "))
    comprimento2 = float(input("Comprimento do tubo do abastecimento até a casa (metros): "))

    altura_agua = calc_altura_coluna_agua(altura_torre, altura_tanque)
    pressao = calc_pressao_pela_altura(altura_agua)

    diametro = PVC_SCHED80_DIAMETRO_INTERNO
    atrito = PVC_SCHED80_FATOR_ATRITO
    velocidade = VELOCIDADE_ABASTECIMENTO

    reynolds = calc_num_reynolds(diametro, velocidade)
    perda = calc_perda_pressao_tubo(diametro, comprimento1, atrito, velocidade)
    pressao += perda

    perda = calc_perda_pressao_conexoes(velocidade, quantidade_angulos)
    pressao += perda

    perda = calc_perda_pressao_reducao_tubo(diametro, velocidade, reynolds, HDPE_SDR11_DIAMETRO_INTERNO)
    pressao += perda

    diametro = HDPE_SDR11_DIAMETRO_INTERNO
    atrito = HDPE_SDR11_FATOR_ATRITO
    velocidade = VELOCIDADE_RESIDENCIAL

    perda = calc_perda_pressao_tubo(diametro, comprimento2, atrito, velocidade)
    pressao += perda

    pressao_mca = converter_kpa_para_mca(pressao)
    print(f"Pressão na casa: {pressao:.1f} quilopascal")
    print(f"Pressão na casa: {pressao_mca:.2f} MCA")


def calc_altura_coluna_agua(altura_torre, altura_tanque):
    return altura_torre + 3 * altura_tanque / 4


def calc_pressao_pela_altura(altura):
    return (DENSIDADE_AGUA * ACELERACAO_DA_GRAVIDADE_TERRA * altura) / 1000


def calc_perda_pressao_tubo(diametro_tubo, comprimento_tubo, fator_atrito, velocidade_fluido):
    numerador = -fator_atrito * comprimento_tubo * DENSIDADE_AGUA * velocidade_fluido ** 2
    denominador = 2000 * diametro_tubo
    return numerador / denominador


def calc_perda_pressao_conexoes(velocidade_fluido, quantidade_conexoes):
    return -0.04 * DENSIDADE_AGUA * velocidade_fluido ** 2 * quantidade_conexoes / 2000


def calc_num_reynolds(diametro_hidraulico, velocidade_fluido):
    return (DENSIDADE_AGUA * velocidade_fluido * diametro_hidraulico) / VISCOSIDADE_DINAMICA_AGUA


def calc_perda_pressao_reducao_tubo(diametro_maior, velocidade_fluido, calc_num_reynolds, diametro_menor):
    k = (0.1 + 50 / calc_num_reynolds) * ((diametro_maior / diametro_menor) ** 4 - 1)
    return -k * DENSIDADE_AGUA * velocidade_fluido ** 2 / 2000


def converter_kpa_para_mca(pressao_kpa):
    return (pressao_kpa * 1000) / (DENSIDADE_AGUA * ACELERACAO_DA_GRAVIDADE_TERRA)


if __name__ == "__main__":
    main()

from pytest import approx
import pytest
from fluxo_de_agua import (
    calc_altura_coluna_agua,
    calc_pressao_pela_altura,
    calc_perda_pressao_tubo,
    calc_perda_pressao_conexoes,
    calc_num_reynolds,
    calc_perda_pressao_reducao_tubo,
    converter_kpa_para_mca,
)


def test_calc_altura_coluna_agua():
    assert calc_altura_coluna_agua(0, 3) == approx(2.25, abs=0.001)
    assert calc_altura_coluna_agua(3.6, 1.8) == approx(4.95, abs=0.001)


def test_calc_pressao_pela_altura():
    assert calc_pressao_pela_altura(0) == approx(0.0, abs=0.001)
    assert calc_pressao_pela_altura(48.8345) == approx(478.0, abs=1.0)


def test_calc_perda_pressao_tubo():
    assert calc_perda_pressao_tubo(0.28687, 100.0, 0.013, 1.65) == approx(-6.156, abs=0.001)


def test_calc_perda_pressao_conexoes():
    assert calc_perda_pressao_conexoes(0.0, 3) == approx(0.000, abs=0.001)
    assert calc_perda_pressao_conexoes(1.65, 0) == approx(0.000, abs=0.001)
    assert calc_perda_pressao_conexoes(1.65, 2) == approx(-0.109, abs=0.001)
    assert calc_perda_pressao_conexoes(1.75, 2) == approx(-0.122, abs=0.001)
    assert calc_perda_pressao_conexoes(1.75, 5) == approx(-0.306, abs=0.001)


def test_calc_num_reynolds():
    assert calc_num_reynolds(0.048692, 0.0) == approx(0, abs=1)
    assert calc_num_reynolds(0.048692, 1.65) == approx(80069, abs=1)
    assert calc_num_reynolds(0.048692, 1.75) == approx(84922, abs=1)
    assert calc_num_reynolds(0.28687, 1.65) == approx(471729, abs=1)
    assert calc_num_reynolds(0.28687, 1.75) == approx(500318, abs=1)


def test_calc_perda_pressao_reducao_tubo():
    assert calc_perda_pressao_reducao_tubo(0.28687, 0.0, 1, 0.048692) == approx(0.000, abs=0.001)
    assert calc_perda_pressao_reducao_tubo(0.28687, 1.65, 471729, 0.048692) == approx(-163.744, abs=0.001)
    assert calc_perda_pressao_reducao_tubo(0.28687, 1.75, 500318, 0.048692) == approx(-184.182, abs=0.001)


def test_converter_kpa_para_mca():
    assert converter_kpa_para_mca(0.0) == approx(0.0, abs=0.001)
    assert converter_kpa_para_mca(9.78998) == approx(1.0, abs=0.01)
    assert converter_kpa_para_mca(158.7) == approx(16.21, abs=0.05)


if __name__ == "__main__":
    pytest.main(["-v", "--tb=line", "-rN", __file__])