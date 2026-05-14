import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-educontrol';
const secretKey = new TextEncoder().encode(JWT_SECRET);

export async function middleware(request: NextRequest) {
  const session = request.cookies.get('session')?.value;

  const { pathname } = request.nextUrl;

  // Rutas públicas
  if (pathname.startsWith('/login') || pathname === '/') {
    // Si ya está logueado, redirigir a su panel
    if (session) {
      try {
        const { payload } = await jwtVerify(session, secretKey);
        const role = payload.role as string;
        
        if (role === 'ADMIN') return NextResponse.redirect(new URL('/admin', request.url));
        if (role === 'TEACHER') return NextResponse.redirect(new URL('/teacher', request.url));
        if (role === 'STUDENT') return NextResponse.redirect(new URL('/student', request.url));
      } catch (error) {
        // Token inválido, ignorar y dejarlo en login
      }
    }
    return NextResponse.next();
  }

  // Rutas protegidas
  if (!session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const { payload } = await jwtVerify(session, secretKey);
    const role = payload.role as string;

    // Validación de roles
    if (pathname.startsWith('/admin') && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
    if (pathname.startsWith('/teacher') && role !== 'TEACHER') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
    if (pathname.startsWith('/student') && role !== 'STUDENT') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }

    return NextResponse.next();
  } catch (error) {
    // Token inválido o expirado
    return NextResponse.redirect(new URL('/login', request.url));
  }
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
