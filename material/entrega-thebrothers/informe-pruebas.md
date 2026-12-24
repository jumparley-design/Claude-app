# The Brothers hub barber · Informe de entrega (24 dic 2026 · prueba de 7 días, hasta el 31 dic)

## Funciones frente a lo que haría una persona
| Función | Lo normal sin app | Qué hace la app | Probado |
|---|---|---|---|
| Reserva en 5 pasos | Escribir por WhatsApp y esperar respuesta | Barbero → servicio → día y hora → datos → pago | ✅ Hasta el paso 4, sin crear citas reales |
| Agenda por silla (1 a 5, orden de las fotos) | Cuaderno compartido | Armando 1, Emanuel 2, Alvaro 3, Simon 4, Juan José 5 | ✅ |
| Día libre del barbero | El barbero avisa a última hora | Alvaro (descansa el miércoles) no tiene horas ese día | ✅ 0 horarios el miércoles 30 dic; 16 el jueves |
| Horario de entrada | Ofrecer horas en las que no ha llegado | Alvaro empieza 10:40, la primera hora ofrecida es 10:40 | ✅ |
| Horas pasadas | Dar una hora que ya pasó | Hoy solo ofrece horas desde 30 min después de la hora actual | ✅ (revisado en el código) |
| Cruce de citas | Dos clientes a la misma hora | Valida en la app y en la base de datos («Ese horario ya está ocupado») | ✅ (revisado en el código) |
| Datos del cliente | Nombre mal escrito o sin teléfono | Exige nombre, teléfono y la casilla de autorización de datos | ✅ (revisado en el código) |
| Anticipo | Apartan y no llegan | Nequi 324 299 3702, $10.000 | ✅ Configurado; Bre-B vacío (opcional) |
| Cancelar o cambiar | Avisan tarde | Hasta 2 h antes; después, botón de WhatsApp. Lista de espera activa | ✅ Configurado |
| Sin conexión | Perder el mensaje | Avisa «No se guardó, revisa tu conexión» | ✅ (revisado en el código) |
| Prueba gratis | — | Aviso en el Panel con los días que quedan; al vencer, los clientes ven «agenda en pausa» | ✅ Probado en local con 3 fechas (vigente, últimos días, vencida) |

## Pendientes que no bloquean la entrega
- Simon no tiene WhatsApp registrado: no le llegan los mensajes de «Avisar al barbero».
- Clave Bre-B vacía: solo se cobra por Nequi o en efectivo.
- El 25 de diciembre y el 1 de enero están abiertos: si cierran, hay que bloquearlos en el Panel.
