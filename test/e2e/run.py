"""Two phones, two diaries: sync, conflicts, isolation, migration.

Needs Node 20+ and Python with Playwright (pip install playwright; playwright install chromium).
Run from the repo root: python3 test/e2e/run.py
"""
import json, os, re, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(HERE))
BASE = "http://localhost:8766"; CLI = ["node", os.path.join(REPO, "scripts", "diari.mjs")]
SERVER = subprocess.Popen(["node", os.path.join(HERE, "server.mjs")], stdout=subprocess.DEVNULL); time.sleep(1)
UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
errs = []; results = []
def ok(name, cond, extra=""):
    results.append(cond); print(("PASS " if cond else "FAIL ") + name + (" | " + str(extra) if extra and not cond else ""))
def cli(*a):
    r = subprocess.run(CLI + list(a) + ["--url", BASE], capture_output=True, text=True); return r.returncode, (r.stdout + r.stderr).strip()
def get(secret): return json.loads(cli("get", "--key", secret)[1])
def dump(): return json.load(urllib.request.urlopen(BASE + "/__dump"))
def key_of(link): return link.split("#k=")[1]
TODAY = time.strftime("%Y-%m-%d")

with sync_playwright() as p:
    b = p.chromium.launch()
    def phone(**kw):
        c = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA, timezone_id="Europe/Madrid", service_workers="block", **kw)
        pg = c.new_page(); pg.set_default_timeout(8000)
        pg.on("console", lambda m: errs.append(m.type + ": " + m.text) if m.type == "error" else None)
        pg.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
        return c, pg
    online = lambda pg: (pg.evaluate("window.dispatchEvent(new Event('online'))"), pg.wait_for_timeout(1300))
    pressed = lambda pg, sel: pg.get_attribute(sel, "aria-pressed") == "true"

    # 1. creating diaries needs the invite
    code, out = cli("new", "--invite", "nope"); ok("wrong invite refused", code == 1 and "refused" in out, out)
    code, out = cli("new", "--invite", "TEST-INVITE"); A = key_of(out); ok("diary A created", code == 0 and re.fullmatch(r"[A-Z2-9-]{19}", A) is not None, out)

    # 2. phone 1 fills in diary A; the server sees only ciphertext
    c1, p1 = phone(); p1.goto(BASE + "/#k=" + A); p1.wait_for_timeout(1200)
    p1.tap(".tab >> text=Medicació"); p1.tap("text=Afegeix un medicament"); p1.locator("[data-input='med-name']").last.fill("Keppra 500 mg, matí i nit")
    p1.tap("text=Desa el canvi de medicació")
    ok("his copy has no key field, export, import, manual sync or clock to set", all(p1.locator(x).count() == 0 for x in ("#key", "text=Envia les dades", "text=Copia l'enllaç", "input[type=file]", "text=Sincronitza", ".screen input[type=time]")))
    p1.tap(".tab >> text=Avui"); p1.tap("text=Dia normal")
    week = p1.locator(".week .day"); yesterday = time.strftime("%Y-%m-%d", time.localtime(time.time() - 86400))
    ok("the strip is the last seven days, yesterday next to today", week.count() == 7 and week.nth(6).get_attribute("data-d") == TODAY and week.nth(5).get_attribute("data-d") == yesterday and p1.locator(".week .day[disabled]").count() == 0)
    p1.tap(".stamp"); p1.wait_for_timeout(200)
    ok("the form after the tap asks four things", p1.locator(".sheet__body > fieldset.field").count() == 4 and p1.locator(".sheet .choice").count() == 8)
    p1.locator("[data-act='sz-flag'][data-f='fall']").tap(); p1.fill("#sz-note", "Sopar tard"); p1.tap(".sheet__foot >> text=Fet"); p1.wait_for_timeout(1600)
    d = dump(); doc = d["docs"][0]
    ok("one stored document, named by a derived id", len(d["docs"]) == 1 and re.fullmatch(r"[0-9a-f]{32}", doc["id"]) is not None and A.replace("-", "").lower() not in doc["id"])
    ok("stored bytes contain no readable diary text", not any(w in doc["latin1"] for w in ["Keppra", "f_dose", "seizures", "Sopar", "settings", A]))
    sA = get(A); one = list(sA["seizures"].values())
    ok("diary A decrypts with its key", sA["settings"]["meds"][0]["name"] == "Keppra 500 mg, matí i nit" and len(one) == 1 and one[0].get("fall") is True and one[0].get("note") == "Sopar tard")
    ok("saving medication logs one dated change", [c["text"] for c in sA["changes"].values()] == ["Keppra 500 mg, matí i nit"] and list(sA["changes"].values())[0]["date"] == TODAY)
    ok("Dia normal logs the day with nothing ticked", sA["days"][TODAY].get("ok") is True and not any(v is True for k, v in sA["days"][TODAY].items() if k.startswith("f_")))
    p1.tap("[data-act='sz-night']"); p1.wait_for_timeout(250); p1.tap(".sheet__foot >> text=Fet"); p1.wait_for_timeout(1500)
    night = [x for x in get(A)["seizures"].values() if x.get("how") == "told"]
    ok("a night-time report is saved as asleep, hour unknown, lower confidence", len(night) == 1 and night[0]["st"] == "asleep" and night[0]["tk"] is False and p1.locator(".imprint--doubt").count() == 1)
    p1.tap(".tab >> text=Medicació"); ok("phone 1 reports everything uploaded", "Tot pujat" in p1.inner_text("[data-sync]")); p1.tap(".tab >> text=Avui")

    # 3. second phone on the same diary
    flag = lambda f: "[data-act='flag'][data-f='" + f + "']"; NORMAL = "[data-act='normal']"
    c2, p2 = phone(); p2.goto(BASE + "/#k=" + A); p2.wait_for_timeout(1500)
    p2.tap(".tab >> text=Medicació"); med2 = p2.input_value("[data-input='med-name']"); p2.tap(".tab >> text=Avui")
    ok("phone 2 sees phone 1's entries", med2 == "Keppra 500 mg, matí i nit" and p2.locator(".entry").count() == 2 and pressed(p2, NORMAL))
    p2.locator(flag("late")).tap(); p2.wait_for_timeout(1500); online(p1)
    ok("phone 1 receives phone 2's change", pressed(p1, flag("late")) and not pressed(p1, NORMAL))

    # 4. both edit while one is offline, then converge
    c1.set_offline(True); p1.locator(flag("dose")).tap(); p1.wait_for_timeout(900)
    p2.locator(flag("busy")).tap(); p2.wait_for_timeout(1500)
    c1.set_offline(False); online(p1); online(p2)
    ok("offline and online edits converge on both phones", all(pressed(pg, flag(f)) for pg in (p1, p2) for f in ("late", "dose", "busy")))

    # 5. a write that lands between download and upload is not lost
    subprocess.run(["node", os.path.join(HERE, "queue.mjs"), A, json.dumps({"changes": {"cX": {"date": TODAY, "text": "Canvi extern", "_t": {"date": 5, "text": 5}}}})], capture_output=True)
    n412 = dump()["log"].count("PUT 412"); p1.locator(flag("alcohol")).tap(); p1.wait_for_timeout(2200)
    sA = get(A); ok("conflict detected and resolved without losing either write", dump()["log"].count("PUT 412") == n412 + 1 and sA["changes"].get("cX", {}).get("text") == "Canvi extern" and sA["days"][TODAY].get("f_alcohol") is True)
    p1.tap(".tab >> text=Historial"); ok("the other phone's entry shows up", p1.locator("text=Canvi extern").count() >= 1)
    ok("the history has no add buttons, only the calendar and the lists", p1.locator(".screen .btn").count() == 0); p1.tap(".tab >> text=Avui")

    # 6. a second diary is fully separate
    Bk = key_of(cli("new", "--invite", "TEST-INVITE")[1]); c3, p3 = phone(); p3.goto(BASE + "/#k=" + Bk); p3.wait_for_timeout(1300)
    ok("diary B starts empty", p3.locator(".choice[aria-pressed='true']").count() == 0 and p3.locator(".entry").count() == 0)
    p3.locator(flag("meal")).tap(); p3.wait_for_timeout(1600)
    sA, sB = get(A), get(Bk); ids = [x["id"] for x in dump()["docs"]]
    ok("two documents, two ids", len(set(ids)) == 2)
    ok("B's entries are only in B", sB["days"][TODAY].get("f_meal") is True and "f_late" not in sB["days"][TODAY] and "meds" not in sB["settings"])
    ok("A is untouched by B", sA["days"][TODAY].get("f_late") is True and "f_meal" not in sA["days"][TODAY])
    p3.goto(BASE + "/#k=" + A); p3.wait_for_timeout(2000)
    ok("opening A's link on the same phone shows A, not a mix", pressed(p3, flag("late")) and not pressed(p3, flag("meal")) and p3.locator(".entry").count() == 2)
    ok("nothing from B leaked into A on the server", "f_meal" not in get(A)["days"][TODAY])
    p3.goto(BASE + "/#k=" + Bk); p3.wait_for_timeout(2000)
    ok("opening B's link again shows B", pressed(p3, flag("meal")) and not pressed(p3, flag("late")) and p3.locator(".entry").count() == 0)

    # 7. a key with no diary behind it
    c4, p4 = phone(); p4.goto(BASE + "/#k=QQQQ-QQQQ-QQQQ-QQQQ"); p4.wait_for_timeout(1300)
    ok("unknown key is reported, nothing created", "no obre cap diari" in p4.inner_text("[data-sync-banner]") and len(dump()["docs"]) == 2)

    # 8. creating a diary from an invitation link
    c5, p5 = phone(); p5.goto(BASE + "/#nou=WRONG"); p5.tap("text=Crea el diari"); p5.wait_for_timeout(900)
    ok("bad invitation refused in the app", p5.locator("text=Aquesta invitació no és vàlida.").count() == 1)
    p5b = c5.new_page(); p5b.goto(BASE + "/#nou=TEST-INVITE"); p5b.tap("text=Crea el diari"); p5b.wait_for_timeout(1200)
    link = p5b.input_value("input[readonly]")
    ok("new diary link shown", re.fullmatch(re.escape(BASE) + r"/#k=[A-Z2-9-]{19}", link) is not None, link)
    p5b.tap("text=Obre el diari"); p5b.wait_for_timeout(1800)
    ok("new diary opens and syncs", p5b.locator(".stamp").count() == 1 and p5b.evaluate("document.querySelector('[data-sync-banner]').hidden") and len(dump()["docs"]) == 3)
    p5b.locator(flag("busy")).tap(); p5b.tap("text=Dia normal"); first = pressed(p5b, NORMAL) and not pressed(p5b, flag("busy")); p5b.tap("text=Dia normal")
    ok("Dia normal clears what was ticked, and a second tap takes the day back", first and p5b.locator(".choice[aria-pressed='true']").count() == 0)
    p5b.tap(".tab >> text=Medicació"); before = p5b.locator("text=Envia les dades").count(); p5b.tap("[data-act='tools']")
    shown = p5b.locator("text=Envia les dades").count() == 1 and p5b.locator("text=Copia l'enllaç del diari").count() == 1
    p5b.tap(".tab >> text=Avui"); p5b.tap(".tab >> text=Medicació")
    ok("a tap on the sync line shows export and link copy for the family, and leaving hides them again", before == 0 and shown and p5b.locator("text=Envia les dades").count() == 0)

    # 9. a phone that used the first version carries its entries over
    old = {"v": 1, "settings": {"_t": {}}, "seizures": {"old1": {"ts": "2026-11-20T08:00", "type": "mild", "_t": {"ts": 3, "type": 3}}}, "days": {}, "changes": {}}
    c6, p6 = phone(); c6.add_init_script("if(!localStorage.getItem('seeded')){localStorage.setItem('seeded','1');localStorage.setItem('diari.key'," + json.dumps(A) + ");localStorage.setItem('diari.state.v1'," + json.dumps(json.dumps(old)) + ")}")
    p6.goto(BASE + "/"); p6.wait_for_timeout(1600)
    ok("first-version entries migrate into the diary", "old1" in get(A)["seizures"] and p6.evaluate("localStorage.getItem('diari.state.v1')") is None)

    # 10. entries made before the phone had the link
    c7, p7 = phone(); p7.goto(BASE + "/"); p7.wait_for_timeout(600)
    ok("without a key it says so", "Només es desa en aquest telèfon" in p7.inner_text("[data-sync-banner]"))
    p7.locator(flag("routine")).tap(); p7.goto(BASE + "/#k=" + A); p7.wait_for_timeout(2200)
    ok("keyless entries join the diary once the link is opened", get(A)["days"][TODAY].get("f_routine") is True and p7.evaluate("localStorage.getItem('diari.cache.v2.local')") is None and p7.evaluate("location.hash") == "#k=" + A)
    b.close()
print("requests:", {k: dump()["log"].count(k) for k in ["GET 200", "GET 204", "PUT 201", "PUT 204", "PUT 412"]})
print("ERRORS:", [e for e in errs if "ERR_INTERNET_DISCONNECTED" not in e and "404" not in e and "403" not in e and "412" not in e] or "none")
print("RESULT:", sum(results), "of", len(results), "passed")
SERVER.terminate()
sys.exit(0 if all(results) else 1)
