import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ==========================================
// CONFIGURACIÓN: MODIFICÁ ESTOS DATOS PARA OTRA LOCALIDAD
// ==========================================
 
// const NOMBRE_LOCALIDAD = 'San Andres de Giles'; 


const NOMBRE_LOCALIDAD = 'San Isidro';  
// const NOMBRE_LOCALIDAD = 'Lanus';  

const CALENDARIO_RAW = [
  // Semana 1
  { fecha: '2026-12-01', claveFarmacia: 'Agnes' },
  { fecha: '2026-12-01', claveFarmacia: 'Aguirre' },
  { fecha: '2026-12-01', claveFarmacia: 'Del Angel' },
  { fecha: '2026-12-01', claveFarmacia: 'Molino' },
  { fecha: '2026-12-01', claveFarmacia: 'Rosendi' },

  { fecha: '2026-12-02', claveFarmacia: 'Ader' },
  { fecha: '2026-12-02', claveFarmacia: 'Irie' },
  { fecha: '2026-12-02', claveFarmacia: 'Sznirer' },
  { fecha: '2026-12-02', claveFarmacia: 'Tomkinson' },

  { fecha: '2026-12-03', claveFarmacia: 'De La Costa SCS' },
  { fecha: '2026-12-03', claveFarmacia: 'Loureiro' },
  { fecha: '2026-12-03', claveFarmacia: 'Mariotto' },
  { fecha: '2026-12-03', claveFarmacia: 'Schinca' },

  { fecha: '2026-12-04', claveFarmacia: 'Alesel SCS' },
  { fecha: '2026-12-04', claveFarmacia: 'Añon' },
  { fecha: '2026-12-04', claveFarmacia: 'Fogacci' },
  { fecha: '2026-12-04', claveFarmacia: 'Zinga' },

  { fecha: '2026-12-05', claveFarmacia: 'La merced' },
  { fecha: '2026-12-05', claveFarmacia: 'Lioy' },
  { fecha: '2026-12-05', claveFarmacia: 'Marmol' },
  { fecha: '2026-12-05', claveFarmacia: 'Sambam' },

  { fecha: '2026-12-06', claveFarmacia: 'Bigi' },
  { fecha: '2026-12-06', claveFarmacia: 'Caminos' },
  { fecha: '2026-12-06', claveFarmacia: 'Central Marmot' },
  { fecha: '2026-12-06', claveFarmacia: 'El Fenix' },

  // Semana 2
  { fecha: '2026-12-07', claveFarmacia: 'Behring' },
  { fecha: '2026-12-07', claveFarmacia: 'Científica Jr S.C.S' },
  { fecha: '2026-12-07', claveFarmacia: 'Dankner' },
  { fecha: '2026-12-07', claveFarmacia: 'F.D.L. Legua SCS' },
  { fecha: '2026-12-07', claveFarmacia: 'San Isidro Lomas SCS' },

  { fecha: '2026-12-08', claveFarmacia: 'Agarie' },
  { fecha: '2026-12-08', claveFarmacia: 'Beccar' },
  { fecha: '2026-12-08', claveFarmacia: 'Camsimm' },
  { fecha: '2026-12-08', claveFarmacia: 'DyF' },

  { fecha: '2026-12-09', claveFarmacia: 'Cargnoni' },
  { fecha: '2026-12-09', claveFarmacia: 'Dibilio' },
  { fecha: '2026-12-09', claveFarmacia: 'Juncal' },
  { fecha: '2026-12-09', claveFarmacia: 'Modarelli' },
  { fecha: '2026-12-09', claveFarmacia: 'Salazar' },

  { fecha: '2026-12-10', claveFarmacia: 'Cardero' },
  { fecha: '2026-12-10', claveFarmacia: 'Chiusano' },
  { fecha: '2026-12-10', claveFarmacia: 'Gomez' },
  { fecha: '2026-12-10', claveFarmacia: 'Sarratea' },

  { fecha: '2026-12-11', claveFarmacia: 'Borzone' },
  { fecha: '2026-12-11', claveFarmacia: 'Nueva Santa Rita' },
  { fecha: '2026-12-11', claveFarmacia: 'Paladino' },
  { fecha: '2026-12-11', claveFarmacia: 'Rolon' },

  { fecha: '2026-12-12', claveFarmacia: 'La Paz SCS' },
  { fecha: '2026-12-12', claveFarmacia: 'Mark scs' },
  { fecha: '2026-12-12', claveFarmacia: 'Martinez' },
  { fecha: '2026-12-12', claveFarmacia: 'San Antonio' },

  { fecha: '2026-12-13', claveFarmacia: 'Catania' },
  { fecha: '2026-12-13', claveFarmacia: 'Ishikawa' },
  { fecha: '2026-12-13', claveFarmacia: 'Lagonegro' },

  // Semana 3
  { fecha: '2026-12-14', claveFarmacia: 'Brucoli' },
  { fecha: '2026-12-14', claveFarmacia: 'Moreno Salinas' },
  { fecha: '2026-12-14', claveFarmacia: 'Punta Chica' },
  { fecha: '2026-12-14', claveFarmacia: 'Thames' },

  { fecha: '2026-12-15', claveFarmacia: 'Asame' },
  { fecha: '2026-12-15', claveFarmacia: 'Del Pueblo Beccar' },
  { fecha: '2026-12-15', claveFarmacia: 'MFM' },
  { fecha: '2026-12-15', claveFarmacia: 'Olsina' },

  { fecha: '2026-12-16', claveFarmacia: 'Baz' },
  { fecha: '2026-12-16', claveFarmacia: 'Iglesias' },
  { fecha: '2026-12-16', claveFarmacia: 'Peatonal' },
  { fecha: '2026-12-16', claveFarmacia: 'Podium' },

  { fecha: '2026-12-17', claveFarmacia: 'Agnes' },
  { fecha: '2026-12-17', claveFarmacia: 'Alfaro S.C.S.' },
  { fecha: '2026-12-17', claveFarmacia: 'Rosendi' },
  { fecha: '2026-12-17', claveFarmacia: 'Salvucci Valenti' },
  { fecha: '2026-12-17', claveFarmacia: 'Thevenet' },

  { fecha: '2026-12-18', claveFarmacia: 'Ader' },
  { fecha: '2026-12-18', claveFarmacia: 'Aguirre' },
  { fecha: '2026-12-18', claveFarmacia: 'Del Angel' },
  { fecha: '2026-12-18', claveFarmacia: 'Molino' },
  { fecha: '2026-12-18', claveFarmacia: 'Sznirer' },

  { fecha: '2026-12-19', claveFarmacia: 'Irie' },
  { fecha: '2026-12-19', claveFarmacia: 'Mariotto' },
  { fecha: '2026-12-19', claveFarmacia: 'Schinca' },
  { fecha: '2026-12-19', claveFarmacia: 'Tomkinson' },

  { fecha: '2026-12-20', claveFarmacia: 'Alesel SCS' },
  { fecha: '2026-12-20', claveFarmacia: 'De La Costa SCS' },
  { fecha: '2026-12-20', claveFarmacia: 'Fogacci' },
  { fecha: '2026-12-20', claveFarmacia: 'Loureiro' },

  // Semana 4
  { fecha: '2026-12-21', claveFarmacia: 'Añon' },
  { fecha: '2026-12-21', claveFarmacia: 'Lioy' },
  { fecha: '2026-12-21', claveFarmacia: 'Sambam' },
  { fecha: '2026-12-21', claveFarmacia: 'Zinga' },

  { fecha: '2026-12-22', claveFarmacia: 'Bigi' },
  { fecha: '2026-12-22', claveFarmacia: 'Caminos' },
  { fecha: '2026-12-22', claveFarmacia: 'La merced' },
  { fecha: '2026-12-22', claveFarmacia: 'Marmol' },

  { fecha: '2026-12-23', claveFarmacia: 'Central Marmot' },
  { fecha: '2026-12-23', claveFarmacia: 'Científica Jr S.C.S' },
  { fecha: '2026-12-23', claveFarmacia: 'Dankner' },
  { fecha: '2026-12-23', claveFarmacia: 'El Fenix' },

  { fecha: '2026-12-24', claveFarmacia: 'Behring' },
  { fecha: '2026-12-24', claveFarmacia: 'Camsimm' },
  { fecha: '2026-12-24', claveFarmacia: 'DyF' },
  { fecha: '2026-12-24', claveFarmacia: 'F.D.L. Legua SCS' },
  { fecha: '2026-12-24', claveFarmacia: 'San Isidro Lomas SCS' },

  { fecha: '2026-12-25', claveFarmacia: 'Agarie' },
  { fecha: '2026-12-25', claveFarmacia: 'Beccar' },
  { fecha: '2026-12-25', claveFarmacia: 'Cargnoni' },
  { fecha: '2026-12-25', claveFarmacia: 'Dibilio' },

  { fecha: '2026-12-26', claveFarmacia: 'Chiusano' },
  { fecha: '2026-12-26', claveFarmacia: 'Juncal' },
  { fecha: '2026-12-26', claveFarmacia: 'Modarelli' },
  { fecha: '2026-12-26', claveFarmacia: 'Salazar' },
  { fecha: '2026-12-26', claveFarmacia: 'Sarratea' },

  { fecha: '2026-12-27', claveFarmacia: 'Borzone' },
  { fecha: '2026-12-27', claveFarmacia: 'Cardero' },
  { fecha: '2026-12-27', claveFarmacia: 'Gomez' },
  { fecha: '2026-12-27', claveFarmacia: 'Nueva Santa Rita' },

  // Semana 5
  { fecha: '2026-12-28', claveFarmacia: 'Paladino' },
  { fecha: '2026-12-28', claveFarmacia: 'Rolon' },
  { fecha: '2026-12-28', claveFarmacia: 'San Antonio' },

  { fecha: '2026-12-29', claveFarmacia: 'Catania' },
  { fecha: '2026-12-29', claveFarmacia: 'La Paz SCS' },
  { fecha: '2026-12-29', claveFarmacia: 'Mark scs' },
  { fecha: '2026-12-29', claveFarmacia: 'Martinez' },

  { fecha: '2026-12-30', claveFarmacia: 'Ishikawa' },
  { fecha: '2026-12-30', claveFarmacia: 'Lagonegro' },
  { fecha: '2026-12-30', claveFarmacia: 'Moreno Salinas' },
  { fecha: '2026-12-30', claveFarmacia: 'Thames' },

  { fecha: '2026-12-31', claveFarmacia: 'Asame' },
  { fecha: '2026-12-31', claveFarmacia: 'Brucoli' },
  { fecha: '2026-12-31', claveFarmacia: 'MFM' },
  { fecha: '2026-12-31', claveFarmacia: 'Punta Chica' },
];

