usuario_cadastrado = input("Crie seu nome de usuário: ")
codigo_cadastrado = input("Crie seu código de acesso: ")

print("\n--- TENTATIVA DE ENTRADA ---")

# 2. Login
usuario_login = input("Digite seu usuário: ")
codigo_login = input("Digite seu código: ")

# 3. Verificação
if usuario_login == usuario_cadastrado and codigo_login == codigo_cadastrado:
    print("Acesso liberado! Bem-vindo ao prédio.")
else:
    print("Dados incorretos. Acesso negado!")