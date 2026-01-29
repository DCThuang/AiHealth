import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import MoodLog from '@/lib/models/MoodLog';
import { getCurrentUser } from '@/lib/auth';

// 获取心情记录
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
      MoodLog.find(query)
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      MoodLog.countDocuments(query),
    ]);
    
    // 计算周统计
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);
    
    const weeklyLogs = await MoodLog.find({
      userId: currentUser.userId,
      date: { $gte: weekStart }
    }).sort({ date: 1 });
    
    // 按天聚合
    const weeklyData: { day: string; value: number; date: string }[] = [];
    const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const dayLogs = weeklyLogs.filter(log => {
        const logDate = new Date(log.date);
        return logDate >= date && logDate < nextDate;
      });
      
      const avgMood = dayLogs.length > 0
        ? dayLogs.reduce((sum, log) => sum + log.mood, 0) / dayLogs.length
        : 0;
      
      weeklyData.push({
        day: dayNames[date.getDay()],
        value: Math.round(avgMood * 10) / 10,
        date: date.toISOString().split('T')[0],
      });
    }
    
    return NextResponse.json({
      logs,
      weeklyData,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Get mood logs error:', error);
    return NextResponse.json({ error: '获取记录失败' }, { status: 500 });
  }
}

// 创建心情记录
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const data = await request.json();
    
    if (!data.mood) {
      return NextResponse.json({ error: '请选择心情评分' }, { status: 400 });
    }
    
    await connectToDatabase();
    
    // 检查今天是否已有记录
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const existingLog = await MoodLog.findOne({
      userId: currentUser.userId,
      date: { $gte: today, $lt: tomorrow },
    });
    
    if (existingLog) {
      Object.assign(existingLog, data);
      await existingLog.save();
      return NextResponse.json({ success: true, log: existingLog, message: '今日记录已更新' });
    }
    
    const log = await MoodLog.create({
      ...data,
      userId: currentUser.userId,
      date: new Date(),
    });
    
    return NextResponse.json({ success: true, log, message: '心情记录已保存' });
  } catch (error) {
    console.error('Create mood log error:', error);
    return NextResponse.json({ error: '创建记录失败' }, { status: 500 });
  }
}

