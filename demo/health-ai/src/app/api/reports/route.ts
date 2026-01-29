import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import HealthReport from '@/lib/models/HealthReport';
import { getCurrentUser } from '@/lib/auth';

// 获取报告列表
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
    const type = searchParams.get('type');
    const limit = parseInt(searchParams.get('limit') || '10');
    const page = parseInt(searchParams.get('page') || '1');
    
    await connectToDatabase();
    
    const query: Record<string, unknown> = { userId: currentUser.userId };
    if (type) {
      query.type = type;
    }
    
    const [reports, total] = await Promise.all([
      HealthReport.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('-context'), // 列表不返回完整context
      HealthReport.countDocuments(query),
    ]);
    
    return NextResponse.json({
      reports,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get reports error:', error);
    return NextResponse.json(
      { error: '获取报告失败' },
      { status: 500 }
    );
  }
}

// 保存报告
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
    
    if (!data.type || !data.title || !data.content) {
      return NextResponse.json(
        { error: '缺少必要字段' },
        { status: 400 }
      );
    }
    
    await connectToDatabase();
    
    const report = await HealthReport.create({
      ...data,
      userId: currentUser.userId,
    });
    
    return NextResponse.json({
      success: true,
      report,
    });
  } catch (error) {
    console.error('Create report error:', error);
    return NextResponse.json(
      { error: '保存报告失败' },
      { status: 500 }
    );
  }
}

// 删除报告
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
        { error: '缺少报告ID' },
        { status: 400 }
      );
    }
    
    await connectToDatabase();
    
    const result = await HealthReport.findOneAndDelete({
      _id: id,
      userId: currentUser.userId,
    });
    
    if (!result) {
      return NextResponse.json(
        { error: '报告不存在' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete report error:', error);
    return NextResponse.json(
      { error: '删除报告失败' },
      { status: 500 }
    );
  }
}

