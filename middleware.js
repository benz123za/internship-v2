// middleware.js
import { NextResponse } from 'next/server';

export function middleware(req) {
  const user = req.cookies.get('user'); // หรือดึงจาก session อื่นๆ
  const { pathname } = req.nextUrl;

  if (!user && pathname.startsWith('/post2')) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}
