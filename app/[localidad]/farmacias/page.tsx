import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/prisma';

export const revalidate = 3200;

interface Props {
  params: Promise<{ localidad: string }>;
}

function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export async function generateStaticParams() {
  const localidades = await prisma.localidad.findMany({
    where: { farmacias: { some: {} } },
    select: { slug: true },
  });

  return localidades.map((localidad) => ({ localidad: localidad.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { localidad } = await params;
  const localidadData = await prisma.localidad.findUnique({
    where: { slug: localidad },
    select: { nombre: true },
  });

  if (!localidadData) notFound();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? '';
  const canonical = siteUrl ? `${siteUrl}/${localidad}/farmacias` : undefined;
  const title = `Farmacias en ${localidadData.nombre}`;
  const description = `Consultá el listado de farmacias en ${localidadData.nombre}, con direcciones, teléfonos disponibles y ubicación en el mapa.`;

  return {
    title,
    description,
    ...(canonical ? { alternates: { canonical } } : {}),
  };
}

export default async function FarmaciasLocalidadPage({ params }: Props) {
  const { localidad } = await params;
  const localidadData = await prisma.localidad.findUnique({
    where: { slug: localidad },
    select: { nombre: true },
  });

  if (!localidadData) notFound();

  const farmacias = await prisma.farmacia.findMany({
    where: {
      localidades: { some: { localidad: { slug: localidad } } },
    },
    select: {
      id: true,
      nombre: true,
      direccion: true,
      telefono: true,
      lat: true,
      lng: true,
    },
    orderBy: [{ nombre: 'asc' }, { id: 'asc' }],
  });

  if (farmacias.length === 0) notFound();

  const nombreLocalidad = localidadData.nombre;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? '';
  const pageUrl = siteUrl ? `${siteUrl}/${localidad}/farmacias` : undefined;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Farmacias en ${nombreLocalidad}`,
    ...(pageUrl ? { url: pageUrl } : {}),
    numberOfItems: farmacias.length,
    itemListElement: farmacias.map((farmacia, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Pharmacy',
        name: farmacia.nombre,
        address: {
          '@type': 'PostalAddress',
          ...(farmacia.direccion ? { streetAddress: farmacia.direccion } : {}),
          addressLocality: nombreLocalidad,
          addressCountry: 'AR',
        },
        ...(farmacia.telefono && farmacia.telefono !== '-'
          ? { telephone: farmacia.telefono }
          : {}),
        ...(Number.isFinite(farmacia.lat) && Number.isFinite(farmacia.lng)
          ? {
              geo: {
                '@type': 'GeoCoordinates',
                latitude: farmacia.lat,
                longitude: farmacia.lng,
              },
            }
          : {}),
      },
    })),
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <nav aria-label="Navegación" className="mb-5 text-sm text-slate-500">
          <Link href="/" className="underline underline-offset-2 hover:text-green-700">
            Inicio
          </Link>
          <span aria-hidden="true"> / </span>
          <span>Farmacias en {nombreLocalidad}</span>
        </nav>

        <header className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-800 sm:text-4xl">
            Farmacias en {nombreLocalidad}
          </h1>
          <p className="mt-3 leading-relaxed text-slate-600">
            Consultá el listado de farmacias de {nombreLocalidad}, con direcciones,
            teléfonos disponibles y enlaces para ubicar cada establecimiento.
          </p>
          <p className="mt-3 text-sm text-slate-600">
            ¿Buscás una farmacia abierta de guardia?{' '}
            <Link
              href={`/${localidad}/farmacias-de-turno`}
              className="font-semibold text-green-700 underline underline-offset-2 hover:text-green-900"
            >
              Ver farmacias de turno en {nombreLocalidad}
            </Link>
            .
          </p>
        </header>

        <p className="mb-4 text-sm font-medium text-slate-600">
          {farmacias.length} {farmacias.length === 1 ? 'farmacia disponible' : 'farmacias disponibles'}
        </p>

        <ol className="space-y-4">
          {farmacias.map((farmacia) => {
            const telefono = farmacia.telefono && farmacia.telefono !== '-' ? farmacia.telefono : null;
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${farmacia.nombre}, ${farmacia.direccion}, ${nombreLocalidad}, Argentina`
            )}`;

            return (
              <li
                key={farmacia.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h2 className="text-lg font-bold text-slate-800">{farmacia.nombre}</h2>
                <p className="mt-2 text-slate-600">
                  {farmacia.direccion || 'Dirección no disponible'}
                </p>
                {telefono && (
                  <p className="mt-1 text-slate-600">
                    Teléfono:{' '}
                    <a
                      href={`tel:${telefono.replace(/[^\d+]/g, '')}`}
                      className="underline underline-offset-2 hover:text-green-700"
                    >
                      {telefono}
                    </a>
                  </p>
                )}
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex font-semibold text-green-700 underline underline-offset-2 hover:text-green-900"
                >
                  Cómo llegar
                </a>
              </li>
            );
          })}
        </ol>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
    </main>
  );
}
