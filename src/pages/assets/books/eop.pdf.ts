import type { APIRoute } from 'astro';
import { officialPdf } from '../../../lab/eop-book';

export const GET: APIRoute = async () => {
  const pdf = await fetch(officialPdf, { signal: AbortSignal.timeout(20000) });
  if (!pdf.ok || !pdf.headers.get('content-type')?.includes('application/pdf')) {
    throw new Error(`The official EoP PDF could not be loaded (${pdf.status})`);
  }
  return new Response(await pdf.arrayBuffer(), {
    headers: { 'content-type': 'application/pdf' },
  });
};
