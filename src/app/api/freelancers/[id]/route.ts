import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const freelancer = await db.user.findUnique({
      where: { id },
      include: {
        ratingsReceived: {
          include: {
            rater: {
              select: { id: true, name: true, avatar: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        portfolios: {
          orderBy: { createdAt: 'desc' },
        },
        responses: {
          include: {
            job: {
              select: { id: true, title: true, status: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: {
            ratingsReceived: true,
            responses: true,
            portfolios: true,
          },
        },
      },
    });

    if (!freelancer) {
      return NextResponse.json({ error: 'Freelancer not found' }, { status: 404 });
    }

    const avgRating =
      freelancer.ratingsReceived.length > 0
        ? freelancer.ratingsReceived.reduce((sum, r) => sum + r.score, 0) / freelancer.ratingsReceived.length
        : 0;

    return NextResponse.json({ freelancer, avgRating });
  } catch (error) {
    console.error('Error fetching freelancer:', error);
    return NextResponse.json({ error: 'Failed to fetch freelancer' }, { status: 500 });
  }
}
