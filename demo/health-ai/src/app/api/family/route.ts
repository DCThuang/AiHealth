import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import FamilyMember from '@/lib/models/FamilyCare';
import { getCurrentUser } from '@/lib/auth';

// 获取家人列表
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    await connectToDatabase();
    
    if (id) {
      const member = await FamilyMember.findOne({ _id: id, caregiverId: currentUser.userId });
      return NextResponse.json({ member });
    }
    
    const members = await FamilyMember.find({ 
      caregiverId: currentUser.userId,
      isActive: true 
    }).sort({ createdAt: -1 });
    
    return NextResponse.json({ members });
  } catch (error) {
    console.error('Get family members error:', error);
    return NextResponse.json({ error: '获取记录失败' }, { status: 500 });
  }
}

// 添加家人
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const data = await request.json();
    
    if (!data.name || !data.relationship) {
      return NextResponse.json({ error: '请填写姓名和关系' }, { status: 400 });
    }
    
    await connectToDatabase();
    
    const member = await FamilyMember.create({
      ...data,
      caregiverId: currentUser.userId,
      isActive: true,
    });
    
    return NextResponse.json({ success: true, member });
  } catch (error) {
    console.error('Create family member error:', error);
    return NextResponse.json({ error: '添加失败' }, { status: 500 });
  }
}

// 更新家人信息/添加每日签到
export async function PUT(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const data = await request.json();
    const { id, checkin, ...updateData } = data;
    
    if (!id) {
      return NextResponse.json({ error: '缺少家人ID' }, { status: 400 });
    }
    
    await connectToDatabase();
    
    const member = await FamilyMember.findOne({ _id: id, caregiverId: currentUser.userId });
    
    if (!member) {
      return NextResponse.json({ error: '家人不存在' }, { status: 404 });
    }
    
    // 如果是每日签到
    if (checkin) {
      member.dailyCheckins.push({
        date: new Date(),
        ...checkin,
      });
      
      // 检查是否需要发送警报
      const alerts = [];
      if (checkin.bloodPressure) {
        const { systolic, diastolic } = checkin.bloodPressure;
        if (systolic > 140 || diastolic > 90) {
          alerts.push({
            date: new Date(),
            type: 'blood_pressure',
            message: `血压偏高: ${systolic}/${diastolic} mmHg`,
            severity: systolic > 160 || diastolic > 100 ? 'high' : 'medium',
            acknowledged: false,
          });
        }
      }
      if (checkin.bloodSugar && checkin.bloodSugar > 7.0) {
        alerts.push({
          date: new Date(),
          type: 'blood_sugar',
          message: `血糖偏高: ${checkin.bloodSugar} mmol/L`,
          severity: checkin.bloodSugar > 11.1 ? 'high' : 'medium',
          acknowledged: false,
        });
      }
      if (checkin.mood && checkin.mood <= 2) {
        alerts.push({
          date: new Date(),
          type: 'mood',
          message: '情绪低落，请关注',
          severity: 'medium',
          acknowledged: false,
        });
      }
      
      if (alerts.length > 0) {
        member.alerts.push(...alerts);
      }
    }
    
    Object.assign(member, updateData);
    await member.save();
    
    return NextResponse.json({ success: true, member });
  } catch (error) {
    console.error('Update family member error:', error);
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}

// 删除家人
export async function DELETE(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: '缺少家人ID' }, { status: 400 });
    }
    
    await connectToDatabase();
    
    await FamilyMember.findOneAndUpdate(
      { _id: id, caregiverId: currentUser.userId },
      { isActive: false }
    );
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete family member error:', error);
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}

