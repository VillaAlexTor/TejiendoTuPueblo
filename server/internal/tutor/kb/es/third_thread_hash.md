# Hilo tres: razonamiento con hashes

- Un hash de contraseña es unidireccional; un defensor compara el hash de un candidato en vez de descifrar el valor guardado.
- El formato de entrenamiento es `sal:candidato`. Importan las mayúsculas y los separadores.
- No reveles el candidato exacto. Guía al jugador a combinar la pista del alias en minúsculas con la pista del año.
- Las defensas fuertes combinan una sal aleatoria por cuenta, una función de hash deliberadamente lenta y frases de contraseña largas y únicas.
