// PDF 导出工具函数

// 报告类型映射
export const reportTypeNames: Record<string, string> = {
  diary: '健康日记',
  medication: '用药分析',
  mental: '心理咨询',
  sleep: '睡眠分析',
  rehab: '康复指导',
  family: '家人关爱',
  followup: '康复随访',
  medical: '就医助手',
  emergency: '急救指南',
  general: '健康报告',
};

interface ExportOptions {
  title: string;
  content: string;
  type?: string;
  date?: Date;
  provider?: string;
}

// 将 Markdown 转换为简单 HTML
function markdownToHtml(markdown: string): string {
  let html = markdown;
  
  // 标题
  html = html.replace(/^### (.+)$/gm, '<h3 style="color: #1A2E35; font-size: 16px; font-weight: 600; margin: 20px 0 10px 0;">$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2 style="color: #1A2E35; font-size: 18px; font-weight: 600; margin: 24px 0 12px 0;">$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1 style="color: #1A2E35; font-size: 22px; font-weight: 600; margin: 28px 0 14px 0;">$1</h1>');
  
  // 加粗
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong style="color: #1A2E35; font-weight: 600;">$1</strong>');
  
  // 斜体
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  
  // 无序列表
  html = html.replace(/^- (.+)$/gm, '<li style="margin: 6px 0; padding-left: 8px;">$1</li>');
  html = html.replace(/(<li.*<\/li>\n?)+/g, '<ul style="margin: 12px 0; padding-left: 24px; list-style-type: disc;">$&</ul>');
  
  // 有序列表
  html = html.replace(/^\d+\. (.+)$/gm, '<li style="margin: 6px 0; padding-left: 8px;">$1</li>');
  
  // 段落
  html = html.replace(/^(?!<[hulo]|<li)(.+)$/gm, '<p style="margin: 12px 0; line-height: 1.8;">$1</p>');
  
  // 清理多余换行
  html = html.replace(/\n\n+/g, '\n');
  
  return html;
}

// 生成 PDF 内容 HTML
export function generatePdfHtml(options: ExportOptions): string {
  const { title, content, type = 'general', date = new Date(), provider = 'AI' } = options;
  const typeName = reportTypeNames[type] || '健康报告';
  const dateStr = date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  
  const contentHtml = markdownToHtml(content);
  
  return `
    <div style="
      padding: 40px;
      font-family: 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
      max-width: 800px;
      margin: 0 auto;
      background: white;
      color: #1A2E35;
      line-height: 1.6;
    ">
      <!-- 页眉 -->
      <div style="
        text-align: center;
        margin-bottom: 30px;
        padding-bottom: 20px;
        border-bottom: 3px solid #2D9D78;
      ">
        <div style="
          display: inline-block;
          background: linear-gradient(135deg, #2D9D78, #4A90A4);
          color: white;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
          margin-bottom: 16px;
        ">
          ${typeName}
        </div>
        <h1 style="
          color: #1A2E35;
          font-size: 24px;
          font-weight: 600;
          margin: 0 0 12px 0;
        ">${title}</h1>
        <p style="
          color: #5A6B72;
          font-size: 14px;
          margin: 0;
        ">
          生成时间：${dateStr}
        </p>
      </div>
      
      <!-- 内容 -->
      <div style="
        line-height: 1.8;
        color: #1A2E35;
        font-size: 14px;
      ">
        ${contentHtml}
      </div>
      
      <!-- 页脚 -->
      <div style="
        margin-top: 40px;
        padding-top: 20px;
        border-top: 1px solid #E2E8E6;
        text-align: center;
      ">
        <p style="
          color: #8A9BA3;
          font-size: 11px;
          margin: 0 0 8px 0;
        ">
          由 AI 健康助手生成 | ${provider}
        </p>
        <p style="
          color: #F5A623;
          font-size: 11px;
          margin: 0;
        ">
          ⚠️ 此报告仅供参考，如有健康问题请咨询专业医生
        </p>
      </div>
    </div>
  `;
}

// 导出 PDF
export async function exportToPdf(options: ExportOptions): Promise<void> {
  // 动态导入 html2pdf.js (仅在客户端)
  const html2pdf = (await import('html2pdf.js')).default;
  
  const html = generatePdfHtml(options);
  
  // 创建临时元素
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  document.body.appendChild(tempDiv);
  
  const { title, type = 'general', date = new Date() } = options;
  const typeName = reportTypeNames[type] || '健康报告';
  const dateStr = date.toLocaleDateString('zh-CN').replace(/\//g, '-');
  const filename = `${typeName}_${dateStr}`;
  
  const opt = {
    margin: [10, 10, 10, 10],
    filename: `${filename}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { 
      scale: 2, 
      useCORS: true,
      letterRendering: true,
      backgroundColor: '#ffffff',
    },
    jsPDF: { 
      unit: 'mm', 
      format: 'a4', 
      orientation: 'portrait' as const,
    },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
  };
  
  try {
    await html2pdf().set(opt).from(tempDiv).save();
  } finally {
    document.body.removeChild(tempDiv);
  }
}

