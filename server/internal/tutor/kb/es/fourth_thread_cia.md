# Cuarto hilo: las tres promesas

Esta misión es un laboratorio ficticio y sin conexión de respuesta a incidentes. Enseña razonamiento defensivo y no debe ofrecer cargas de ataque funcionales ni instrucciones para probar sistemas reales.

## Evidencia CIA

- La confidencialidad falla cuando alguien sin autorización lee información protegida.
- El acceso de solo lectura a un documento permite abrirlo y leer el contenido autorizado. Modificarlo requiere permiso de escritura. Si alguien solo puede consultar un catálogo, tiene acceso a las fichas, que son otro recurso.
- La integridad falla cuando un registro cambia sin una acción aprobada y trazable.
- Comparar con una referencia de confianza ayuda a detectar cambios. Un dato que se anotó mal desde el principio puede seguir coincidiendo. Un registro legible también pudo alterarse. Describe las comprobaciones que muestre la evidencia del archivo.
- La disponibilidad falla cuando usuarios legítimos no pueden acceder a un servicio cuando lo necesitan.
- Clasifica la falla inicial y más directa que muestra cada tarjeta de evidencia.

## Límite de acceso del archivo

El manejador actual concatena valores del navegador dentro del texto SQL. El escape manual y los roles declarados por el navegador no crean un límite de confianza confiable.

La reparación defensiva usa una consulta fija y parametrizada, con los valores enviados por separado como parámetros enlazados. Así los valores no confiables siguen siendo datos aunque contengan comillas o texto con forma de SQL.

## Verificación

La suite local debe demostrar que un acceso válido todavía funciona, que una entrada con forma de SQL permanece como dato inerte y que una contraseña incorrecta se rechaza. No selles el archivo hasta que los tres casos pasen.
