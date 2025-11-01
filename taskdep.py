tasks = {}

def dfs(start, target=None, visited=None):
    if visited is None:
        visited = set()
    if start in visited:
        return False
    visited.add(start)
    for nxt in tasks.get(start, {}).get("deps", []):
        if target and nxt == target:
            return True
        if dfs(nxt, target, visited):
            return True
    return False

def add_task(name, deps):
    if name in tasks:
        print("task already exists")
        return
    for d in deps:
        if d not in tasks:
            print("dependency does not exist:", d)
            return
    for d in deps:
        if dfs(d, target=name):
            print("loop found, not allowed")
            return
    tasks[name] = {"done": False, "deps": deps}
    print("added", name)

def mark_done(name):
    if name not in tasks:
        print("no such task")
        return
    for d in tasks[name]["deps"]:
        if not tasks[d]["done"]:
            print("can't finish", name, "because", d, "not done")
            return
    tasks[name]["done"] = True
    print(name, "done")

def delete_task(name):
    if name not in tasks:
        print("no such task")
        return
    for t in tasks:
        if name in tasks[t]["deps"]:
            print("can't delete", name, "because", t, "depends on it")
            return
    del tasks[name]
    print("deleted", name)

def show():
    for t in tasks:
        print(t, "| done:", tasks[t]["done"], "| deps:", tasks[t]["deps"])

while True:
    print("\n1 add  2 done  3 delete  4 show  5 exit")
    x = input("choice: ").strip()

    if x == "1":
        name = input("task name: ").strip()
        raw = input("dependencie/s name(space separated) or press enter if none: ").strip()
        deps = raw.split() if raw else []
        add_task(name, deps)

    elif x == "2":
        name = input("task name: ").strip()
        mark_done(name)

    elif x == "3":
        name = input("task name: ").strip()
        delete_task(name)

    elif x == "4":
        show()

    elif x == "5":
        break

    else:
        print("wrong choice")
