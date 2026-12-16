# Pruebas de aislamiento entre barberías (38). Uso: python3 pruebas_aislamiento.py, con ./q.sh que ejecuta SQL en el proyecto y una tabla public._t(k,v) temporal.
import json,subprocess,os,re
P=None;A1="00000000-0000-4000-a000-0000000000a1";A2="00000000-0000-4000-a000-0000000000a2";R="00000000-0000-4000-a000-0000000000c1";B="00000000-0000-4000-a000-0000000000b1";C="00000000-0000-4000-a000-0000000000d1";X="00000000-0000-4000-a000-0000000000e1"
def run(sql):
    import time
    for k in range(6):
        time.sleep(1.2);o=subprocess.run(["./q.sh","-c",sql],capture_output=True,text=True).stdout.strip()
        if "Too Many" not in o:return o
        time.sleep(20)
    return o
def pre(uid):return "begin; set local role %s; select set_config('request.jwt.claims','%s',true); "%(("authenticated",json.dumps({"sub":uid,"role":"authenticated","is_anonymous":False})) if uid else ("anon",json.dumps({"role":"anon"})))
def q(uid,sql):return run(pre(uid)+sql)
def do(uid,sql):
    m=re.match(r"with i as \((.*)\) select (.*) from i$",sql,re.S)
    if m:body="with i as ("+m.group(1)+"), j as (select "+m.group(2)+" x from i) insert into public._t(k,v) select 'r', x::text from j; commit;"
    else:body="insert into public._t(k,v) select 'r', x::text from ("+sql+") s(x); commit;"
    o=run(pre(uid)+body)
    if 'message' in o:return 'ERR '+o
    v=run("select v from public._t where k='r'");run("delete from public._t");
    j=json.loads(v);return j[0]['v'] if j else None
