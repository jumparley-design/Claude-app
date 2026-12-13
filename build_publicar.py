# Genera publicar/index.html (versión con Supabase) a partir de compartida/barberia-agenda.html
s=open('compartida/barberia-agenda.html',encoding='utf-8').read()
i=s.index('<header class="top">')
head=s[:i].rstrip('\n').replace('<title>Barbería Agenda</title>','<title>The Brothers hub barber · Reserva tu cita</title>').replace('<link rel="artifact-thumbnail" href="thumb.png">\n','').replace('<meta name="claude:viewport-fit-sides" content="cover">\n','')
cfg='<link rel="icon" href="img/logo.jpg">\n<meta name="theme-color" content="#0b0b0c">\n<meta property="og:title" content="The Brothers hub barber">\n<meta property="og:description" content="Reserva tu cita en 1 minuto">\n<meta property="og:image" content="img/portada.jpg">\n<script src="supabase.js"></script>\n<script>window.SUPA={url:"https://fhbsqeekowrmkefaxsuw.supabase.co",key:"sb_publishable_8P5CBeLpOQtrQ3C9C3iQTg_ERLCzP7Z"};</script>\n'
out='<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+cfg+head+'\n</head>\n<body>\n'+s[i:].rstrip('\n')+'\n</body>\n</html>\n'
open('publicar/index.html','w',encoding='utf-8').write(out)
