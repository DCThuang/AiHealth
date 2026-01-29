import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import SymptomLog from '@/lib/models/SymptomLog';
import { getCurrentUser } from '@/lib/auth';

// 获取健康日记列表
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
    const limit = parseInt(searchParams.get('limit') || '10');
    const page = parseInt(searchParams.get('page') || '1');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    
    await connectToDatabase();
    
    const query: Record<string, unknown> = { userId: currentUser.userId };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) (query.date as Record<string, Date>).$gte = new Date(startDate);
      if (endDate) (query.date as Record<string, Date>).$lte = new Date(endDate);
    }
    
    const [logs, total] = await Promise.all([
      SymptomLog.find(query)
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      SymptomLog.countDocuments(query),
    ]);
    
    return NextResponse.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get diary error:', error);
    return NextResponse.json(
      { error: '获取日记失败' },
      { status: 500 }
    );
  }
}

// 创建健康日记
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
    
    await connectToDatabase();
    
    // 检查今天是否已有记录
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const existingLog = await SymptomLog.findOne({
      userId: currentUser.userId,
      date: { $gte: today, $lt: tomorrow },
    });
    
    if (existingLog) {
      // 更新现有记录
      Object.assign(existingLog, data);
      await existingLog.save();
      
      return NextResponse.json({
        success: true,
        log: existingLog,
        message: '今日记录已更新',
      });
    }
    
    // 创建新记录
    const log = await SymptomLog.create({
      ...data,
      userId: currentUser.userId,
      date: new Date(),
    });
    
    return NextResponse.json({
      success: true,
      log,
      message: '记录创建成功',
    });
  } catch (error) {
    console.error('Create diary error:', error);
    return NextResponse.json(
      { error: '创建日记失败' },
      { status: 500 }
    );
  }
}

