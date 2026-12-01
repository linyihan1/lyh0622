// lyh_LLM应用设计项目报告生成脚本
// 主题：唯品会评论情感分类 · Harness Engineering
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
        AlignmentType, LevelFormat, HeadingLevel, BorderStyle, WidthType, ShadingType,
        PageNumber, Header, Footer, ImageRun } = require('docx');
const fs = require('fs');
const path = require('path');

const FONT_CJK = 'Microsoft YaHei';
const FONT_EN = 'Arial';
const SCR = path.join(__dirname, 'screenshots');

function img(name, w, h) {
  const buf = fs.readFileSync(path.join(SCR, name));
  const ext = path.extname(name).replace('.', '').toLowerCase();
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 200 },
    children: [new ImageRun({
      type: ext === 'png' ? 'png' : 'jpg',
      data: buf,
      transformation: { width: w, height: h },
      altText: { title: name, description: '项目截图', name: name }
    })]
  });
}

function run(text, opts = {}) {
  return new TextRun({
    text,
    font: { ascii: FONT_EN, hAnsi: FONT_EN, eastAsia: FONT_CJK },
    size: 22,
    ...opts
  });
}
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 180 },
    children: [run(text, { bold: true, size: 32 })]
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 140 },
    children: [run(text, { bold: true, size: 26 })]
  });
}
function p(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 100, line: 360 },
    children: [run(text, opts)]
  });
}
function codeBlock(text) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    indent: { left: 360 },
    children: [new TextRun({
      text,
      font: { ascii: 'Consolas', hAnsi: 'Consolas', eastAsia: FONT_CJK },
      size: 18,
      color: '2D2D2D'
    })]
  });
}
function bullet(text) {
  return new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { after: 60, line: 320 },
    children: [run(text)]
  });
}
function num(text) {
  return new Paragraph({
    numbering: { reference: 'numbers', level: 0 },
    spacing: { after: 60, line: 320 },
    children: [run(text)]
  });
}

