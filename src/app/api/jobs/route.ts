import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const budgetMin = searchParams.get('budgetMin');
    const budgetMax = searchParams.get('budgetMax');
    const sort = searchParams.get('sort') || 'newest';

    const where: Record<string, unknown> = { status: 'open' };

    if (category && category !== 'all') {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (budgetMin) {
      where.budget = { ...(where.budget as Record<string, unknown> | undefined), gte: Number(budgetMin) };
    }

    if (budgetMax) {
      where.budget = { ...(where.budget as Record<string, unknown> | undefined), lte: Number(budgetMax) };
    }

    const orderBy: Record<string, string> =
      sort === 'budget_asc'
        ? { budget: 'asc' }
        : sort === 'budget_desc'
        ? { budget: 'desc' }
        : { createdAt: 'desc' };

    const jobs = await db.job.findMany({
      where,
      orderBy,
      include: {
        client: {
          select: { id: true, name: true, avatar: true, title: true },
        },
        responses: {
          include: {
            freelancer: {
              select: { id: true, name: true, avatar: true, title: true, hourlyRate: true },
            },
          },
        },
        _count: {
          select: { responses: true },
        },
      },
    });

    return NextResponse.json({ jobs });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description, category, budget, budgetType, deadline, skills, clientId } = body;

    if (!title || !description || !clientId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const job = await db.job.create({
      data: {
        title,
        description,
        category: category || '',
        budget: budget || 0,
        budgetType: budgetType || 'fixed',
        deadline: deadline || '',
        status: 'open',
        skills: skills ? JSON.stringify(skills) : '[]',
        clientId,
      },
      include: {
        client: {
          select: { id: true, name: true, avatar: true, title: true },
        },
      },
    });

    return NextResponse.json({ job }, { status: 201 });
  } catch (error) {
    console.error('Error creating job:', error);
    return NextResponse.json({ error: 'Failed to create job' }, { status: 500 });
  }
}
