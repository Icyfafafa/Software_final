import os
import sys
import re
from docx import Document

sys.path.append(r'E:\Comprehensive information\Computer Development Learning\p fluent reading\fluent_reading codes\fluent_reading')  # 这里是你的 Django 项目根目录
os.environ['DJANGO_SETTINGS_MODULE'] = 'fluent_reading.settings'
import django
django.setup()

from fluent_reading.models import ArticleTitle, ArticleContent

# 读取 Word 文件，提取标题和内容
def read_word_file(file_path):
    doc = Document(file_path)
    title = doc.paragraphs[0].text  # 假设第一段是标题
    content = []

    for para in doc.paragraphs[1:]:
        para_text = para.text.strip()
        # 使用正则表达式按中文标点拆分句子（根据中文句号、问号、感叹号、省略号）
        sentences = re.split(r'(?<=[。？！])', para_text)
        i = 0
        while i < len(sentences):
            sentence = sentences[i].strip()
            if sentence:
                # 循环检查后续是否有以 ” 开头的句子并合并
                while i + 1 < len(sentences) and sentences[i + 1].startswith('”'):
                    sentence += sentences[i + 1][0]  # 取右引号
                    sentences[i + 1] = sentences[i + 1][1:].strip()  # 去掉右引号并更新句子
                    if not sentences[i + 1]:  # 如果去掉右引号后句子为空，跳过该句子
                        i += 1
                content.append(sentence)
            i += 1

    return title, content

# 存储文章标题和内容到数据库
def store_articles(folder_path):
    article_sequence_number = 1 
    for filename in os.listdir(folder_path):
        if filename.endswith('.docx'):
            file_path = os.path.join(folder_path, filename)
            title, content = read_word_file(file_path)

            # 创建 ArticleTitle 实例
            article_title = ArticleTitle.objects.create(
                title=title,
                sequence_number=article_sequence_number  
            )
            
            # 将每个句子存入 ArticleContent 表中
            for i, sentence in enumerate(content):
                ArticleContent.objects.create(
                    article_title=article_title,
                    sequence_number=i + 1,  # 每个句子的序号
                    content=sentence.strip()  # 去除句子的前后空白
                )
            article_sequence_number += 1

# 执行数据迁移
if __name__ == "__main__":
    folder_path = '../../cailiao/articles/'  # 设置存放 Word 文档的文件夹路径
    store_articles(folder_path)
    print("文章内容已成功导入到数据库！")
