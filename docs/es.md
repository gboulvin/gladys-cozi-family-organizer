# Cozi Family Organizer

Sincroniza tu calendario familiar de [Cozi](https://www.cozi.com) con Gladys. Solo lectura: Gladys nunca escribe en Cozi.

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **Cozi Family Organizer** y haz clic en **Instalar**.
3. Espera a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Cada usuario activa la integración para sí mismo, en el bloque **Mis calendarios** de su página, e indica:

- **Correo de Cozi** y **Contraseña de Cozi**: tu cuenta de Cozi (la contraseña se guarda como secreto);
- **Zona horaria** (opcional, p. ej. `Europe/Madrid`): la zona de las horas de Cozi. Vacío: la del servidor.

El ajuste **Intervalo de sincronización** (de 15 minutos a 24 horas, 30 por defecto) fija la frecuencia de lectura de Cozi.

## Uso

La integración crea un calendario **Cozi** por usuario: el mes pasado y los 12 meses siguientes. Un calendario nuevo es privado; su interruptor **sync** permite omitirlo y su interruptor **compartido** mostrarlo al hogar y a tus escenas. Todo aparece en la vista de calendario de Gladys, en el activador de escena `calendar.event-is-coming` y para el asistente. Una cita sin hora se convierte en un evento de día completo.

Notas:

- Cozi no publica una API oficial: la integración usa los puntos de acceso de las aplicaciones de Cozi, que pueden cambiar sin previo aviso.
- Solo se sincronizan las citas, no las listas ni la lista de la compra.
- Tus credenciales solo se envían a Cozi.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abre una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-cozi-family-organizer/issues).
