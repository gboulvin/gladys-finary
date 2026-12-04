# Finary

Siga su patrimonio y ganancias de Finary en Gladys (no oficial).

## Instalación

En Gladys, abra **Integraciones** y luego la tienda de integraciones externas. Busque **Finary**, pulse **Instalar** y espere a que arranque el contenedor.

## Configuración

Abra la pestaña **Configuración** e introduzca el **correo** y la **contraseña** de Finary (guardados por Gladys, nunca en los registros). Las cuentas con autenticación de dos factores no son compatibles. Opcional: el **umbral de alerta** (en %) y el **intervalo de actualización** (mínimo 15 minutos). Pulse **Probar la conexión con Finary** para comprobarlo todo.

## Uso

La integración crea un dispositivo **Cartera de Finary** con dos valores, **patrimonio** y **ganancia** (en euros, con historial). Añádalo a sus paneles y escenas.

## Escenas y paneles

- **Disparador «Patrimonio modificado»**: se activa cuando el patrimonio varía más que el umbral de alerta desde la última alerta (filtro por sentido, subida o bajada; variables: sentido, patrimonio, importe y porcentaje de variación).
- **Acción «Actualizar la cartera de Finary»**: lee Finary ahora y devuelve el patrimonio, el importe y el porcentaje de ganancia.
- **Widget «Cartera de Finary»**: patrimonio en vivo, variación y un botón para actualizar.

## Límites

Esta integración es **no oficial**: usa la API web de finary.com, que puede cambiar sin aviso. Funciona solo en la nube y cubre la cartera total en euros.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-finary/issues).
