"""Gera somente as credenciais locais do Compose. Nunca substitui o .env."""
import os
import secrets

if __name__ == '__main__':
    try:
        fd=os.open('.env',os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600)
    except FileExistsError:
        raise SystemExit('Arquivo .env já existe. Preservado.')
    with os.fdopen(fd,'w',encoding='ascii') as out:
        for key in ['POSTGRES_PASSWORD','MIDGARD_PASSWORD']:
            print(key+'='+secrets.token_hex(32),file=out)

