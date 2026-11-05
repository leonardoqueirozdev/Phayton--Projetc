from math import pi

def main():
    
    nome_lata:"#1 piquenino"

    raio= 6.83
    altura= 10.16

    print("iniciar o programa")
   
    
    
    
    eficencia= calcular_eficiencia(volume, area)
    print(f'Eficiencia da lata f{eficencia} = {area}')
    
    nome_lata:" #1 Grande"
    raio= 11.81
    altura= 11.91


def calcular_volume(p_raio , p_altura):
    print("calcular volume")
    volume = pi * p_raio ** 2 * p_altura
    return volume

def calcular_superfice():
    print("calcular superfice")
    are= 2* pi * p_area ** 2* (p_raio + p_altura) 
    return are

def calcular_eficiencia(volume, area):
    print("calcular eficiencia")
    eficiencia= volume / area
    return eficiencia


main()

