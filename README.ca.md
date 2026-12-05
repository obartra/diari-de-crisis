<p align="center"><img src="public/icon-192.png" width="96" height="96" alt="La icona de l'aplicació: una llibreta de color violeta amb una etiqueta"></p>

<h1 align="center">Diari d'absències</h1>

<p align="center">
  Un diari per apuntar les absències de l'epilèpsia i tot el que les envolta,<br>
  fet per a qui no vol aprendre a fer servir una aplicació.<br>
  <a href="https://diari-crisis.netlify.app"><b>diari-crisis.netlify.app</b></a>
</p>

L'aplicació en diu «absències», que és com en parlen moltes famílies. Hi caben totes les crisis, lleus o fortes.

[English, technical documentation](README.md)

<p align="center">
  <img src="docs/avui.png" width="24%" alt="La pantalla d'avui: el segell per apuntar una absència i el repàs del dia">
  <img src="docs/absencia.png" width="24%" alt="El full d'una absència acabada d'apuntar, amb les tres coses que s'hi poden afegir">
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

El botó gran de la primera pantalla, el segell, apunta l'absència amb l'hora del moment. Després, si es vol, es poden tocar tres coses més: si la persona estava desperta o dormint, com se sap (se n'ha adonat ella mateixa o l'hi han dit) i si hi ha hagut caiguda, convulsions o ha durat més de cinc minuts. No cal escriure res, i la pot apuntar qualsevol persona de la família.

### També les de la nit

De vegades és algú de casa qui s'adona d'una absència mentre la persona dorm. Al matí es pot apuntar amb el botó «Aquesta nit, mentre dormia». Queda marcada com a menys segura: es dibuixa amb línia discontínua i es compta igualment.

### El repàs del dia, en un toc

Cada vespre, una sola pregunta: com ha anat el dia. Si no ha passat res d'especial, es toca «Dia normal» i ja està. Si ha passat alguna d'aquestes coses, es toca:

- **La nit passada:** a dormir tard, llevat molt d'hora, mala nit.
- **Durant el dia:** una presa saltada, un àpat saltat, dues copes o més d'alcohol, una discussió, un disgust o una mala notícia, un dia molt mogut, un canvi de rutina o un viatge.
- **Salut:** febre, vòmits o diarrea, o un medicament nou.

No hi ha escales ni números. La tira de dalt ensenya els últims set dies i quins estan apuntats. Si un dia es va quedar sense apuntar, es toca i s'apunta.

### Medicació

La medicació no es marca cada dia. A la pantalla Medicació hi ha el que es pren ara, i quan el neuròleg la canvia es desa amb la data. A l'historial queda què es prenia i des de quan.

### Historial

Un calendari que ensenya d'un cop d'ull quins dies hi ha hagut absència i quins dies estan apuntats. Tocant un dia s'obre, per veure'l o per apuntar-hi el que faltava. A sota, la llista de totes les absències i els canvis de medicació, cadascun amb la data.

### Patrons

Quan hi ha prou dades, l'aplicació dibuixa:

- a quina hora del dia passen les absències, i quantes han estat mentre dormia,
- quin dia de la setmana,
- quants dies hi ha entre una absència i la següent,
- què havia passat el dia de cada absència i el d'abans, comparat amb la resta de dies,
- quantes n'hi ha hagut abans i després de cada canvi de medicació.

A les gràfiques, cada bloc és una absència, de manera que es poden comptar.

### Per a qui porta el diari

Qui ajuda a portar el diari pot enviar dos fitxers amb totes les dades, per al neuròleg o per a la família, i copiar l'enllaç per obrir-lo en un altre telèfon. Aquests dos botons no són a la vista: surten quan es toca la línia que diu «Tot pujat», a baix de tot de Medicació.

## Per què es pregunta això

**Només es demanen fets que es poden comprovar:** una cosa que ha passat o que no ha passat. Cap pregunta demana com s'ha sentit la persona. A molta gent li costa notar el propi estrès, i llavors una nota d'estrès diu poc. En canvi, tothom sap si va anar a dormir tard o si ha tingut una discussió.

La manca de son, l'estrès, les preses saltades, l'alcohol i les malalties amb febre són els desencadenants que es descriuen més sovint. Amb el son, sembla que pesa més sortir de l'horari habitual que dormir una hora menys, i per això es demana si va anar a dormir tard o es va llevar d'hora, i no quantes hores va dormir. A més, en molta gent les absències segueixen ritmes: una hora del dia, i cicles de diversos dies.

Per veure si res d'això es compleix en una persona concreta cal apuntar també els dies sense absència. Per això el repàs és diari, i per això és un sol toc.

## Pensat per a qui no vol aplicacions complicades

- **Només hi ha el que es fa servir.** Quatre pantalles i cap ajust per configurar.
- **Lletra gran i botons grans,** amb una tipografia dibuixada per a persones amb poca visió.
- **Tot es fa tocant.** Només s'escriu el nom dels medicaments i, si es vol, una nota.
- **Funciona sense connexió.** Es desa al telèfon i es puja quan torna la connexió.
- **S'instal·la a la pantalla d'inici** de l'iPhone com una aplicació, sense passar per l'App Store.
- **Sense comptes ni contrasenyes.**
- **Tema clar i fosc,** segons el telèfon.
- **Tot en català.**

L'aspecte es diu «La llibreta». El botó de l'absència és un segell de goma que deixa l'hora estampada, i la tira dels últims set dies imita un pastiller: cada dia és un compartiment que s'omple quan està apuntat. Els [dissenys de referència](design/README.md) són al repositori.

## Com es fa servir

1. Obre l'enllaç personal del diari amb el Safari.
2. Toca Compartir i tria «Afegeix a la pantalla d'inici».
3. Quan hi hagi una absència, toca el segell.
4. Cada vespre, toca «Dia normal» o el que hagi passat.

## Privadesa

- **Cada diari té un enllaç personal amb una clau.** Qui té l'enllaç pot llegir el diari i escriure-hi. Ningú més.
- **Les dades es xifren al mateix telèfon** abans de sortir-ne. El servidor només en guarda una còpia xifrada, i ni tan sols qui administra el servei la pot llegir.
- **Cada enllaç és un diari separat.** No es barregen mai.
- **Sense anuncis ni eines de seguiment.**
- **Si es perd l'enllaç, les dades no es poden recuperar.** Cal guardar-lo bé.

## Vols fer-lo servir?

- Per provar-lo, obre [diari-crisis.netlify.app](https://diari-crisis.netlify.app) al telèfon. Sense enllaç personal tot queda en aquell telèfon i no es puja res.
- Si coneixes qui manté aquest servei, demana-li una invitació per crear un diari nou.
- Si vols muntar-ne una còpia teva, la [documentació tècnica](README.md), en anglès, explica com funciona i com es desplega.

## Avís

Aquesta aplicació no és un producte sanitari i no substitueix el consell del neuròleg. Si hi ha convulsions durant més de cinc minuts, és una urgència: cal trucar al 112.

## Llicència

El codi té [llicència MIT](LICENSE). Les tipografies tenen la seva: [Atkinson Hyperlegible Next](public/fonts/LICENSE-atkinson-hyperlegible-next.txt) i [Besley](public/fonts/LICENSE-besley.txt), totes dues amb la SIL Open Font License 1.1.
