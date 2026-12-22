# Una web distinta para cada oficio

Antes las once webs compartían la misma página (titular a la izquierda, foto redondeada y burbuja de WhatsApp a la derecha) y
solo cambiaban el tono de crema y la letra. Ahora cada oficio tiene su carpeta aquí, con su composición, su hoja de estilos y
**una pieza que solo tendría ese negocio y que explica algo**.

`fuente/disenos/<oficio>/`
- `pagina.mjs` · la composición (cabecera, contenido y pie). Los textos siguen en `fuente/contenido/` y los precios en el `negocio.json`.
- `estilo.css` · sus colores, letras y maquetación. Se copia a `<oficio>/estilo.css`.
- `escena.js` · su pieza interactiva. Se empaqueta en `<oficio>/escena.js`.

Lo común (chat, franja de demostración, legal, foco, movimiento reducido) vive en `css/base.css` y `js/sitio.js`.

| Oficio | Mundo | Fondo y acento | Letras | Pieza de firma |
|---|---|---|---|---|
| Peluquería Malva | Una melena | rosa malva + cobre | Six Caps · Instrument Sans | Melena que se peina con el cursor; corte, tinte, mechas y keratina la cambian de verdad y dicen precio y tiempo |
| Estética Lirio | Un lirio | celadón + naranja polen | Tenor Sans · Mulish | Lirio 3D que se abre al bajar; los tratamientos giran alrededor |
| Fisioterapia Henares | Vendaje de kinesiología | escayola + azul y magenta de venda | Bricolage Grotesque · Onest | «¿Dónde te duele?»: tocas la zona y la venda se pega sobre la escultura |
| Veterinaria Huellas | El césped y la pelota | verde césped + amarillo pelota | Gabarito · Nunito Sans | Perro, gato y conejo 3D que siguen la pelota con la mirada |
| Clínica Alcarria | Un dibujo a línea | papel blanco + bermellón | Hanken Grotesk | Una sola línea que se convierte en pie, cabeza, pera y voz |
| Academia Alcázar | Las comillas de cada idioma | un color plano por idioma | Archivo variable | La frase cambia de idioma y se estira hasta llenar la línea; prueba de nivel orientativa |
| Óptica Mirada Clara | El optotipo de la consulta | blanco + rojo y verde del test bicromático | Lexend | «¿Ves mejor con la 1 o con la 2?»: la página se enfoca según contestas |
| Taller Motor Henares | El motor | hormigón + naranja de seguridad | Big Shoulders · Barlow | Motor de cuatro cilindros en marcha, que se despieza al bajar |
| Escuela Pequeñines | Bloques y papel recortado | papel + cuatro colores planos | Shantell Sans · Nunito | Bloques con física para apilar; el sol recorre el horario del día |
| Restaurante Casa Encina | El mantel de cuadros | cuadros verde encina | Caprasimo · Figtree | Mantel de tela que se arruga al tocarlo, con los platos encima; mesa que se pone según cuántos sois |
| Gimnasio Atalaya | La barra y los discos | suelo de goma con motas + colores de discos | Sofia Sans Extra Condensed | Cargas la barra según lo que quieres y sale tu cuota |
| Dental Sonrisa Alcarria | Cerámica | coral + blanco | Red Hat Display | Arcada de 14 piezas de cerámica: tocas un diente y dice qué se le hace |
| Autoescuela Rotonda | La carretera | azul de señal + asfalto | Overpass | Rotonda 3D donde conduces; la carretera recorre la página |

## Reglas que valen para todas

1. Una idea visual por pantalla. El resto calla.
2. Nada de antetítulos en mayúsculas, rejillas de tarjetas iguales, brillos ni «todo aparece desde abajo».
3. La pieza de firma responde a quien la toca, dice un precio o un tiempo real de la ficha y lleva al chat.
4. Todo se puede usar con teclado y sin la pieza: la lista de servicios con precio está siempre en texto.
5. «Reducir movimiento» enseña el estado final, quieto. Lo que está fuera de pantalla no se dibuja.
6. Contraste 4,5:1, zonas de toque de 44 px, sin desbordes a 320 px.
7. Los precios, horarios y nombres salen siempre de la ficha del bot: la web y el asistente dicen lo mismo.
