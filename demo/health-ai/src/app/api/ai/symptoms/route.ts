import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { analyzeSymptoms } from '@/lib/ai-service';

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      );
    }
    
    const { symptoms, context } = await request.json();
    
    if (!symptoms || symptoms.length === 0) {
      return NextResponse.json(
        { error: '请选择至少一个症状' },
        { status: 400 }
      );
    }
    
    const response = await analyzeSymptoms(symptoms, context);
    
    return NextResponse.json({
      success: true,
      analysis: response.content,
      provider: response.provider,
    });
  } catch (error) {
    console.error('Symptoms analysis error:', error);
    return NextResponse.json(
      { error: '症状分析失败，请稍后重试' },
      { status: 500 }
    );
  }
}

