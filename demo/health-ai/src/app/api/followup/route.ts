import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import FollowUp from '@/lib/models/FollowUp';
import { getCurrentUser } from '@/lib/auth';

// 获取随访记录
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const activeOnly = searchParams.get('active') === 'true';
    
    await connectToDatabase();
    
    if (id) {
      const followup = await FollowUp.findOne({ _id: id, userId: currentUser.userId });
      return NextResponse.json({ followup });
    }
    
    const query: Record<string, unknown> = { userId: currentUser.userId };
    if (activeOnly) query.isActive = true;
    
    const followups = await FollowUp.find(query).sort({ procedureDate: -1 });
    
    return NextResponse.json({ followups });
  } catch (error) {
    console.error('Get followups error:', error);
    return NextResponse.json({ error: '获取记录失败' }, { status: 500 });
  }
}

// 创建随访记录
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const data = await request.json();
    
    if (!data.procedureType || !data.procedureDate) {
      return NextResponse.json({ error: '请填写手术/治疗类型和日期' }, { status: 400 });
    }
    
    await connectToDatabase();
    
    const followup = await FollowUp.create({
      ...data,
      userId: currentUser.userId,
      phase: 'acute',
      isActive: true,
    });
    
    return NextResponse.json({ success: true, followup });
  } catch (error) {
    console.error('Create followup error:', error);
    return NextResponse.json({ error: '创建失败' }, { status: 500 });
  }
}

// 更新随访记录/添加检查点
export async function PUT(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const data = await request.json();
    const { id, checkpoint, ...updateData } = data;
    
    if (!id) {
      return NextResponse.json({ error: '缺少随访ID' }, { status: 400 });
    }
    
    await connectToDatabase();
    
    const followup = await FollowUp.findOne({ _id: id, userId: currentUser.userId });
    
    if (!followup) {
      return NextResponse.json({ error: '随访记录不存在' }, { status: 404 });
    }
    
    // 如果是添加检查点
    if (checkpoint) {
      followup.checkpoints.push({
        date: new Date(),
        ...checkpoint,
      });
      
      // 根据天数自动更新阶段
      const daysSinceProcedure = Math.floor(
        (Date.now() - new Date(followup.procedureDate).getTime()) / (1000 * 60 * 60 * 24)
      );
      
      if (daysSinceProcedure <= 7) {
        followup.phase = 'acute';
      } else if (daysSinceProcedure <= 30) {
        followup.phase = 'recovery';
      } else {
        followup.phase = 'maintenance';
      }
    }
    
    Object.assign(followup, updateData);
    await followup.save();
    
    return NextResponse.json({ success: true, followup });
  } catch (error) {
    console.error('Update followup error:', error);
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}

// 删除随访记录
export async function DELETE(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: '缺少随访ID' }, { status: 400 });
    }
    
    await connectToDatabase();
    
    await FollowUp.findOneAndDelete({ _id: id, userId: currentUser.userId });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete followup error:', error);
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}

