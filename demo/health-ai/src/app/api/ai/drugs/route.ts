import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { checkDrugInteractions } from '@/lib/ai-service';

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      );
    }
    
    const { drugs } = await request.json();
    
    if (!drugs || drugs.length < 2) {
      return NextResponse.json(
        { error: '请输入至少两种药物进行检查' },
        { status: 400 }
      );
    }
    
    const response = await checkDrugInteractions(drugs);
    
    return NextResponse.json({
      success: true,
      analysis: response.content,
      provider: response.provider,
    });
  } catch (error) {
    console.error('Drug interaction check error:', error);
    return NextResponse.json(
      { error: '药物检查失败，请稍后重试' },
      { status: 500 }
    );
  }
}

