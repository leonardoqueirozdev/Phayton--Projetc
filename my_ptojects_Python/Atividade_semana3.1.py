animal = input('Qual é seu animal Favorito? ')

animal = animal.lower()

som = ""

if animal == "gato":
    som = "mia"
elif animal == "cachorro":
    som= "late"
else:
    som= "desconhecido"

print(f"O {animal} {som}.")