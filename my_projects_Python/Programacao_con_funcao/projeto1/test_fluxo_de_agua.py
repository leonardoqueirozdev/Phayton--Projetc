from pytest import approx
import pytest
from fluxo_de_agua import (
    calc_altura_coluna_agua,
    calc_pressao_pela_altura,
    calc_perda_pressao_tubo,
    calc_perda_pressao_conexoes,
    calc_num_reynolds,
    calc_perda_pressao_reducao_tubo
)

def test_calc_altura_coluna_agua():
    # Testa a função com diferentes alturas de torre e tanque
    assert calc_altura_coluna_agua(0.0, 0.0) == approx(0.0)
    assert calc_altura_coluna_agua(0.0, 10.0) == approx(7.5)
    assert calc_altura_coluna_agua(5.0, 4.0) == approx(8.0)


def test_calc_pressao_pela_altura():
    # Testa a conversão da altura da coluna d'água em pressão (kPa)
    assert calc_pressao_pela_altura(0.0) == approx(0.0)
    assert calc_pressao_pela_altura(10.0) == approx(97.89, abs=0.1)


def test_calc_perda_pressao_tubo():
    # Testa o cálculo de perda de pressão no tubo reto
    perda = calc_perda_pressao_tubo(0.28687, 100, 0.013, 1.65)
    assert perda < 0


def test_calc_perda_pressao_conexoes():
    # Testa a perda de pressão gerada por conexões/ângulos de 90°
    assert calc_perda_pressao_conexoes(1.75, 5) == approx(-0.306, abs=0.001)


def test_calc_num_reynolds():
    # Testa o cálculo do Número de Reynolds
    reynolds = calc_num_reynolds(0.28687, 1.65)
    assert reynolds > 0


def test_calc_perda_pressao_reducao_tubo():
    # Testa a perda de pressão devido à redução do diâmetro do tubo
    reynolds = calc_num_reynolds(0.28687, 1.65)
    perda_reducao = calc_perda_pressao_reducao_tubo(0.28687, 1.65, reynolds, 0.048692)
    assert perda_reducao < 0


if __name__ == "__main__":
    pytest.main(["-v", "--tb=line", "-rN"])

