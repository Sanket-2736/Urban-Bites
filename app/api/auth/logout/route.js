import { clearTokenCookie } from '@/lib/jwt';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    // Clear the token cookie
    await clearTokenCookie();

    return NextResponse.json(
      { message: 'Logout successful' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Logout failed' },
      { status: 500 }
    );
  }
}
