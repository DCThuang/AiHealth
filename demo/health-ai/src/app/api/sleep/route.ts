import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import SleepLog from '@/lib/models/SleepLog';
import { getCurrentUser } from '@/lib/auth';

// 获取睡眠记录
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const page = parseInt(searchParams.get('page') || '1');
    const days = parseInt(searchParams.get('days') || '7');
    
    await connectToDatabase();
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const query = { 
      userId: currentUser.userId,
      date: { $gte: startDate }
    };
    
    const [logs, total] = await Promise.all([
      SleepLog.find(query)
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      SleepLog.countDocuments(query),
    ]);
    
    return NextResponse.json({
      logs,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Get sleep logs error:', error);
    return NextResponse.json({ error: '获取记录失败' }, { status: 500 });
  }
}

// 创建睡眠记录
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const data = await request.json();
    
    await connectToDatabase();
    
    // 检查今天是否已有记录
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const existingLog = await SleepLog.findOne({
      userId: currentUser.userId,
      date: { $gte: today, $lt: tomorrow },
    });
    
    if (existingLog) {
      Object.assign(existingLog, data);
      await existingLog.save();
      return NextResponse.json({ success: true, log: existingLog, message: '今日记录已更新' });
    }
    
    const log = await SleepLog.create({
      ...data,
      userId: currentUser.userId,
      date: new Date(),
    });
    
    return NextResponse.json({ success: true, log, message: '记录创建成功' });
  } catch (error) {
    console.error('Create sleep log error:', error);
    return NextResponse.json({ error: '创建记录失败' }, { status: 500 });
  }
}

