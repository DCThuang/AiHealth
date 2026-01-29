import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { callAI, HEALTH_SYSTEM_PROMPT } from '@/lib/ai-service';

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json(
        { error: '请先登录' },
        { status: 401 }
      );
    }
    
    const { message, context } = await request.json();
    
    if (!message) {
      return NextResponse.json(
        { error: '请输入您的问题' },
        { status: 400 }
      );
    }
    
    // 构建带上下文的消息
    let fullMessage = message;
    if (context) {
      fullMessage = `${context}\n\n用户问题：${message}`;
    }
    
    const response = await callAI(
      [{ role: 'user', content: fullMessage }],
      HEALTH_SYSTEM_PROMPT
    );
    
    return NextResponse.json({
      success: true,
      response: response.content,
      provider: response.provider,
      model: response.model,
    });
  } catch (error) {
    console.error('AI analyze error:', error);
    return NextResponse.json(
      { error: 'AI分析失败，请稍后重试' },
      { status: 500 }
    );
  }
}

