import os
import sys
import re
from docx import Document

sys.path.append(r'E:\Comprehensive information\Computer Development Learning\p fluent reading\fluent_reading codes\fluent_reading')  # 这里是你的 Django 项目根目录
os.environ['DJANGO_SETTINGS_MODULE'] = 'fluent_reading.settings'
import django
django.setup()

from fluent_reading.models import WordBreakError, LineBreakError, MissingWordError

# 读取 Word 文件，提取内容
def read_error_word_file(file_path):
    doc = Document(file_path)
    content = []
    number_pattern = r'^(\d+\.|\d+\)|\([一二三四五六七八九十]+\)|[一二三四五六七八九十]+、)\s*'
    # 遍历文档的所有段落
    for para in doc.paragraphs:
        # 使用正则表达式去除段落开头的数字序号
        para_text = re.sub(number_pattern, '', para.text.strip())
        if para_text:
            content.append(para_text)
    return content

# 存储错误内容到数据库
def store_error_articles(folder_path, error_type):
    for filename in os.listdir(folder_path):
        if filename.endswith('.docx'):
            file_path = os.path.join(folder_path, filename)
            content = read_error_word_file(file_path)

            # 根据错误类型选择模型
            # if error_type == 'WordBreakError':
            #     model = WordBreakError
            # elif error_type == 'LineBreakError':
            #     model = LineBreakError
            # elif error_type == 'MissingWordError':
            #     model = MissingWordError
            # else:
            #     print(f"未知错误类型: {error_type}")
            #     return
            model = MissingWordError
            # 存储每段内容到对应的模型
            for i, para in enumerate(content):
                model.objects.create(
                    content=para.strip(),
                    sequence_number=i + 1  # 每段的序号
                )

# 执行数据迁移
if __name__ == "__main__":
    folder_path = '../../cailiao/new/'  # 设置存放 Word 文档的文件夹路径
    # store_error_articles(folder_path, 'WordBreakError')  # 存储断词错误
    # store_error_articles(folder_path, 'LineBreakError')  # 存储换行错误
    store_error_articles(folder_path, 'MissingWordError')  # 存储添字漏字错误
    print("错误数据已成功导入到数据库！")
