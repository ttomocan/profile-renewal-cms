// Keep Search Console verification scoped to the Vercel URL-prefix property.
export function GET(request: Request) {
  if (request.headers.get('host') !== 'profile-renewal-cms.vercel.app') {
    return new Response(null, { status: 404 });
  }

  return new Response('google-site-verification: google11b2b4b33ec8afba.html', {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
