import { NextResponse } from 'next/server';

export function middleware(req) {
  const user = req.cookies.get('user'); // ดึงจาก session หรือ cookie อื่นๆ
  const { pathname } = req.nextUrl;

  if (user && pathname === '/') {
    console.log('Redirecting to /home');
    return NextResponse.redirect(new URL('/home', req.url));
  }

  if (!user && pathname.startsWith('/post2')) {
    console.log('Redirecting to /');
    return NextResponse.redirect(new URL('/', req.url));
  }
  if (user && pathname === '/login') {
    console.log('Redirecting to /home');
    return NextResponse.redirect(new URL('/home', req.url));
  }
  if (user && pathname === '/register') {
    console.log('Redirecting to /home');
    return NextResponse.redirect(new URL('/home', req.url));
  }

  return NextResponse.next();
}
