import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import RehabExercise from '@/lib/models/RehabExercise';
import { getCurrentUser } from '@/lib/auth';

// 获取康复计划
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';
    
    await connectToDatabase();
    
    const query: Record<string, unknown> = { userId: currentUser.userId };
    if (activeOnly) query.isActive = true;
    
    const plans = await RehabExercise.find(query).sort({ createdAt: -1 });
    
    return NextResponse.json({ plans });
  } catch (error) {
    console.error('Get rehab plans error:', error);
    return NextResponse.json({ error: '获取记录失败' }, { status: 500 });
  }
}

// 创建康复计划
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const data = await request.json();
    
    if (!data.condition) {
      return NextResponse.json({ error: '请填写康复症状/病情' }, { status: 400 });
    }
    
    await connectToDatabase();
    
    const plan = await RehabExercise.create({
      ...data,
      userId: currentUser.userId,
      startDate: data.startDate || new Date(),
      isActive: true,
    });
    
    return NextResponse.json({ success: true, plan });
  } catch (error) {
    console.error('Create rehab plan error:', error);
    return NextResponse.json({ error: '创建计划失败' }, { status: 500 });
  }
}

// 更新康复计划（添加进度）
export async function PUT(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const data = await request.json();
    const { id, progress, ...updateData } = data;
    
    if (!id) {
      return NextResponse.json({ error: '缺少计划ID' }, { status: 400 });
    }
    
    await connectToDatabase();
    
    const plan = await RehabExercise.findOne({ _id: id, userId: currentUser.userId });
    
    if (!plan) {
      return NextResponse.json({ error: '计划不存在' }, { status: 404 });
    }
    
    // 如果有进度更新，添加到progress数组
    if (progress) {
      plan.progress.push({
        date: new Date(),
        ...progress,
      });
      plan.currentPainLevel = progress.painLevel;
    }
    
    Object.assign(plan, updateData);
    await plan.save();
    
    return NextResponse.json({ success: true, plan });
  } catch (error) {
    console.error('Update rehab plan error:', error);
    return NextResponse.json({ error: '更新计划失败' }, { status: 500 });
  }
}

// 删除康复计划
export async function DELETE(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: '缺少计划ID' }, { status: 400 });
    }
    
    await connectToDatabase();
    
    await RehabExercise.findOneAndDelete({ _id: id, userId: currentUser.userId });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete rehab plan error:', error);
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}

