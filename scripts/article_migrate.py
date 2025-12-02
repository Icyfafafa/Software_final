import os
import sys
from docx import Document
import re

sys.path.append(r'E:\Comprehensive information\Computer Development Learning\p fluent reading\fluent_reading codes\fluent_reading')  # 这里是你的 Django 项目根目录
os.environ['DJANGO_SETTINGS_MODULE'] = 'fluent_reading.settings'
import django
django.setup()

from fluent_reading.models import ArticleTitle, ArticleContent

def read_word_file(file_path):
    doc = Document(file_path)
    title = doc.paragraphs[0].text  # 假设第一段为标题
    content_paragraphs = doc.paragraphs[1:]
    content = '\n'.join([para.text for para in content_paragraphs])
    return title, content

def store_articles(folder_path):
    for filename in os.listdir(folder_path):
        if filename.endswith('.docx'):
            file_path = os.path.join(folder_path, filename)
            title, content = read_word_file(file_path)
            article_title = ArticleTitle.objects.create(title=title)
            ArticleContent.objects.create(article_title=article_title, content=content)  

if __name__ == "__main__":
    folder_path = '../../cailiao/articles/'  # 设置存放 Word 文档的文件夹路径
    store_articles(folder_path)
    print("文章内容已成功导入到数据库！")