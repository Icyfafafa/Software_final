import os
import sys
from docx import Document
import re

sys.path.append(r'E:\Comprehensive information\Computer Development Learning\p fluent reading\fluent_reading codes\fluent_reading')  # 这里是你的 Django 项目根目录
os.environ['DJANGO_SETTINGS_MODULE'] = 'fluent_reading.settings'
import django
django.setup()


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

# def store_articles(folder_path, audio_folder_path):
#     for filename in os.listdir(folder_path):
#         if filename.endswith('.docx'):
#             file_path = os.path.join(folder_path, filename)
#             title, content = read_word_file(file_path)

#             # 创建 ArticleTitle 记录
#             clean_title = title.strip('《').strip('》')

#             # 查找对应的音频文件
#             audio_filename = f"《{clean_title}》.mp3"
#             audio_file_path = os.path.join(audio_folder_path, audio_filename)
#             if os.path.exists(audio_file_path):
#                 print(f"文章 {title}  匹配，正在关联存储...")

def save_content_to_txt(title, content, output_folder):
    """
    将文章标题和内容保存为txt文件
    :param title: 文章标题
    :param content: 文章内容
    :param output_folder: 保存txt文件的文件夹路径
    """
    clean_title = title.strip('《').strip('》')
    file_name = f"{clean_title}.txt"
    file_path = os.path.join(output_folder, file_name)
    with open(file_path, 'w', encoding='utf-8') as file:
        file.write(title + "\n\n")
        file.write(content)
    print(f"已将文章 {title} 保存为 {file_path}")

if __name__ == "__main__":
    folder_path = '../../cailiao/articles/'  # 设置存放 Word 文档的文件夹路径
    audio_folder_path = '../../cailiao/media/'  # 设置存放音频文件的文件夹路径
    output_folder = '../../cailiao/outputtxt/'  # 设置保存txt文件的文件夹路径
    # store_articles(folder_path, audio_folder_path)
    for filename in os.listdir(folder_path):
        if filename.endswith('.docx'):
            file_path = os.path.join(folder_path, filename)
            title, content = read_word_file(file_path)
            save_content_to_txt(title, content, output_folder)
    print("文章内容和音频文件已成功导入到数据库！")