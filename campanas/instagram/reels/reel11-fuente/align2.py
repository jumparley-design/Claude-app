import json
OFF=1.8
# groups: (list of speech segments, chunks)
G=[([(2.06,4.0)],["¿Este compresor está muerto o se puede salvar?"]),
([(4.15,6.81)],["Nevera industrial, compresor de 1/3 de caballo.","No arrancaba."]),
([(7.13,9.03)],["Lo forcé a arrancar con la pinza puesta."]),
([(9.47,10.85)],["Mira: casi 17 amperios."]),
([(11.60,14.89)],["Trabajando bien, este compresor jala","entre 4,8 y 5 amperios."]),
([(15.24,17.58)],["Al arrancar es normal que suba un instante,"]),
([(18.07,19.22),(19.67,22.61)],["pero este se quedó en más de 3 veces eso","y nunca giró.","Está pegado o tiene el motor dañado."]),
([(23.09,25.90)],["No tenía arreglo.","Lo cambiamos por uno nuevo","y la nevera volvió a enfriar."]),
([(26.25,28.36)],["Antes de cambiar un compresor, hay que probarlo."]),
([(28.76,33.76)],["A veces es solo el relé o el capacitor,","y sale mucho más barato.","Si tu nevera no arranca, escríbeme."])]
def sp(c): return len(c.replace("1/3","un tercio").replace("17","diecisiete").replace("4,8","cuatro punto ocho").replace(" 5 "," cinco ").replace(" 3 "," tres "))
res=[]
for segs,ch in G:
    S=sum(b-a for a,b in segs); w=[sp(c) for c in ch]; tot=sum(w)
    def m(x):
        for a,b in segs:
            if x<=b-a+1e-9: return a+x
            x-=b-a
        return segs[-1][1]
    c=0
    for i,t in enumerate(ch):
        a=m(c/tot*S); c+=w[i]; b=m(c/tot*S)
        res.append({"t0":round(a-OFF,2),"t1":round(b-OFF,2),"text":t})
for r in res: print(r)
json.dump(res,open('captions.json','w'),ensure_ascii=False)
