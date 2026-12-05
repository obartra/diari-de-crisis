# Diari de crisis

**Un diari per apuntar les crisis epilèptiques i tot el que les envolta, fet perquè costi molt poc de fer servir cada dia.**

[English, technical documentation](README.md)

<p align="center">
  <img src="docs/avui.png" width="24%" alt="La pantalla d'avui: el segell per apuntar una crisi i les preguntes de medicació">
  <img src="docs/crisi.png" width="24%" alt="El full d'una crisi acabada d'apuntar, amb les opcions per afegir-hi detalls">
  <img src="docs/historial.png" width="24%" alt="L'historial: un calendari amb els dies apuntats i els dies amb crisi">
  <img src="docs/patrons.png" width="24%" alt="Els patrons: a quina hora i quin dia de la setmana passen les crisis">
</p>
<p align="center"><sub>Captures amb dades d'exemple.</sub></p>

## Per a què serveix

Qui té epilèpsia sovint apunta el dia i l'hora de cada crisi en un paper o en un missatge. Amb això sol costa veure-hi res. El que ajuda és poder mirar enrere i respondre preguntes com aquestes:

- Passen més a primera hora del matí? Hi ha algun dia de la setmana que es repeteix?
- Cada quant passen? Hi ha un ritme?
- Què havia passat abans: poques hores de son, una presa saltada, molts nervis, alcohol, febre?
- Ha canviat res des de l'últim canvi de medicació?

El Diari de crisis recull aquestes dades amb molt pocs tocs i les ordena perquè es puguin ensenyar al neuròleg. No diagnostica ni aconsella. Dona pistes per parlar-ne a la consulta.

## Què fa

### Apunta una crisi amb un sol toc

El botó gran de la primera pantalla, el segell, apunta la crisi amb l'hora del moment. Després, si es vol, s'hi poden afegir detalls tocant opcions: com ha estat, quant ha durat, si la persona estava desperta o dormint i si hi ha hagut avís. No cal escriure res, i la pot apuntar qualsevol persona de la família.

### El repàs del dia, en vint segons

Cada vespre, unes quantes preguntes que es responen tocant:

- **Medicació:** cada presa, a l'hora, tard o saltada.
- **Son:** hores dormides i com s'ha dormit.
- **Estrès o nervis, i cansament.**
- **Alcohol i cafès.**
- **Altres coses:** malaltia o febre, vòmits o diarrea, un àpat saltat, molta calor, un medicament nou.

Una barra a baix diu quantes respostes falten i avisa quan el dia és complet. El botó «Dia normal» omple d'un cop el que faltava.

### Historial

Un calendari que ensenya d'un cop d'ull quins dies hi ha hagut crisi i quins dies estan apuntats. A sota, la llista de totes les crisis i els canvis de medicació, cadascun amb la data.

### Patrons

Quan hi ha prou dades, l'aplicació dibuixa:

- a quina hora del dia passen les crisis,
- quin dia de la setmana,
- quants dies hi ha entre una crisi i la següent,
- què havia passat el dia de cada crisi i el d'abans, comparat amb la resta de dies,
- quantes crisis hi ha hagut abans i després de cada canvi de medicació.

A les gràfiques, cada bloc és una crisi, de manera que es poden comptar.

### Envia les dades

Des d'Ajustos es poden enviar dos fitxers amb tot el diari, per al neuròleg o per a la família.

## Per què es pregunta això

La manca de son, l'estrès, el cansament, les preses saltades, l'alcohol i les malalties amb febre són els desencadenants que les persones amb epilèpsia descriuen més sovint. A més, en molta gent les crisis segueixen ritmes: una hora del dia, i cicles de diversos dies.

Per veure si res d'això es compleix en una persona concreta cal apuntar també els dies sense crisi. Per això el repàs és diari, i per això ha de ser tan curt.

## Pensat per a qui no vol aplicacions complicades

- **Lletra gran i botons grans,** amb una tipografia dibuixada per a persones amb poca visió.
- **Tot es fa tocant.** Només la nota opcional s'escriu.
- **Funciona sense connexió.** Es desa al telèfon i es puja quan torna la connexió.
- **S'instal·la a la pantalla d'inici** de l'iPhone com una aplicació, sense passar per l'App Store.
- **Sense comptes ni contrasenyes.**
- **Tema clar i fosc,** segons el telèfon.
- **Tot en català.**

L'aspecte es diu «La llibreta». El botó de la crisi és un segell de goma que deixa l'hora estampada, i la tira de la setmana imita un pastiller: cada dia és un compartiment que s'omple quan està apuntat. Els [dissenys de referència](design/README.md) són al repositori.

## Com es fa servir

1. Obre l'enllaç personal del diari amb el Safari.
2. Toca Compartir i tria «Afegeix a la pantalla d'inici».
3. Quan hi hagi una crisi, toca el segell.
4. Cada vespre, respon el repàs fins que digui «Dia complet».

## Privadesa

- **Cada diari té un enllaç personal amb una clau.** Qui té l'enllaç pot llegir el diari i escriure-hi. Ningú més.
- **Les dades es xifren al mateix telèfon** abans de sortir-ne. El servidor només en guarda una còpia xifrada, i ni tan sols qui administra el servei la pot llegir.
- **Cada enllaç és un diari separat.** No es barregen mai.
- **Sense anuncis ni eines de seguiment.**
- **Si es perd l'enllaç, les dades no es poden recuperar.** Cal guardar-lo bé.

## Vols fer-lo servir?

- Si coneixes qui manté aquest servei, demana-li una invitació per crear un diari nou.
- Si vols muntar-ne una còpia teva, la [documentació tècnica](README.md), en anglès, explica com funciona i com es desplega.

## Avís

Aquesta aplicació no és un producte sanitari i no substitueix el consell del neuròleg. Una crisi amb convulsions que dura més de cinc minuts és una urgència: cal trucar al 112.

## Llicència

El codi té llicència MIT. Les tipografies tenen la seva pròpia llicència, i el text és al costat dels fitxers.
