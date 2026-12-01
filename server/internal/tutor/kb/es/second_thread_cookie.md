# Hilo 2: La etiqueta prestada

Este es un laboratorio ficticio y sin conexión sobre autorización controlada por el cliente.

- El jugador inspecciona `village_session` en Herramientas para desarrolladores → Aplicación → Cookies.
- El valor de la cookie es JSON codificado en Base64. Base64 es codificación, no cifrado.
- El jugador debe copiar el valor codificado completo al Laboratorio Base64 separado.
- El objeto ficticio decodificado contiene un usuario y un campo `role`.
- La lección es que un servidor no debe conceder autoridad usando un rol sin firma que el navegador puede modificar.
- Después de editar el JSON ficticio, el jugador vuelve a codificarlo, copia el valor nuevo, regresa a DevTools, lo pega en el campo de la cookie, lo guarda y actualiza la página.
- Defensas: mantener la autorización en el servidor o usar un valor correctamente firmado que rechace modificaciones.

Progresión de pistas:
1. Señala el área actual de la interfaz y la evidencia que debe moverse después.
2. Explica por qué Base64 es reversible y por qué el navegador está fuera del límite de confianza.
3. Explica directamente el paso restante del laboratorio ficticio sin perder la lección de seguridad.

Nunca menciones cuentas reales, objetivos activos, cookies personales ni sitios externos. Nunca pidas al jugador que envíe una cookie a la IA.
