//import { PrismaClient } from '@prisma/client';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import FarmaciaInfo from './FarmaciaInfo';
import FarmaciaDeTurnoCard from './FarmaciaDeTurnoCard';
import FarmaciasGoogleMap from './FarmaciasGoogleMap';
import ShareButton from '@/components/ShareButton';
import { prisma } from '@/prisma';

export const revalidate = 3200;

//const prisma = new PrismaClient();

interface Props {
  params: Promise<{ localidad: string }>;
}

interface JsonLdNode {
  '@type': string;
  '@id'?: string;
  [property: string]: unknown;
}

function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export async function generateStaticParams() {
  const localidades = await prisma.localidad.findMany({
    select: {
      slug: true,
    },
  });

  return localidades.map((l) => ({
    localidad: l.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { localidad } = await params;
  const nombre = localidad.replace(/-/g, ' ');
  const nombreFormateado = nombre.charAt(0).toUpperCase() + nombre.slice(1);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? '';
  const canonical = siteUrl ? `${siteUrl}/${localidad}/farmacias-de-turno` : undefined;

  const title = `Farmacia de Turno Hoy en ${nombreFormateado} | Horarios y Dirección`;
  const description = `Consulta la farmacia que está de turno hoy en ${nombreFormateado}.`;

  const ogImagePath = '/og-default.svg';
  const fallbackImagePath = '/vercel.svg';
  const ogImage = siteUrl ? `${siteUrl}${ogImagePath}` : ogImagePath;
  const fallbackImage = siteUrl ? `${siteUrl}${fallbackImagePath}` : fallbackImagePath;

  const openGraph = {
    title,
    description,
    url: canonical,
    siteName: 'Farmacias de Turno Hoy',
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: `Farmacias de turno en ${nombreFormateado}`,
      },
      {
        url: fallbackImage,
        alt: 'Farmacias de Turno',
      },
    ],
    type: 'website',
  };

  const twitter = {
    card: 'summary_large_image',
    title,
    description,
    images: [ogImage, fallbackImage],
  };

  return {
    title,
    description,
    ...(canonical ? { alternates: { canonical } } : {}),
    openGraph,
    twitter,
  };
}

export default async function LocalidadPage({ params }: Props) {
  const { localidad } = await params;
  const ahora = new Date();

  const localidadData = await prisma.localidad.findUnique({
    where: { slug: localidad }
  });

  if (!localidadData) notFound();

  const farmaciasHoy = await prisma.farmacia.findMany({
    where: {
      localidades: { some: { localidadId: localidadData.id } },
      turnos: {
        some: {
          fechaInicio: { lte: ahora },
          fechaFin: { gte: ahora }
        }
      }
    },
    orderBy: [{ nombre: 'asc' }, { id: 'asc' }],
  });

  const farmaciaHoy = farmaciasHoy.length > 0 ? farmaciasHoy[0] : null;

  const proximosTurnos = await prisma.turno.findMany({
    where: {
      farmacia: { localidades: { some: { localidadId: localidadData.id } } },
      fechaInicio: { gt: ahora }
    },
    include: { farmacia: true },
    orderBy: { fechaInicio: 'asc' },
    take: 3
  });

  // Si no hay turnos actuales, buscamos el último turno cargado (más reciente en el pasado)
  const ultimoTurno = await prisma.turno.findFirst({
    where: {
      farmacia: { localidades: { some: { localidadId: localidadData.id } } },
      fechaInicio: { lte: ahora }
    },
    include: { farmacia: true },
    orderBy: { fechaInicio: 'desc' }
  });

  const nombreLocalidad = localidadData.nombre;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? '';
  const pageUrl = siteUrl ? `${siteUrl}/${localidad}/farmacias-de-turno` : undefined;

  const pharmacyNodes: JsonLdNode[] = farmaciasHoy.map((farmacia) => {
    const pharmacyId = pageUrl ? `${pageUrl}#farmacia-${farmacia.id}` : undefined;
    const telephone = farmacia.telefono && farmacia.telefono !== '-' ? farmacia.telefono : undefined;
    const hasCoordinates = Number.isFinite(farmacia.lat) && Number.isFinite(farmacia.lng);

    return {
      '@type': 'Pharmacy',
      ...(pharmacyId && { '@id': pharmacyId }),
      name: farmacia.nombre,
      address: {
        '@type': 'PostalAddress',
        streetAddress: farmacia.direccion,
        addressLocality: nombreLocalidad,
        addressCountry: 'AR',
      },
      ...(telephone && { telephone }),
      ...(hasCoordinates && {
        geo: {
          '@type': 'GeoCoordinates',
          latitude: farmacia.lat,
          longitude: farmacia.lng,
        },
      }),
      ...(pageUrl && { url: pageUrl }),
      areaServed: nombreLocalidad,
    };
  });

  const itemListId = pageUrl ? `${pageUrl}#farmacias-de-turno` : undefined;
  const itemListNode: JsonLdNode | undefined = pharmacyNodes.length > 1
    ? {
        '@type': 'ItemList',
        ...(itemListId && { '@id': itemListId }),
        name: `Farmacias de turno hoy en ${nombreLocalidad}`,
        itemListElement: pharmacyNodes.map((pharmacy, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          ...(pharmacy['@id'] ? { item: { '@id': pharmacy['@id'] } } : { item: pharmacy }),
        })),
      }
    : undefined;

  const webPageNode: JsonLdNode = {
    '@type': 'WebPage',
    ...(pageUrl && { '@id': pageUrl }),
    name: `Farmacia de turno hoy en ${nombreLocalidad}`,
    description: `Consulta la farmacia de turno hoy en ${nombreLocalidad}, con dirección, teléfono y ubicación.`,
    ...(pageUrl && { url: pageUrl }),
    inLanguage: 'es-AR',
    ...(itemListNode
      ? { mainEntity: itemListId ? { '@id': itemListId } : itemListNode }
      : pharmacyNodes[0]
        ? { mainEntity: pharmacyNodes[0]['@id'] ? { '@id': pharmacyNodes[0]['@id'] } : pharmacyNodes[0] }
        : {}),
  };

  const jsonLd: { '@context': string; '@graph': JsonLdNode[] } = {
    '@context': 'https://schema.org',
    '@graph': [
      webPageNode,
      ...(itemListNode ? [itemListNode] : []),
      ...pharmacyNodes,
    ],
  };

  return (
    <main className="w-full max-w-4xl mx-auto p-4 sm:p-8 font-sans text-slate-900 bg-white min-h-screen">

      {/* JSON-LD para Schema.org */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      {/* HEADER DE LA PÁGINA */}
      <header className="text-center mb-6">
        <div className="relative flex flex-col items-center justify-center gap-4 sm:min-h-11">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold text-slate-800 mb-1">
              Farmacia de turno hoy en {nombreLocalidad}
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              Actualizado el {ahora.toLocaleDateString('es-AR')}
            </p>
            <Link
              href={`/${localidad}/farmacias`}
              className="mt-2 inline-block text-sm font-semibold text-green-700 underline underline-offset-2 hover:text-green-900"
            >
              Ver todas las farmacias de {nombreLocalidad}
            </Link>
          </div>
          {/* <div className="sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2">
            <ShareButton
              shareText={`Farmacia de turno hoy en ${nombreLocalidad}`}
              shareUrl={pageUrl}
              ariaLabel={`Compartir Farmacias de turno en ${nombreLocalidad}`}
            />
          </div> */}
        </div>
      </header>

      {/* CARD PRINCIPAL */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-xl border-t-4 border-[#2ecc71] mb-4 min-h-[200px] flex flex-col justify-center">
        {farmaciasHoy.length > 1 ? (
          <FarmaciasGoogleMap farmacias={farmaciasHoy} nombreLocalidad={nombreLocalidad} />
        ) : farmaciaHoy ? (
          <>
            <FarmaciaDeTurnoCard farmacia={farmaciaHoy} fecha={ahora} />
            <FarmaciaInfo farmacia={farmaciaHoy} nombreLocalidad={nombreLocalidad} />
          </>
        ) : ultimoTurno ? (
          <>
            <div className="inline-block mb-4 px-3 py-2 rounded-full bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm font-medium">
              Información  pendiente de actualización oficial. Mostrando último turno registrado
            </div>
            <FarmaciaDeTurnoCard farmacia={ultimoTurno.farmacia} fecha={new Date(ultimoTurno.fechaInicio)} />
            <FarmaciaInfo farmacia={ultimoTurno.farmacia} nombreLocalidad={nombreLocalidad} />
          </>
        ) : (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
              </svg>
            </div>
            <p className="text-slate-500 font-bold text-lg">No hay turnos cargados para hoy</p>
            <p className="text-slate-400 text-sm mt-1">Por favor, consulte más tarde o verifique los próximos turnos debajo.</p>
          </div>
        )}
      </div>

      <aside className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-left shadow-sm">
        <h2 className="text-base font-bold text-slate-800">
          ¿Sos dueño de una farmacia en esta localidad?
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          Multiplicá tus ventas y recibí consultas directas por WhatsApp cuando estés de turno.{' '}
          <a href="/publicidad" className="font-semibold text-amber-700 underline underline-offset-2 hover:text-amber-900">
            Publicite aquí
          </a>
        </p>
      </aside>

      <div className="bg-[#f8fafc] border-l-4 border-slate-300 p-5 rounded-r-2xl mb-6 text-left">
        <p className="text-[14px] text-slate-600 leading-relaxed italic">
          * El turno es de <strong className="text-slate-800">24 horas</strong> y rige <strong className="text-slate-800">a partir de las 8:30 AM</strong> del día indicado hasta las 8:30 AM del día siguiente.
        </p>
      </div>

      {/* SECCIÓN INFORMATIVA (img1) */}
      <section className="mb-8 p-5 bg-[#f0fff4] border border-[#c6f6d5] rounded-2xl flex items-start shadow-sm">
        <div className="mr-4 mt-0.5">
          <svg className="w-6 h-6 text-[#38a169]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        </div>
        <p className="text-[14.5px] text-slate-700 leading-relaxed italic">
          Servicio rápido de consulta de <strong className="text-slate-800">Farmacias de Turno en {nombreLocalidad}</strong>. Encontrará en tiempo real cuál es la <strong className="text-slate-800">Farmacia de Guardia</strong> con servicio <strong className="text-slate-800">turno 24 horas</strong>. Consulte la dirección, el teléfono y la ubicación exacta para recibir atención farmacéutica inmediata.
        </p>
      </section>

      {/* SECCIÓN PRÓXIMOS TURNOS */}
      {proximosTurnos.length > 0 && (
        <section className="mt-6 text-left">
          <h3 className="text-xl font-bold text-slate-800 mb-5 px-1 flex items-center">
            <svg className="w-5 h-5 mr-2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-4 4V3m-6 4h12M6 11h12M6 15h12M6 19h12"></path>
            </svg>
            Próximos Turnos
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {proximosTurnos.map((t) => (
              <div key={t.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <p className="text-[10px] font-bold text-green-500 uppercase tracking-wider mb-2">
                  {new Date(t.fechaInicio).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' })}
                </p>
                <p className="font-extrabold text-slate-800 text-sm truncate uppercase">{t.farmacia.nombre}</p>
                <p className="text-xs text-slate-500 truncate mt-1">{t.farmacia.direccion}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECCIÓN HORARIOS DE ATENCIÓN NORMAL */}
      <section className="mt-12 p-6 bg-[#f0f7ff] border border-[#dbeafe] rounded-2xl shadow-sm text-left">
        <h3 className="text-xl font-bold text-[#1e40af] mb-4 flex items-center">
          <svg className="w-6 h-6 mr-2 text-[#3b82f6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          Horarios de Atención Normal (Diurna)
        </h3>
        <div className="space-y-4">
          <p className="text-[15px] text-slate-700 font-medium">
            Todas las Farmacias en {nombreLocalidad} atienden en los siguientes horarios:
          </p>
          <div className="space-y-2">
            <p className="text-[15px] text-slate-800">
              <span className="font-extrabold">Lunes a Viernes:</span> 8:00 a 12:30 y de 16:00 a 19:30
            </p>
            <p className="text-[15px] text-slate-800">
              <span className="font-extrabold">Sábados:</span> 8:30 a 12:30
            </p>
          </div>
          <p className="text-[13.5px] text-[#3b82f6] italic pt-2 leading-relaxed">
            Fuera de estos horarios y los domingos, solo la Farmacia de Turno indicada arriba ofrece atención de guardia 24 hs.
          </p>
        </div>
      </section>

      {/* SECCIÓN PREGUNTAS FRECUENTES (ACORDEONES) */}
      <section className="mt-12 text-left">
        <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
          <svg className="w-6 h-6 mr-2 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          Preguntas frecuentes
        </h3>
        <div className="space-y-3">
          <details className="bg-white border border-slate-100 rounded-2xl p-4">
            <summary className="list-none cursor-pointer text-[15px] font-semibold text-slate-800 flex items-center justify-between">
              <div className="flex items-center">
                <span>¿Cómo saber qué farmacia de turno está abierta hoy en {nombreLocalidad}?</span>
              </div>
              <span className="ml-4 text-slate-400">+</span>
            </summary>
            <div className="mt-3 text-slate-600 text-[14px] leading-relaxed">
              El servicio de guardia de las farmacias cambia diariamente para garantizar atención médica las 24 horas. En nuestra plataforma actualizamos de forma continua el listado de <strong className="text-slate-800">farmacias de turno hoy</strong>, detallando la dirección exacta, el teléfono de contacto y el mapa interactivo para que sepa exactamente cuál está atendiendo en este momento en la localidad.
            </div>
          </details>

          <details className="bg-white border border-slate-100 rounded-2xl p-4">
            <summary className="list-none cursor-pointer text-[15px] font-semibold text-slate-800 flex items-center justify-between">
              <div className="flex items-center">
                <span>¿Cuáles son los horarios de las farmacias de guardia en {nombreLocalidad}?</span>
              </div>
              <span className="ml-4 text-slate-400">+</span>
            </summary>
            <div className="mt-3 text-slate-600 text-[14px] leading-relaxed">
              Las farmacias de turno cubren un horario extendido obligatorio que asegura la dispensación de medicamentos fuera del horario comercial habitual. Si necesita una <strong className="text-slate-800">farmacia de turno en {nombreLocalidad}</strong>, nuestra base de datos le mostrará las que están operativas durante la noche, fines de semana y feriados obligatorios.
            </div>
          </details>

          <details className="bg-white border border-slate-100 rounded-2xl p-4">
            <summary className="list-none cursor-pointer text-[15px] font-semibold text-slate-800 flex items-center justify-between">
              <div className="flex items-center">
                <span>¿Qué farmacias están abiertas hoy fuera del horario comercial?</span>
              </div>
              <span className="ml-4 text-slate-400">+</span>
            </summary>
            <div className="mt-3 text-slate-600 text-[14px] leading-relaxed">
              Además de las farmacias que cumplen el turno de guardia obligatorio de 24 horas, existen establecimientos con horarios extendidos. Para evitar confusiones o traslados innecesarios, consulte la sección de ubicación exacta en tiempo real antes de salir de su hogar.
            </div>
          </details>
        </div>
      </section>

      {/* Footer generalizado: se elimina el footer local para evitar duplicados */}
    </main>
  );
}
