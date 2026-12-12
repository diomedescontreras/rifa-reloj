# Rifa Reloj TEMPUS

Cartón de 100 números (00–99), $8.000 por número. Se juega por Sinuano Noche, el 24 de diciembre.

## Activar el bloqueo de números (Google Sheets, gratis, una sola vez)
1. Crea una Hoja de cálculo nueva en https://sheets.new
2. Menú **Extensiones → Apps Script**. Borra todo y pega el contenido de `apps-script.gs`. Guarda.
3. **Implementar → Nueva implementación → Tipo: Aplicación web**.
   - Ejecutar como: **Yo** · Quién tiene acceso: **Cualquier persona** → Implementar → Autorizar.
4. Copia la URL que termina en `/exec` y pégala en `numeros.json` en `"apiUrl"`.

## Administrar
- Cada número escogido aparece como una fila en la hoja (número, nombre, teléfono, dirección, fecha).
- Al recibir el pago, cambia la columna **Estado** a `Pagado` → en la página sale tachado como confirmado.
- Si no pagan, **borra la fila** y el número queda libre otra vez.
- Los datos personales solo los ves tú en la hoja; la página pública solo muestra el estado del número.
