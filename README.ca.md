# Diari d'absències

**Un diari per apuntar les absències de l'epilèpsia i tot el que les envolta, fet perquè costi molt poc de fer servir cada dia.**

L'aplicació en diu «absències», que és com en parlen moltes famílies. Hi caben totes les crisis, lleus o fortes.

[English, technical documentation](README.md)

<p align="center">
  <img src="docs/avui.png" width="24%" alt="La pantalla d'avui: el segell per apuntar una absència i les preguntes del dia">
  <img src="docs/absencia.png" width="24%" alt="El full d'una absència acabada d'apuntar, amb les opcions per afegir-hi detalls">
  <img src="docs/historial.png" width="24%" alt="L'historial: un calendari amb els dies apuntats i els dies amb absència">
  <img src="docs/patrons.png" width="24%" alt="Els patrons: a quina hora i quin dia de la setmana passen les absències">
</p>
<p align="center"><sub>Captures amb dades d'exemple.</sub></p>

## Per a què serveix

Qui té epilèpsia sovint apunta el dia i l'hora de cada absència en un paper o en un missatge. Amb això sol costa veure-hi res. El que ajuda és poder mirar enrere i respondre preguntes com aquestes:

- Passen més a primera hora del matí? De nit? Hi ha algun dia de la setmana que es repeteix?
- Cada quant passen? Hi ha un ritme?
- Què havia passat abans: una nit curta, anar a dormir més tard, una presa saltada, un disgust, alcohol, febre?
- Ha canviat res des de l'últim canvi de medicació?

El diari recull aquestes dades amb molt pocs tocs i les ordena perquè es puguin ensenyar al neuròleg. No diagnostica ni aconsella. Dona pistes per parlar-ne a la consulta.

## Què fa

### Apunta una absència amb un sol toc

El botó gran de la primera pantalla, el segell, apunta l'absència amb l'hora del moment. Després, si es vol, s'hi poden afegir detalls tocant opcions: com ha estat, quant ha durat, si la persona estava desperta o dormint i si hi ha hagut avís. No cal escriure res, i la pot apuntar qualsevol persona de la família.

### També les de la nit

De vegades és algú de casa qui s'adona d'una absència mentre la persona dorm. Al matí es pot apuntar amb el botó «Aquesta nit, mentre dormia». Queda marcada com a menys segura: es dibuixa amb línia discontínua i es compta igualment.

### El repàs del dia, en vint segons

Cada vespre, unes quantes preguntes que es responen tocant:

- **Son:** a quina hora va anar a dormir i a quina hora s'ha llevat.
- **El dia:** tranquil, normal o molt mogut.
- **Alcohol i cafès.**
- **Coses que han passat:** una discussió o un disgust, una mala notícia, un canvi de rutina o un viatge.
- **Altres:** una presa saltada, un àpat saltat, malaltia o febre, vòmits o diarrea, molta calor, un medicament nou.

Una barra a baix diu quantes respostes falten i avisa quan el dia és complet. El botó «Dia normal» omple d'un cop el que faltava.

### Medicació

La medicació no es marca cada dia. A Ajustos hi ha la medicació actual, i quan el neuròleg la canvia es desa amb la data. A l'historial queda què es prenia i des de quan.

### Historial

Un calendari que ensenya d'un cop d'ull quins dies hi ha hagut absència i quins dies estan apuntats. A sota, la llista de totes les absències i els canvis de medicació, cadascun amb la data.

### Patrons

Quan hi ha prou dades, l'aplicació dibuixa:

- a quina hora del dia passen les absències, i quantes han estat mentre dormia,
- quin dia de la setmana,
- quants dies hi ha entre una absència i la següent,
- què havia passat el dia de cada absència i el d'abans, comparat amb la resta de dies,
- quantes n'hi ha hagut abans i després de cada canvi de medicació.

A les gràfiques, cada bloc és una absència, de manera que es poden comptar.

### Envia les dades

Des d'Ajustos es poden enviar dos fitxers amb tot el diari, per al neuròleg o per a la família.

## Per què es pregunta això

**Només es demanen fets que es poden comprovar:** una hora, un nombre, una cosa que ha passat. Cap pregunta demana com s'ha sentit la persona. A molta gent li costa notar el propi estrès, i llavors una nota d'estrès diu poc. En canvi, tothom sap a quina hora s'ha llevat o si ha tingut una discussió.

La manca de son, l'estrès, les preses saltades, l'alcohol i les malalties amb febre són els desencadenants que es descriuen més sovint. Amb el son, sembla que pesa més sortir de l'horari habitual que dormir una hora menys, i per això es demanen les hores i no una valoració. A més, en molta gent les absències segueixen ritmes: una hora del dia, i cicles de diversos dies.

Per veure si res d'això es compleix en una persona concreta cal apuntar també els dies sense absència. Per això el repàs és diari, i per això ha de ser tan curt.

## Pensat per a qui no vol aplicacions complicades

- **Lletra gran i botons grans,** amb una tipografia dibuixada per a persones amb poca visió.
- **Tot es fa tocant.** Només la nota opcional s'escriu.
- **Funciona sense connexió.** Es desa al telèfon i es puja quan torna la connexió.
- **S'instal·la a la pantalla d'inici** de l'iPhone com una aplicació, sense passar per l'App Store.
- **Sense comptes ni contrasenyes.**
- **Tema clar i fosc,** segons el telèfon.
- **Tot en català.**

L'aspecte es diu «La llibreta». El botó de l'absència és un segell de goma que deixa l'hora estampada, i la tira de la setmana imita un pastiller: cada dia és un compartiment que s'omple quan està apuntat. Els [dissenys de referència](design/README.md) són al repositori.

## Com es fa servir

1. Obre l'enllaç personal del diari amb el Safari.
2. Toca Compartir i tria «Afegeix a la pantalla d'inici».
3. Quan hi hagi una absència, toca el segell.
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

Aquesta aplicació no és un producte sanitari i no substitueix el consell del neuròleg. Si hi ha convulsions durant més de cinc minuts, és una urgència: cal trucar al 112.

## Llicència

El codi té llicència MIT. Les tipografies tenen la seva pròpia llicència, i el text és al costat dels fitxers.
