import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { score, review, raterId, ratedId, jobId } = body;

    if (!score || !raterId || !ratedId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (score < 1 || score > 5) {
      return NextResponse.json({ error: 'Score must be between 1 and 5' }, { status: 400 });
    }

    const rating = await db.rating.create({
      data: {
        score,
        review: review || '',
        raterId,
        ratedId,
        jobId: jobId || '',
      },
      include: {
        rater: {
          select: { id: true, name: true, avatar: true },
        },
        rated: {
          select: { id: true, name: true, avatar: true },
        },
      },
    });

    return NextResponse.json({ rating }, { status: 201 });
  } catch (error) {
    console.error('Error creating rating:', error);
    return NextResponse.json({ error: 'Failed to create rating' }, { status: 500 });
  }
}
