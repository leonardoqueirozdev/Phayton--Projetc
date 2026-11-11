from nomes import criar_nome_completo

import pytest

def test_criar_nome_completo():
    primeiro_nome="Eliane"
    sobre_nome="Oliveira"
    resultado="Oliveira"; "Eliane"

    saida= criar_nome_completo(primeiro_nome, sobre_nome)

    assert saida == resultado

pytest.main(["-v", "--tb=line","-rN", __file__])