// ==========================================
async function main() {
  console.log(`\n🚀 Iniciando carga inteligente de turnos para: ${NOMBRE_LOCALIDAD}...`);

  // 1. Buscar la localidad en memoria para compatibilidad absoluta de motores de DB
  const localidades = await prisma.localidad.findMany();
  
  const localidad = localidades.find(
    (l) => l.nombre.toLowerCase().trim() === NOMBRE_LOCALIDAD.toLowerCase().trim()
  );

  if (!localidad) {
    throw new Error(`❌ Error crítico: No se encontró la localidad "${NOMBRE_LOCALIDAD}" en la base de datos.`);
  }

  // 2. Traer las farmacias asociadas a esta localidad
  const farmaciasEnDB = await prisma.farmacia.findMany({
    where: { localidades: { some: { localidadId: localidad.id } } },
  });

  if (farmaciasEnDB.length === 0) {
    console.warn(`⚠️ Advertencia: No se encontraron farmacias vinculadas al ID de localidad: ${localidad.id}.`);
  }

  // 3. Crear el idMap (clave string -> ID numérico de farmacia) de forma flexible
  const idMap: Record<string, number> = {};
  const clavesTurnos = Array.from(new Set(CALENDARIO_RAW.map((c) => c.claveFarmacia)));

  clavesTurnos.forEach((clave) => {
    const claveNormalizada = clave.toLowerCase().trim();

    const farmaciaMatch = farmaciasEnDB.find((f) =>
      f.nombre.toLowerCase().includes(claveNormalizada)
    );

    if (farmaciaMatch) {
      idMap[clave] = farmaciaMatch.id; 
    }
  });

  console.log('📦 Mapa de vinculación en memoria generado de forma exitosa.');

  // 4. Iterar y procesar el calendario (Crear o Saltar duplicados)
  let turnosCreados = 0;
  let turnosOmitidos = 0;

  for (const item of CALENDARIO_RAW) {
    const farmaciaId = idMap[item.claveFarmacia];

    if (!farmaciaId) {
      console.warn(`⚠️ No se pudo emparejar la clave "${item.claveFarmacia}" para el día ${item.fecha}. Registro omitido.`);
      continue;
    }

    // Configurar rangos de fechas (08:00 AM a 08:00 AM del día siguiente)
    const fechainicio = new Date(`${item.fecha}T08:00:00`);
    const fechafin = new Date(fechainicio);
    fechafin.setDate(fechafin.getDate() + 1);

    // Evitar duplicados: Verificar si ya existe este turno exacto
    const turnoExistente = await prisma.turno.findFirst({
      where: {
        farmaciaId: farmaciaId,
        fechaInicio: fechainicio,
      },
    });

    if (turnoExistente) {
      console.log(`ℹ️ El turno para la farmacia ID ${farmaciaId} el día ${item.fecha} ya existe en la DB. Saltando...`);
      turnosOmitidos++;
      continue;
    }

    // Insertar registro si pasa el control
    await prisma.turno.create({
      data: {
        farmaciaId: farmaciaId,
        fechaInicio : fechainicio,
        fechaFin : fechafin,
      },
    });

    turnosCreados++;
  }

  // Resumen final de la operación
  console.log(`\n==================================================`);
  console.log(`✅ Proceso finalizado para la localidad: ${NOMBRE_LOCALIDAD}`);
  console.log(`✨ Turnos nuevos creados: ${turnosCreados}`);
  console.log(`🔄 Turnos omitidos (ya existían): ${turnosOmitidos}`);
  console.log(`==================================================\n`);
}

main()
  .catch((e) => {
    console.error('\n❌ Ocurrió un error inesperado durante la automatización:');
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log('🔌 Conexión con Prisma Client cerrada de manera segura.');
  });