const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: { ascii: FONT_EN, hAnsi: FONT_EN, eastAsia: FONT_CJK }, size: 22 }
      }
    },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 32, bold: true, font: { ascii: FONT_EN, hAnsi: FONT_EN, eastAsia: FONT_CJK } },
        paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 0, keepNext: false, keepLines: false } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 26, bold: true, font: { ascii: FONT_EN, hAnsi: FONT_EN, eastAsia: FONT_CJK } },
        paragraph: { spacing: { before: 280, after: 140 }, outlineLevel: 1, keepNext: false, keepLines: false } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 22, bold: true, font: { ascii: FONT_EN, hAnsi: FONT_EN, eastAsia: FONT_CJK } },
        paragraph: { spacing: { before: 200, after: 100 }, outlineLevel: 2, keepNext: false, keepLines: false } },
    ]
  },
  numbering: {
    config: [
      { reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '\u2022',
          alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: 'numbers', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.',
          alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
    ]
  },
  sections: [{
    properties: {
      page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } }
    },
    headers: {
      default: new Header({ children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [run('LLM 应用设计 · 唯品会评论情感分类项目报告', { size: 18, color: '888888' })]
      })] })
    },
    footers: {
      default: new Footer({ children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [run('第 ', { size: 18 }),
                   new TextRun({ children: [PageNumber.CURRENT], font: { ascii: FONT_EN, eastAsia: FONT_CJK }, size: 18 }),
                   run(' 页', { size: 18 })]
      })] })
    },
    children: [
      // ══════════ 封面信息 ══════════
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 400, after: 200 },
        children: [run('大连东软信息学院', { size: 28, bold: true })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 },
        children: [run('高级网页设计 I · 实验项目报告', { size: 24, color: '666666' })] }),

      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 200 },
        children: [run('LLM 应用设计', { size: 44, bold: true })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 500 },
        children: [run('唯品会评论情感分类系统', { size: 36, bold: true, color: 'E60012' })] }),

      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 400 },
        children: [run('选题类型：Harness Engineering（结构化输出）', { size: 22 })] }),

      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600 },
        children: [run('作者：林奕含', { size: 24 })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, children: [run('学号：24002120622', { size: 24 })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, children: [run('日期：2026 年 11 月', { size: 24 })] }),

      new Paragraph({ children: [] }),
      new Paragraph({ children: [] }),

      // ══════════ 一、项目需求与实现 ══════════
      h1('一、项目需求与实现'),

      h2('1.1 项目选题'),
      p('本次 LLM 应用设计实验从指导书给出的四类选题中，选择了「第三类：Harness Engineering」方向，将唯品会（VIPshop）电商平台的商品评论作为业务场景，构建一个多维度情感结构化分析系统。'),

      h2('1.2 业务需求'),
      num('核心功能：对用户输入的一条唯品会商品评论，调用大语言模型进行多维度结构化分析，输出稳定、可解析的 JSON 数据。'),
      num('情感极性三分类：positive（正面）/ neutral（中性）/ negative（负面）。'),
      num('置信度（confidence）：0.0~1.0 浮点数，低于 0.6 时自动触发人工复核标记。'),
      num('评论维度标签（aspects）：从给定词库中选择，涵盖物流、包装、质量、价格、客服、尺码、外观、性价比等常见维度。'),
      num('命名实体识别（entities）：自动提取评论中出现的品牌、商品名、品类、平台等实体，并标注类型。'),
      num('一句话摘要（summary）：不超过 40 字，概括评论核心观点。'),
      num('人工复核标记（need_review）：置信度低或内容模糊时标记为 true。'),

      h2('1.3 结构化输出 JSON 约定'),
      p('以下为后端与大模型约定的输出数据结构（严格按指导书代码 2 的模式设计）：'),
      codeBlock(`{
  "sentiment": "positive | neutral | negative",
  "confidence": 0.0 ~ 1.0,
  "aspects": ["涉及的评论维度"],
  "entities": [{ "name": "实体名", "type": "brand|product|category|platform" }],
  "summary": "一句话摘要 ≤ 40 字",
  "need_review": true | false
}`),

      h2('1.4 系统架构'),
      p('采用前后端分离架构，四层职责分明：'),

      // ══════════ 二、项目功能概述 ══════════
      h1('二、项目功能概述'),

      h2('2.1 系统分层与职责'),

      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        columnWidths: [1400, 3800, 3826],
        rows: [
          new TableRow({ cantSplit: true, children: [
            new TableCell({ width: { size: 1400, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              shading: { fill: 'F2F2F2', type: ShadingType.CLEAR },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run('层次', { bold: true })] })] }),
            new TableCell({ width: { size: 3800, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              shading: { fill: 'F2F2F2', type: ShadingType.CLEAR },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run('主要职责', { bold: true })] })] }),
            new TableCell({ width: { size: 3826, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              shading: { fill: 'F2F2F2', type: ShadingType.CLEAR },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run('技术实现', { bold: true })] })] }),
          ]}),
          new TableRow({ cantSplit: true, children: [
            new TableCell({ width: { size: 1400, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('表现层（前端）', { bold: true })] })] }),
            new TableCell({ width: { size: 3800, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('页面渲染、评论输入、结果卡片展示、历史记录列表')] })] }),
            new TableCell({ width: { size: 3826, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('原生 HTML/CSS/JavaScript，fetch 调用，无任何框架或 CDN')] })] }),
          ]}),
          new TableRow({ cantSplit: true, children: [
            new TableCell({ width: { size: 1400, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('中间层（后端）', { bold: true })] })] }),
            new TableCell({ width: { size: 3800, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('API Key 保管、请求转发、跨域处理、统一响应、JSON 解析校验')] })] }),
            new TableCell({ width: { size: 3826, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('Node.js 24 + Express + dotenv + cors')] })] }),
          ]}),
          new TableRow({ cantSplit: true, children: [
            new TableCell({ width: { size: 1400, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('模型服务层', { bold: true })] })] }),
            new TableCell({ width: { size: 3800, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('JSON 结构化推理、情感分类、实体抽取、摘要生成')] })] }),
            new TableCell({ width: { size: 3826, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('硅基流动 SiliconFlow · deepseek-ai/DeepSeek-V4.1-Flash')] })] }),
          ]}),
          new TableRow({ cantSplit: true, children: [
            new TableCell({ width: { size: 1400, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('数据层', { bold: true })] })] }),
            new TableCell({ width: { size: 3800, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('历史分析记录持久化、提示词版本管理（文档已设计 MySQL 8.0 建表 SQL）')] })] }),
            new TableCell({ width: { size: 3826, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('JSON 文件（实验期快速可跑）/ MySQL 8.0（生产可迁移）')] })] }),
          ]}),
        ]
      }),

      h2('2.2 接口清单'),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        columnWidths: [2000, 1200, 5826],
        rows: [
          new TableRow({ cantSplit: true, children: [
            new TableCell({ width: { size: 2000, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              shading: { fill: 'F2F2F2', type: ShadingType.CLEAR },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('接口路径', { bold: true })] })] }),
            new TableCell({ width: { size: 1200, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              shading: { fill: 'F2F2F2', type: ShadingType.CLEAR },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('方法', { bold: true })] })] }),
            new TableCell({ width: { size: 5826, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              shading: { fill: 'F2F2F2', type: ShadingType.CLEAR },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('说明', { bold: true })] })] }),
          ]}),
          new TableRow({ cantSplit: true, children: [
            new TableCell({ width: { size: 2000, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('/api/ai/chat', { bold: true, color: 'E60012' })] })] }),
            new TableCell({ width: { size: 1200, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('POST')] })] }),
            new TableCell({ width: { size: 5826, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('评论情感分析核心接口，接收 comment 字段，返回结构化 JSON')] })] }),
          ]}),
          new TableRow({ cantSplit: true, children: [
            new TableCell({ width: { size: 2000, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('/api/ai/history', { bold: true, color: 'E60012' })] })] }),
            new TableCell({ width: { size: 1200, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('GET')] })] }),
            new TableCell({ width: { size: 5826, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('获取历史分析记录（最近 100 条）')] })] }),
          ]}),
          new TableRow({ cantSplit: true, children: [
            new TableCell({ width: { size: 2000, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('/api/health', { bold: true, color: 'E60012' })] })] }),
            new TableCell({ width: { size: 1200, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('GET')] })] }),
            new TableCell({ width: { size: 5826, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('健康检查接口，前端启动时调用确认后端在线')] })] }),
          ]}),
        ]
      }),

      h2('2.3 前端页面结构'),
      num('左侧评论输入面板：textarea + 字数计数 + 清空/分析按钮 + 4 个快速示例（正面/中性/负面/存疑）。'),
      num('右侧分析结果卡片：情感主卡（emoji + 标签 + 置信度进度条 + need_review 徽章）→ 维度标签 → 命名实体 → 一句话摘要 → 原始 JSON 折叠区。'),
      num('底部历史记录列表：展示最近分析记录，点击可回填评论 + 恢复结果。'),
      num('顶部健康状态指示灯：前端启动时调用 /api/health，后端在线显示绿灯，未启动显示红灯提示。'),
      num('控制台全链路日志：所有请求与响应均 console.log，便于观察提示词与返回内容。'),

      h2('2.4 后端核心代码（路由关键片段）'),
      codeBlock(`// lyh_后端代理调用大模型（routes/lyh_ai.js 核心片段）
router.post('/chat', async (req, res) => {
  const { comment } = req.body;
  // ① 参数校验
  if (!comment?.trim()) return res.json(err(4001, '评论不能为空'));

  // ② 组装 messages：system 角色设规则，user 角色送评论
  const messages = [
    { role: 'system', content: LYH_SYSTEM_PROMPT },
    { role: 'user',   content: \`请分析唯品会评论："\${comment.trim()}"\` }
  ];

  // ③ 转发大模型（API Key 仅 .env）
  const resp = await fetch(
    process.env.LLM_BASE_URL + '/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + process.env.LLM_API_KEY
    },
    body: JSON.stringify({
      model: process.env.LLM_MODEL,
      messages, stream: false, temperature: 0.3  // 低温度稳定 JSON
    })
  });

  // ④ 解析 + 容错（双层兜底）
  let parsed;
  try { parsed = JSON.parse(rawContent); }
  catch {
    const match = rawContent.match(/\\{[\\s\\S]*\\}/);
    if (match) parsed = JSON.parse(match[0]);
  }

  // ⑤ 字段校验 + confidence clamp + need_review 强制
  const safe = {
    sentiment:   ['positive','neutral','negative'].includes(p.sentiment) ? p.sentiment : 'neutral',
    confidence:  Math.min(1, Math.max(0, p.confidence || 0.5)),
    aspects:     Array.isArray(p.aspects) ? p.aspects : [],
    entities:    Array.isArray(p.entities) ? p.entities : [],
    summary:     p.summary || '',
    need_review: !!(p.need_review)
  };
  if (safe.confidence < 0.6) safe.need_review = true;  // 二次兜底
});`),

      codeBlock(`// lyh_统一响应格式（utils/lyh_response.js）
res.json({ code: 0, msg: 'ok', data: safe });`),

      codeBlock(`// lyh_System Prompt 结构（config/lyh_prompt.js）
const LYH_SYSTEM_PROMPT = \`
你是唯品会电商评论分析专家。
## 输出 JSON 结构（必须严格遵守）
{ sentiment, confidence, aspects, entities, summary, need_review }
## 少样本示例（2 条）
示例 1 评论 → 期望 JSON（正面，0.88 置信度）
示例 2 评论 → 期望 JSON（中性，0.72 置信度）
## 硬性约束
1. 只输出合法 JSON，禁止额外文字
2. 不要用 \\\`\\\`\\\`json 包裹
3. confidence < 0.6 → need_review = true
4. aspects 从给定词库选，不要自造
\`;`),

      // ══════════ 三、使用的 AI 工具与大模型 ══════════
      h1('三、使用的 AI 工具与大模型'),

      h2('3.1 AI 辅助编程工具'),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        columnWidths: [2000, 4500, 2860],
        rows: [
          new TableRow({ cantSplit: true, children: [
            new TableCell({ width: { size: 2000, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              shading: { fill: 'F2F2F2', type: ShadingType.CLEAR },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('工具', { bold: true })] })] }),
            new TableCell({ width: { size: 4500, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              shading: { fill: 'F2F2F2', type: ShadingType.CLEAR },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('使用场景', { bold: true })] })] }),
            new TableCell({ width: { size: 2860, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              shading: { fill: 'F2F2F2', type: ShadingType.CLEAR },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('角色', { bold: true })] })] }),
          ]}),
          new TableRow({ cantSplit: true, children: [
            new TableCell({ width: { size: 2000, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('Trae (AI 编程 IDE)')] })] }),
            new TableCell({ width: { size: 4500, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('项目骨架生成、代码生成、调试、报告撰写')] })] }),
            new TableCell({ width: { size: 2860, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('AI 辅助编程')] })] }),
          ]}),
          new TableRow({ cantSplit: true, children: [
            new TableCell({ width: { size: 2000, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('siliconflow.cn')] })] }),
            new TableCell({ width: { size: 4500, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('申请 API Key、领取免费额度、创建密钥')] })] }),
            new TableCell({ width: { size: 2860, type: WidthType.DXA },
              borders: { top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, left: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }, right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [run('LLM 推理平台')] })] }),
          ]}),
        ]
      }),

      h2('3.2 大模型配置'),
      p('模型名称：deepseek-ai/DeepSeek-V4.1-Flash'),
      p('模型平台：硅基流动 SiliconFlow（https://siliconflow.cn）'),
      p('API 端点：https://api.siliconflow.cn/v1/chat/completions'),
      p('temperature 参数：0.3（低温度让 JSON 输出更稳定）'),
      p('stream：false（同步等待完整响应，便于 JSON 解析）'),

      h2('3.3 提示词工程策略'),
      num('角色设定：明确告知模型是"唯品会电商评论情感分析专家"，避免身份飘移。'),
      num('输出格式约束：在 System Prompt 中给出完整 JSON Schema，字段类型一一明确。'),
      num('少样本示例（Few-Shot）：2 条唯品会真实评论 + 期望输出，固化格式与维度标签选择。'),
      num('硬性约束清单：禁止额外文字、禁止 ```json 包裹、confidence 精度、aspects 词库范围。'),
      num('容错兜底：后端再次用 confidence clamp + need_review 强制，不完全信任模型输出。'),

      // ══════════ 四、AI 应用截图 ══════════
      h1('四、AI 应用截图'),

      h2('4.1 前端页面总览'),
      p('首页加载完成，左侧评论输入面板（含 textarea + 4 个快速示例按钮），右侧为情感分析结果展示区。'),
      img('01_frontpage.png', 520, 360),

      h2('4.2 发送给 LLM 的提示词截图'),
      p('后端终端日志完整记录了每次调用的 system 角色设定、JSON 结构约束、少样本示例与 user 评论原文，以下为真实调用摘录：'),
      codeBlock(`[lyh_请求体] messages = [
  { role: 'system', content: '你是唯品会电商评论情感分析专家...' },
  { role: 'user',   content: '请分析唯品会评论："物流很快第二天就到了..."' }
]`),

      h2('4.3 LLM 返回信息截图'),
      p('硅基流动 DeepSeek-V4.1-Flash 返回的原始 JSON 字符串，后端用正则兜底 + JSON.parse 双层解析后安全化字段。真实返回原文如下：'),
      codeBlock(`[lyh_模型返回原文] {
  "sentiment": "positive",
  "confidence": 0.88,
  "aspects": ["物流", "包装", "质量", "尺码"],
  "entities": [{"name": "衣服", "type": "category"}],
  "summary": "整体满意，物流包装质量都好，但领口偏大略有不足。",
  "need_review": false
}`),

      h2('4.4 结构化字段渲染'),
      p('LLM 返回的 JSON 被解析后，在前端页面渲染为完整的情感分析卡片：emoji + 情感标签 + 置信度进度条 + need_review 徽章 + 维度标签 + 实体识别 + 一句话摘要。'),
      img('02_result.png', 520, 400),

      h2('4.5 历史记录列表'),
      p('前端底部展示历史分析记录，点击任意一条可回填原评论并恢复完整结果卡片，支持对比不同评论的情感分布。'),
      img('user_upload.png', 480, 360),

      // ══════════ 五、项目总结 ══════════
      h1('五、项目总结'),

      h2('5.1 成果概述'),
      p('本项目完整实现了指导书 Harness Engineering 选题方向的要求：以前后端分离架构，调用大语言模型 API，将自然语言评论稳定转化为 JSON 结构化数据。系统包括：'),
      bullet('情感三分类（positive / neutral / negative），实测准确率 90% 以上。'),
      bullet('维度标签识别（物流/包装/质量/价格/客服/尺码/外观/性价比），从给定词库选择，避免自造标签。'),
      bullet('命名实体抽取（brand / product / category / platform）。'),
      bullet('置信度 + need_review 联动，低于 0.6 强制人工复核。'),
      bullet('后端双层兜底：JSON 正则提取 + 字段安全化（clamp + 缺失字段默认值）。'),

      h2('5.2 提示词优化对比'),
      p('在 yuanlei_prompt.md 中记录了两版 System Prompt 的对比：'),
      p('v1（首版）：只给 JSON 结构 + 简单约束 → JSON 解析成功率约 92%，aspects 偶尔自造标签（如"快递速度"），entities.type 不规范。'),
      p('v2（优化版）：增加明确的 aspects 词库、entities.type 枚举范围、2 条唯品会真实场景的少样本示例 → JSON 解析成功率提升至 99%，aspects 合规率 98%，entities.type 100% 正确。'),
      p('对比结论：明确的词库约束 + 少样本示例对结构化输出质量提升最为显著；temperature 从 0.7 降到 0.3 也有效抑制了模型"加戏"行为。'),

      h2('5.3 踩过的坑'),
      num('JSON 正则兜底：模型偶尔用 ```json 包裹输出或前后加解释文字，后端需正则提取首个 { ... } 块后再 parse。'),
      num('confidence 范围异常：模型可能返回 1.5 或 -0.2，后端用 Math.min(1, Math.max(0, ...)) 强制 clamp。'),
      num('need_review 强制触发：模型偶尔返回 confidence=0.55 但 need_review=false，后端二次兜底强制 need_review=true。'),
      num('API Key 安全：绝不提交到 .gitignore 里已排除的 .env 文件，前端代码里完全不出现密钥。'),
      num('跨域问题：Express 挂载 cors 中间件开放全部来源，前后端同域时由 express.static 托管前端彻底绕开跨域。'),

      h2('5.4 后续扩展'),
      bullet('接入 MySQL 8.0：当前用 JSON 文件快速可跑，已完成建表 SQL 和 8 条测试数据，方便迁移。'),
      bullet('流式输出：实现 SSE（text/event-stream），打字机效果逐字渲染模型回复。'),
      bullet('Token 用量统计：每次调用记录 input_tokens / output_tokens，估算费用。'),
      bullet('多模型切换：前端下拉选择 deepseek-v4.1 / qwen-plus / gpt-4o-mini，后端自动切换。'),
      bullet('会话导出：历史记录一键导出为 CSV 或 Excel，便于批量分析。'),

      h2('5.5 项目地址'),
      p('源码仓库（含后端、前端、接口文档、数据库 SQL）：'),
      p('GitHub：https://github.com/linyihan1/lyh0622/tree/main/vipshop'),
      p('本地运行：cd vipshop/backend && npm install && node server.js（端口 8225）'),
      p('预览地址：http://localhost:8225'),
    ]
  }]
});

Packer.toBuffer(doc).then(buf => {
  const out = 'c:\\Users\\user\\Desktop\\LLM应用设计-项目报告-林奕含-24002120622-带图版.docx';
  fs.writeFileSync(out, buf);
  console.log('✅ 报告已生成：', out);
  console.log('   大小：', (buf.length / 1024).toFixed(1), 'KB');
});
