// Pages left open from the alpha still ask here. An empty answer leaves them as they are until a reload.
export async function GET() {
  return new Response(null, { status: 204, headers: { 'Netlify-CDN-Cache-Control': 'public, s-maxage=300' } });
}
