# Rifa Reloj TEMPUS

Cartón de 100 números (00–99), $8.000 por número. Se juega por Sinuano Noche, el 24 de diciembre.

## Activar el bloqueo de números (Google Sheets, gratis, una sola vez)
1. Abre `apps-script.gs` y cambia `CAMBIA-ESTA-CLAVE` por tu contraseña del panel.
2. Crea una Hoja de cálculo nueva en https://sheets.new
3. Menú **Extensiones → Apps Script**. Borra todo y pega el contenido de `apps-script.gs`. Guarda.
4. **Implementar → Nueva implementación → Tipo: Aplicación web**.
   - Ejecutar como: **Yo** · Quién tiene acceso: **Cualquier persona** → Implementar → Autorizar.
5. Copia la URL que termina en `/exec` y pégala en `numeros.json` en `"apiUrl"`.

## Administrar
Panel privado: https://diomedescontreras.github.io/rifa-reloj/admin.html (entra con tu contraseña).
- El público solo ve qué números están ocupados.
- En el panel ves nombre, teléfono, dirección y si pagó. Botones: **Confirmar pago**, **Marcar pendiente**, **Liberar**.
