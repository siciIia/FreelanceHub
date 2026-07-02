import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    const sort = searchParams.get('sort') || 'rating';

    const where: Record<string, unknown> = { role: { in: ['freelancer', 'both'] } };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { title: { contains: search } },
        { skills: { contains: search } },
      ];
    }

    if (category && category !== 'all') {
      where.portfolios = {
        some: { category },
      };
    }

    let freelancers;

    if (sort === 'rating') {
      // Fetch all and sort by rating in-memory since SQLite doesn't support computed sorts easily
      freelancers = await db.user.findMany({
        where,
        include: {
          ratingsReceived: { select: { score: true } },
          portfolios: {
            select: { id: true, title: true, imageUrl: true, category: true, technologies: true },
          },
          _count: {
            select: {
              ratingsReceived: true,
              responses: true,
            },
          },
        },
      });

      // Calculate average rating and sort
      freelancers = freelancers
        .map((f) => ({
          ...f,
          avgRating:
            f.ratingsReceived.length > 0
              ? f.ratingsReceived.reduce((sum, r) => sum + r.score, 0) / f.ratingsReceived.length
              : 0,
        }))
        .sort((a, b) => b.avgRating - a.avgRating);
    } else {
      freelancers = await db.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
          ratingsReceived: { select: { score: true } },
          portfolios: {
            select: { id: true, title: true, imageUrl: true, category: true, technologies: true },
          },
          _count: {
            select: {
              ratingsReceived: true,
              responses: true,
            },
          },
        },
      });

      freelancers = freelancers.map((f) => ({
        ...f,
        avgRating:
          f.ratingsReceived.length > 0
            ? f.ratingsReceived.reduce((sum, r) => sum + r.score, 0) / f.ratingsReceived.length
            : 0,
      }));
    }

    return NextResponse.json({ freelancers });
  } catch (error) {
    console.error('Error fetching freelancers:', error);
    return NextResponse.json({ error: 'Failed to fetch freelancers' }, { status: 500 });
  }
}
