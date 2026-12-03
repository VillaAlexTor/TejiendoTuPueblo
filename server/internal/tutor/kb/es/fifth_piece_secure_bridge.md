# Pieza 5: puente web seguro

- HTTP envía solicitudes sin cifrado de transporte. Alguien capaz de observar o alterar la ruta puede leer o modificar los datos.
- HTTPS usa TLS para cifrar el tráfico entre el navegador y un dominio nombrado. Protege la conexión, pero no demuestra que cada afirmación o solicitud de una página sea honesta.
- Un dominio parecido puede tener su propio certificado HTTPS válido. El dominio completo debe coincidir con el servicio esperado antes de enviar información.
- La confianza del certificado combina coincidencia exacta del dominio, fechas de vigencia actuales y una cadena hacia un emisor confiable. El color del candado o un ícono decorativo no es evidencia.
- Toda solicitud sensible debe permanecer en HTTPS. Una página segura que envía un formulario hacia HTTP crea una degradación y expone los datos enviados.
- Una redirección del servidor mueve solicitudes HTTP hacia HTTPS. HSTS indica al navegador que recuerde HTTPS y rechace degradaciones posteriores para ese dominio. Ambos ayudan, pero HSTS empieza después de una visita segura confiable salvo que el dominio esté precargado.
- Guía solo la puerta actual. En niveles 1 y 2 explica la revisión o el riesgo sin enumerar juntos el camino, la evidencia, la respuesta y el par de reparación exactos.
