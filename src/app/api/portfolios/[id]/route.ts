import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const portfolio = await db.portfolio.findUnique({
      where: { id },
      include: {
        freelancer: {
          include: {
            ratingsReceived: { select: { score: true } },
          },
        },
      },
    });

    if (!portfolio) {
      return NextResponse.json({ error: 'Портфолио не найдено' }, { status: 404 });
    }

    const avgRating = portfolio.freelancer.ratingsReceived.length > 0
      ? portfolio.freelancer.ratingsReceived.reduce((s, r) => s + r.score, 0) / portfolio.freelancer.ratingsReceived.length
      : 0;

    return NextResponse.json({ portfolio, avgRating });
  } catch (error) {
    console.error('Error fetching portfolio:', error);
    return NextResponse.json({ error: 'Failed to fetch portfolio' }, { status: 500 });
  }
}
