import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const responses = await db.response.findMany({
      where: { jobId: id },
      include: {
        freelancer: {
          include: {
            ratingsReceived: {
              select: { score: true, review: true, createdAt: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ responses });
  } catch (error) {
    console.error('Error fetching responses:', error);
    return NextResponse.json({ error: 'Failed to fetch responses' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { message, price, duration, freelancerId } = body;

    if (!message || !freelancerId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const response = await db.response.create({
      data: {
        message,
        price: price || 0,
        duration: duration || '',
        status: 'pending',
        jobId: id,
        freelancerId,
      },
      include: {
        freelancer: {
          select: { id: true, name: true, avatar: true, title: true, hourlyRate: true },
        },
      },
    });

    return NextResponse.json({ response }, { status: 201 });
  } catch (error) {
    console.error('Error creating response:', error);
    return NextResponse.json({ error: 'Failed to create response' }, { status: 500 });
  }
}
