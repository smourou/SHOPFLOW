import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes protégées par rôle
const PROTECTED_ROUTES: Record<string, string[]> = {
  '/admin': ['ADMIN'],
  '/seller': ['SELLER'],
  '/customer': ['CUSTOMER'],
  '/profile': ['ADMIN', 'SELLER', 'CUSTOMER'],
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Vérifier si la route est protégée
  const matchedPrefix = Object.keys(PROTECTED_ROUTES).find((prefix) =>
    pathname.startsWith(prefix)
  );

  if (!matchedPrefix) return NextResponse.next();

  // Lire le token depuis les cookies (si SSR) ou laisser le client gérer
  // En App Router avec localStorage, la protection côté client suffit pour la démo
  // Ici on laisse passer et le composant redirige si non authentifié
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/seller/:path*', '/customer/:path*', '/profile/:path*'],
};
