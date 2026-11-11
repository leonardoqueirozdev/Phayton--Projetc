from endereco import extrair_cidade, extrair_estado, extrair_cep


import pytest 

def test_extrair_cidade():

    endereco = "AV.Centenario, 2200, Mangueirão, Belém- PA, 66640698" 
    assert extrair_cidade(endereco) == "Belém"

def test_extrair_estado():

    endereco = "AV.Centenario, 2200, Mangueirão, Belém- PA, 66640-698" 
    assert extrair_estado(endereco) == "PA"

def test_extrair_cep():

    endereco = "AV.Centenario, 2200, Mangueirão, Belém- PA, 66640-698" 
    assert extrair_cep(endereco) == "66640-698"

pytest.main(["-v", "--tb=line","-rN", __file__])
