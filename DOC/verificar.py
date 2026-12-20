"""Valida o plano offline usando Python 3.10+ sem dependências externas."""
from pathlib import Path
import re

root = Path(__file__).resolve().parent
docs = sorted(root.rglob("*.md"))
index = (root/"README.md").read_text(encoding="utf-8")
tasks = {}
depends = {}
errors = []
for file in docs:
    text = file.read_text(encoding="utf-8")
    for link in re.findall(r"\]\(([^)]+)\)", text):
        if "://" not in link and not (file.parent/link.split("#")[0]).exists():
            errors.append(f"{file.name} usa caminho ausente {link}")
    if file.parent.name != "sprints":
        continue
    sid = file.stem
    if f"sprints/{file.name}" not in index:
        errors.append(f"{sid} fora do índice")
    match = re.search(r"^.*Depende de.*$", text, re.M)
    if not match:
        errors.append(f"{sid} sem dependências declaradas")
    depends[sid] = re.findall(r"\[(S\d+)\]",match.group() if match else "")
    tasks[sid] = re.findall(r"^- \[([ xX])\] \*\*(S\d+-\d+)\*\*", text, re.M)
    ids = [i for _,i in tasks[sid]]
    if not ids or len(ids)!=len(set(ids)) or any(not i.startswith(sid+"-") for i in ids):
        errors.append(f"Tarefas inválidas em {sid}")
    if "## Aceite da sprint" not in text:
        errors.append(f"Falta aceite em {sid}")

seen = set()
def walk(sid, path):
    if sid in path or sid not in depends:
        errors.append(f"Ciclo ou dependência ausente {path} -> {sid}")
        return
    if sid not in seen:
        for parent in depends[sid]:
            walk(parent,path+[sid])
        seen.add(sid)

for sid in depends:
    walk(sid,[])
if not tasks:
    errors.append("Nenhuma sprint encontrada")
if errors:
    raise SystemExit("\n".join(errors))
done = {k for k,v in tasks.items() if all(x.lower()=="x" for x,_ in v)}
total = sum(len(v) for v in tasks.values())
marked = sum(x.lower()=="x" for v in tasks.values() for x,_ in v)
print(f"{len(tasks)} sprints | {marked}/{total} tarefas concluídas")
for sid in sorted(tasks):
    if sid not in done and set(depends[sid])<=done:
        print("Próxima tarefa sem dependência pendente:",next(i for x,i in tasks[sid] if x==" "))
