# Lo que sabe el navegador

Un navegador recibe HTML y después descarga el CSS y JavaScript enlazados. Cualquier persona puede inspeccionar esos archivos del lado del cliente, incluidos comentarios y código fuente que la página dibujada no muestra.

La acción Inspeccionar del tablón muestra los archivos que recibió el navegador. HTML describe la estructura y CSS la apariencia. Ambos pueden incluir comentarios ausentes del tablón dibujado. Pregunta qué vista permitiría comprobar una observación concreta.

`robots.txt` es público. Pide a los buscadores que omitan ciertas rutas. El servidor debe controlar el acceso a los recursos privados. Deja que el jugador descubra los códigos y la dirección del borrador.

Lección defensiva: los secretos deben permanecer en un servidor protegido y nunca deben colocarse en HTML, CSS, JavaScript, comentarios, mapas de código, `robots.txt` o rutas públicas.
