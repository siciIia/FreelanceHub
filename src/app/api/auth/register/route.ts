import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { name, email, password, role, title, location } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Заполните все обязательные поля' }, { status: 400 });
    }

    // Check if user exists
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'Пользователь с таким email уже существует' }, { status: 409 });
    }

    // Create avatar from initials using dicebear
    const seed = name.replace(/\s/g, '');
    const avatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;

    const user = await db.user.create({
      data: {
        name,
        email,
        avatar,
        role: role || 'freelancer',
        title: title || '',
        location: location || '',
      },
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        title: user.title,
        role: user.role,
        location: user.location,
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'Ошибка регистрации' }, { status: 500 });
  }
}
