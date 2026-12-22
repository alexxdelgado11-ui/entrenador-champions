# Seguimiento del Coach IA

Lo técnico está en [COACH.md](COACH.md).

| Fase | Estado |
|---|---|
| 1 Auditoría, modelo e IndexedDB | Hecha (PR 76) |
| 2 Migración y duplicados | Hecha (PR 76) |
| 3 Versiones, regulaciones y procedencia | Hecha (PR 76). Repaso: temporada, comparar regulaciones o temporadas, Pokémon rivales que no salieron |
| 4 Calidad y correcciones | Hecha (PR 76). Repaso: categorías configurables, y la copia de seguridad recupera los ajustes |
| 5 Estadísticas | Hecha (PR 76). Repaso: se dice qué partidas no cuentan para el daño, los movimientos y los rivales |
| 6 Patrones | Hecha (PR 76). Repaso: mínimos configurables |
| 7 Pantallas de Estadísticas y Coach IA | Hecha (PR 76 y 77). Repaso: el análisis ya no bloquea la pantalla |
| 8 Exportación y prompts | Hecha (PR 76). Repaso: elegir el periodo en la propia ventana |
| 9 Decisiones clave | Hecha (PR 76). Repaso: ya no propone KO ni cambios imposibles |
| 10 Informes, evolución y objetivos | Hecha (PR 76). Repaso: seguir un Pokémon, un rival, una salida, una estrategia o un error |
| 11 Capa preparada para MCP | Hecha, sin servidor (PR 76). Repaso: filtros en `getTrainingReports` |
| 12 Pruebas, idiomas y documentación | Hecha. Repaso: el análisis de cada partida, en los nueve idiomas |

El repaso se hizo el 22 de diciembre de 2026, comparando el código con el encargo original punto por punto.

## Pendiente: no se puede hacer desde el código

- Probar con un combate real: los registros de las pruebas son inventados.
- Probar en Safari de iPhone y en Firefox: solo se ha usado Chromium.
- Que un hablante nativo revise las traducciones.
- Lo que pide ampliar el lector: confianza de cada lectura, tipo de partida, combates individuales y selección de cuatro en la vista previa.
