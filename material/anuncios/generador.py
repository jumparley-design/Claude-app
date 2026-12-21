# Anuncios barbero.io: 3 enfoques x 2 formatos (4:5 feed y 9:16 historia)
A=[("facturacion","bg5-55","Factura más <em>en cada corte</em>","Tu cliente reserva el corte y suma bebida o producto antes de llegar.",["Ventas extra en cada reserva","Pagos por Nequi o Bre-B","Menos clientes que no llegan"]),
   ("ingresos","bg6-55","¿Cuánto facturó <em>cada barbero hoy?</em>","Ventas, comisiones y lo que queda para la barbería, al día y sin cuaderno.",["Facturación por barbero","Comisiones calculadas solas","Cierre del día en un toque"]),
   ("agenda","bg4-55","Tu barbería <em>funcionando sola</em>","Los clientes reservan solos y la agenda de cada silla se llena mientras cortas.",["Reservas 24/7 sin chats","Recordatorios automáticos","Agenda de todas las sillas"])]
F={"feed":(1080,1350),"historia":(1080,1920)}
CSS='''<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..100,500..900&display=swap" rel="stylesheet"><style>
html,body{margin:0}body{overflow:hidden;background:radial-gradient(900px 800px at 70% 40%,#3a2a10 0%,#141414 68%);font-family:Archivo;color:#F5EFE3;position:relative}
.k{position:absolute;font-weight:800;letter-spacing:5px;color:#E3A33B;border:2px solid #E3A33B;border-radius:40px;padding:8px 22px;font-size:24px}
h1{position:absolute;margin:0;font-weight:900;font-stretch:78%;line-height:.93;text-transform:uppercase;letter-spacing:-.5px}
h1 em{font-style:normal;color:#E3A33B;display:block}
p.s{position:absolute;margin:0;color:#d9cfbf;line-height:1.35}
ul{position:absolute;margin:0;padding:0;list-style:none;display:grid;gap:18px}
li{display:flex;gap:14px;align-items:center;font-weight:700}
li:before{content:"";flex:none;width:34px;height:34px;border-radius:50%;background:#E3A33B url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23141414' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") center/22px no-repeat}
.ph{position:absolute;border-radius:52px;overflow:hidden;border:6px solid #2a2a2a;box-shadow:0 40px 90px rgba(0,0,0,.75),0 0 0 2px #E3A33B55;background:#000;transform:rotate(4deg)}
.ph img{position:absolute}
.cta{position:absolute;background:#E3A33B;color:#141414;font-weight:900;border-radius:99px;text-align:center;font-stretch:85%;text-transform:uppercase;letter-spacing:.5px}
.ft{position:absolute;display:flex;align-items:center;gap:14px;font-weight:800}
.ft img{border-radius:50%}.ft b{color:#E3A33B}
</style>'''
def phone(bg,w,extra=""):
  k=w/650;return f'<div class="ph" style="width:{w}px;height:{round(1385*k)}px;{extra}"><img src="{bg}.jpg" style="width:{round(1080*k)}px;left:{-round(215*k)}px;top:{-round(352*k)}px"></div>'
def page(a,f):
  slug,bg,t,sub,pts=a;W,H=F[f]
  if f=="feed":
    L=f'''<div style="position:absolute;inset:64px 64px 0 64px;display:flex;gap:28px">
<div style="flex:1;display:flex;flex-direction:column;gap:30px;padding-top:4px"><div class="k" style="position:static;align-self:start">PARA DUEÑOS DE BARBERÍA</div>
<h1 style="position:static;font-size:84px">{t}</h1><p class="s" style="position:static;font-size:29px">{sub}</p>
<ul style="position:static;font-size:29px">{''.join(f'<li>{x}</li>' for x in pts)}</ul></div>
<div style="padding-top:40px">{phone(bg,360,"position:relative")}</div></div>
<div class="cta" style="left:64px;right:64px;bottom:140px;font-size:44px;padding:30px">Pide tu demo gratis →</div>
<div class="ft" style="left:64px;bottom:52px;font-size:30px"><img src="av.png" width="56" height="56"><span>barbero<b>.io</b> · la app para tu barbería</span></div>'''
  else:
    L=f'''<div style="position:absolute;inset:250px 80px 0;display:flex;flex-direction:column;align-items:center;gap:34px;text-align:center">
<div class="k" style="position:static">PARA DUEÑOS DE BARBERÍA</div><h1 style="position:static;font-size:96px">{t}</h1>
{phone(bg,350,"position:relative")}</div>
<div class="cta" style="left:110px;right:110px;bottom:360px;font-size:50px;padding:32px">Pide tu demo gratis →</div>
<div class="ft" style="left:0;right:0;justify-content:center;bottom:280px;font-size:32px"><img src="av.png" width="58" height="58"><span>barbero<b>.io</b></span></div>'''
  return f'<!doctype html><meta charset="utf-8">{CSS}<style>body{{width:{W}px;height:{H}px}}</style>{L}'
for a in A:
  for f in F:
    open(f'{a[0]}-{f}.html','w').write(page(a,f))
