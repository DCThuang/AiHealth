import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Medication from '@/lib/models/Medication';
import { getCurrentUser } from '@/lib/auth';

// 获取药物列表
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';
    
    await connectToDatabase();
    
    const query: Record<string, unknown> = { userId: currentUser.userId };
    if (activeOnly) {
      query.isActive = true;
    }
    
    const medications = await Medication.find(query).sort({ createdAt: -1 });
    
    return NextResponse.json({ medications });
  } catch (error) {
    console.error('Get medications error:', error);
    return NextResponse.json(
      { error: '获取药物列表失败' },
      { status: 500 }
    );
  }
}

// 添加药物
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      );
    }
    
    const data = await request.json();
    
    if (!data.name || !data.dosage || !data.frequency) {
      return NextResponse.json(
        { error: '请填写药物名称、剂量和频率' },
        { status: 400 }
      );
    }
    
    await connectToDatabase();
    
    const medication = await Medication.create({
      ...data,
      userId: currentUser.userId,
      startDate: data.startDate || new Date(),
      isActive: true,
    });
    
    return NextResponse.json({
      success: true,
      medication,
    });
  } catch (error) {
    console.error('Create medication error:', error);
    return NextResponse.json(
      { error: '添加药物失败' },
      { status: 500 }
    );
  }
}

// 更新药物
export async function PUT(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      );
    }
    
    const data = await request.json();
    const { id, ...updateData } = data;
    
    if (!id) {
      return NextResponse.json(
        { error: '缺少药物ID' },
        { status: 400 }
      );
    }
    
    await connectToDatabase();
    
    const medication = await Medication.findOneAndUpdate(
      { _id: id, userId: currentUser.userId },
      updateData,
      { new: true }
    );
    
    if (!medication) {
      return NextResponse.json(
        { error: '药物不存在' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      medication,
    });
  } catch (error) {
    console.error('Update medication error:', error);
    return NextResponse.json(
      { error: '更新药物失败' },
      { status: 500 }
    );
  }
}

// 删除药物
export async function DELETE(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: '缺少药物ID' },
        { status: 400 }
      );
    }
    
    await connectToDatabase();
    
    const result = await Medication.findOneAndDelete({
      _id: id,
      userId: currentUser.userId,
    });
    
    if (!result) {
      return NextResponse.json(
        { error: '药物不存在' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete medication error:', error);
    return NextResponse.json(
      { error: '删除药物失败' },
      { status: 500 }
    );
  }
}