res=[]
P=json.loads(run("select uid from platform_admins limit 1"))[0]["uid"]
def t(name,got,ok):res.append(ok);print(("OK  " if ok else "FAIL"),name,"→",str(got)[:150])
n=lambda o:(json.loads(o)[0].get('n') if o.startswith('[') and o!='[]' else ('ERR' if 'message' in o else o))
err=lambda o:'message' in o
run("delete from public._t; delete from sdocs where shop like 'prueba-%'; delete from shops where id like 'prueba-%'")
ca=do(P,"select s_create_shop('prueba-a','Prueba A','570000000001')");cb=do(P,"select s_create_shop('prueba-b','Prueba B','570000000002')")
print('codigos',ca,cb)
r=do(A1,f"select s_redeem_invite('prueba-a','{ca}')");t("dueño A canjea su código",r,r=='owner')
r=do(A2,f"select s_redeem_invite('prueba-b','{cb}')");t("dueño B canjea su código",r,r=='owner')
r=do(X,f"select s_redeem_invite('prueba-a','{ca}')");t("código usado ya no sirve",r,r is None)
r=do(A2,f"select s_redeem_invite('prueba-a','{cb}')");t("código de B no sirve en A",r,r is None)
cr=do(A1,"select s_new_invite('prueba-a','recep')")
r=do(R,f"select s_redeem_invite('prueba-a','{cr}')");t("recepción canjea",r,r=='recep')
r=do(A1,"with i as (insert into sdocs(shop,col,id,data) values ('prueba-a','barbers','b1','{\"name\":\"Barbero A\"}') returning id) select id from i");t("dueño A crea barbero",r,r=='b1')
cbb=do(A1,"select s_new_invite('prueba-a','b1')")
r=do(B,f"select s_redeem_invite('prueba-a','{cbb}')");t("barbero canjea",r,r=='b1')
r=do(A1,"with i as (insert into sdocs(shop,col,id,data) values ('prueba-a','appts','a1','{\"name\":\"Cliente A\"}') returning id) select id from i");t("dueño A crea cita",r,r=='a1')
r=do(A2,"with i as (insert into sdocs(shop,col,id,data) values ('prueba-b','appts','b1','{\"name\":\"Cliente B\"}') returning id) select id from i");t("dueño B crea cita",r,r=='b1')
r=do(C,f"with i as (insert into sdocs(shop,col,id,data) values ('prueba-a','bookings','{C}','{{\"items\":[{{\"id\":\"x\",\"status\":\"pendiente\"}}]}}') returning id) select id from i");t("cliente reserva en A",r,r==C)
print('--- aislamiento')
o=q(A2,"select count(*) n from sdocs where shop='prueba-a' and col in ('appts','bookings','clients','team')");t("dueño B NO ve citas/clientes/equipo de A",o,n(o)==0)
o=q(A2,"with u as (update sdocs set data='{}' where shop='prueba-a' and col='config' returning 1) select count(*) n from u");t("dueño B NO cambia config de A",o,n(o)==0)
o=q(A2,"insert into sdocs(shop,col,id,data) values ('prueba-a','appts','zz','{}')");t("dueño B NO crea datos en A",o,err(o))
o=q(A1,"select count(*) n from sdocs where shop='thebrothers' and col in ('appts','bookings','clients','team')");t("dueño A NO ve datos privados de The Brothers",o,n(o)==0)
o=q(A1,"with u as (update shops set status='activa' where id='prueba-a' returning 1) select count(*) n from u");t("dueño A NO cambia su estado (prueba/activa)",o,n(o)==0)
o=q(R,"select count(*) n from sdocs where shop='prueba-a' and col in ('appts','bookings')");t("recepción ve citas de A",o,n(o)==2)
r=do(R,"with i as (insert into sdocs(shop,col,id,data) values ('prueba-a','appts','r1','{}') returning id) select id from i");t("recepción agenda cita en A",r,r=='r1')
o=q(R,"with u as (update sdocs set data='{}' where shop='prueba-a' and col='config' returning 1) select count(*) n from u");t("recepción NO cambia configuración",o,n(o)==0)
o=q(R,"with u as (update sdocs set data='{}' where shop='prueba-a' and col='services' returning 1) select count(*) n from u");t("recepción NO cambia precios",o,n(o)==0)
o=q(R,"select s_new_invite('prueba-a','recep')");t("recepción NO crea códigos",o,err(o))
o=q(R,"select count(*) n from sdocs where shop='prueba-b' and col='appts'");t("recepción NO ve citas de B",o,n(o)==0)
o=q(B,"select count(*) n from sdocs where shop='prueba-b' and col='appts'");t("barbero NO ve citas de B",o,n(o)==0)
o=q(B,"with u as (update sdocs set data=jsonb_set(data,'{admins}',jsonb_build_object('"+B+"','b1')) where shop='prueba-a' and col='team' returning 1) select count(*) n from u");t("barbero NO se vuelve administrador",o,n(o)==0 or err(o))
o=q(A1,"with u as (update sdocs set data=jsonb_set(data,'{admins}',jsonb_build_object('"+A2+"','b1')) where shop='prueba-a' and col='team' returning 1) select count(*) n from u");t("dueño A sí nombra administradores en A",o,n(o)==1)
o=q(A1,"select s_new_invite('prueba-b','recep')");t("dueño A NO crea códigos en B",o,err(o))
o=q(C,"select count(*) n from sdocs where shop='prueba-a' and col='bookings'");t("cliente ve su reserva",o,n(o)==1)
o=q(X,"select count(*) n from sdocs where col='bookings'");t("otro cliente NO ve reservas ajenas",o,n(o)==0)
o=q(None,"select count(*) n from sdocs where shop='prueba-a' and col='services'");t("público ve servicios de A",o,n(o)==4)
o=q(None,"select count(*) n from sdocs where col in ('appts','bookings','clients','team')");t("público NO ve citas ni clientes",o,n(o)==0)
o=q(C,f"update sdocs set data='{{\"items\":[{{\"id\":\"x\",\"status\":\"confirmada\"}}]}}' where shop='prueba-a' and col='bookings' and id='{C}'");t("cliente NO confirma su propia cita",o,err(o))
r=do(C,f"with i as (insert into sdocs(shop,col,id,data,owner) values ('prueba-a','busy','k1','{{\"barberId\":\"b1\",\"date\":\"2027-01-05\",\"time\":\"10:00\",\"dur\":30}}','{C}'),('prueba-b','busy','k1','{{\"barberId\":\"b1\",\"date\":\"2027-01-05\",\"time\":\"10:00\",\"dur\":30}}','{C}') returning shop) select count(*) from i");t("misma hora en A y en B no choca",r,r=='2')
o=q(X,f"insert into sdocs(shop,col,id,data,owner) values ('prueba-a','busy','k2','{{\"barberId\":\"b1\",\"date\":\"2027-01-05\",\"time\":\"10:15\",\"dur\":30}}','{X}')");t("cruce en la misma barbería se bloquea",o,'horario_ocupado' in o)
o=q(A1,"select s_create_shop('prueba-c','C')");t("solo la plataforma crea barberías",o,'solo_plataforma' in o)
do(P,"with i as (update shops set status='suspendida' where id='prueba-b' returning 1) select count(*) from i")
o=q(X,f"insert into sdocs(shop,col,id,data) values ('prueba-b','bookings','{X}','{{\"items\":[]}}')");t("suspendida: no recibe reservas",o,err(o))
o=q(None,"select count(*) n from sdocs where shop='prueba-b'");t("suspendida: no se ve al público",o,n(o)==0)
o=q(A2,"select count(*) n from sdocs where shop='prueba-b' and col='appts'");t("suspendida: el dueño sí ve sus datos",o,n(o)==1)
o=q(P,"select count(*) n from sdocs where col='appts' and shop in ('prueba-a','prueba-b')");t("plataforma ve todas",o,n(o)==3)
o=run("select count(*) n from docs");t("app en vivo intacta (38 datos)",o,n(o)==38)
print(sum(res),'/',len(res))
