import os
import sys
from docx import Document
import re

sys.path.append(r'E:\Comprehensive information\Computer Development Learning\p fluent reading\fluent_reading codes\fluent_reading')  # 这里是你的 Django 项目根目录
os.environ['DJANGO_SETTINGS_MODULE'] = 'fluent_reading.settings'
import django
django.setup()

from fluent_reading.models import ArticleTitle, ArticleContent

# def read_word_file(file_path):
#     doc = Document(file_path)
#     title = doc.paragraphs[0].text  # 假设第一段为标题
#     content_paragraphs = doc.paragraphs[1:]
#     processed_content = []
#     for para in content_paragraphs:
#         para_text = para.text
#         if para_text.strip() == "":
#             # 空段落，代表段落分隔
#             processed_content.append("\n\n")
#         else:
#             # 非空段落，保留人为定义换行符 \n
#             lines = para_text.splitlines()
#             processed_content.extend([line + "\n" for line in lines])
#     content = "".join(processed_content).rstrip("\n")
#     return title, content

def read_word_file(file_path):
    doc = Document(file_path)
    title = doc.paragraphs[0].text  # 假设第一段为标题
    content_paragraphs = doc.paragraphs[1:]
    processed_content = []

    for para in content_paragraphs:
        para_text = para.text
        # 先将段落文本按行分割
        lines = para_text.splitlines()
        for line in lines:
            line = line.rstrip() + "\n"  # 去除行尾空白字符并添加换行符
            processed_content.append(line)

    content = "".join(processed_content).rstrip("\n")
    # 将 && 替换为 \n\n，以符合后续处理的段落分隔逻辑
    content = content.replace("&&", "\n")
    return title, content

def store_articles(folder_path, audio_folder_path):
    sequence_number = 1  # 初始化序号为1
    for filename in os.listdir(folder_path):
        if filename.endswith('.docx'):
            file_path = os.path.join(folder_path, filename)
            title, content = read_word_file(file_path)

            # 创建 ArticleTitle 记录
            clean_title = title.strip('《').strip('》')
            article_title = ArticleTitle.objects.create(title=title, sequence_number=sequence_number)

            # 查找对应的音频文件
            audio_filename = f"《{clean_title}》.mp3"
            audio_file_path = os.path.join(audio_folder_path, audio_filename)

            if os.path.exists(audio_file_path):
                print(f"文章 {title} 与录音 {audio_filename} 匹配，正在关联存储...")
                # 创建 ArticleContent 记录并关联音频文件
                with open(audio_file_path, 'rb') as audio_file:
                    from django.core.files import File
                    article_content = ArticleContent(
                        article_title=article_title,
                        content=content
                    )
                    article_content.audio_file_path.save(audio_filename, File(audio_file))
                    article_content.save()
            else:
                # 如果音频文件不存在，只保存文章内容
                ArticleContent.objects.create(
                    article_title=article_title,
                    content=content
                )
            sequence_number += 1  # 处理完一个文件后，序号递增

if __name__ == "__main__":
    folder_path = '../../cailiao/articles/'  # 设置存放 Word 文档的文件夹路径
    audio_folder_path = '../../cailiao/media/'  # 设置存放音频文件的文件夹路径
    store_articles(folder_path, audio_folder_path)
    print("文章内容和音频文件已成功导入到数据库！")