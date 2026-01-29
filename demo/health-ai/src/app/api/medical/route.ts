import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import MedicalVisit from '@/lib/models/MedicalVisit';
import { getCurrentUser } from '@/lib/auth';

// 获取就医记录
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const status = searchParams.get('status');
    
    await connectToDatabase();
    
    if (id) {
      const visit = await MedicalVisit.findOne({ _id: id, userId: currentUser.userId });
      return NextResponse.json({ visit });
    }
    
    const query: Record<string, unknown> = { userId: currentUser.userId };
    if (status) query.status = status;
    
    const visits = await MedicalVisit.find(query).sort({ appointmentDate: -1 });
    
    return NextResponse.json({ visits });
  } catch (error) {
    console.error('Get medical visits error:', error);
    return NextResponse.json({ error: '获取记录失败' }, { status: 500 });
  }
}

// 创建就医记录
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const data = await request.json();
    
    if (!data.hospital || !data.department || !data.appointmentDate) {
      return NextResponse.json({ error: '请填写医院、科室和预约时间' }, { status: 400 });
    }
    
    await connectToDatabase();
    
    // 自动生成需要准备的文件列表
    const defaultDocuments = [
      { type: 'id_card', name: '身份证', prepared: false },
      { type: 'medical_card', name: '医保卡', prepared: false },
      { type: 'previous_records', name: '既往病历', prepared: false },
    ];
    
    const visit = await MedicalVisit.create({
      ...data,
      userId: currentUser.userId,
      status: 'planned',
      documents: data.documents || defaultDocuments,
    });
    
    return NextResponse.json({ success: true, visit });
  } catch (error) {
    console.error('Create medical visit error:', error);
    return NextResponse.json({ error: '创建失败' }, { status: 500 });
  }
}

// 更新就医记录
export async function PUT(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const data = await request.json();
    const { id, ...updateData } = data;
    
    if (!id) {
      return NextResponse.json({ error: '缺少记录ID' }, { status: 400 });
    }
    
    await connectToDatabase();
    
    const visit = await MedicalVisit.findOneAndUpdate(
      { _id: id, userId: currentUser.userId },
      updateData,
      { new: true }
    );
    
    if (!visit) {
      return NextResponse.json({ error: '记录不存在' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, visit });
  } catch (error) {
    console.error('Update medical visit error:', error);
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}

// 删除就医记录
export async function DELETE(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: '缺少记录ID' }, { status: 400 });
    }
    
    await connectToDatabase();
    
    await MedicalVisit.findOneAndDelete({ _id: id, userId: currentUser.userId });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete medical visit error:', error);
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}

