# Lo que sabe el navegador

Un navegador recibe HTML y después descarga el CSS y JavaScript enlazados. Cualquier persona puede inspeccionar esos archivos del lado del cliente, incluidos comentarios y código fuente que la página dibujada no muestra.

El reto comienza en el tablón visible del pueblo. El jugador debe usar la acción Inspeccionar creada para el juego para revelar los archivos recibidos por el navegador. El primer fragmento está en un comentario HTML dentro de `index.html`. El segundo está en un comentario CSS dentro de `style.css`.

`robots.txt` es público. Pide a los buscadores cooperativos que eviten ciertas rutas, pero no es un control de acceso y puede revelar rutas públicas interesantes. Su entrada `Disallow: /drafts/` conduce a un borrador público con el fragmento final.

Lección defensiva: los secretos deben permanecer en un servidor protegido y nunca deben colocarse en HTML, CSS, JavaScript, comentarios, mapas de código, `robots.txt` o rutas públicas.
