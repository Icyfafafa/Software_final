import re
from django import template
from django.utils.html import strip_tags

register = template.Library()

@register.filter(name='split_lines')
def split_lines(value):
    # print("原始输入数据:\n", value)
    """
    更精确的行分割过滤器：
    1. 移除HTML标签
    2. 保留原始换行
    3. 过滤空行
    4. 区分段落换行 (\n\n) 和人为定义换行 (\n)
    """
    # 移除HTML标签但保留换行符
    clean_value = strip_tags(value).replace('<', '&lt;').replace('>', '&gt;')
    # 按段落分割 (段落之间用 \n\n 分隔)
    # paragraphs = clean_value.split('\n\n')
    # lines = []
    # for para in paragraphs:
    #     # 按行分割段落 (行之间用 \n 分隔)
    #     para_lines = para.split('\n')
    #     for i, line in enumerate(para_lines):
    #         line_info = {'content': line.rstrip(), 'is_first_line': i == 0}
    #         if line_info['content'].strip():
    #             lines.append(line_info)
    #             print(f"aaaaa内容: {line_info['content']}, 是否是段落第一行: {line_info['is_first_line']}")  # 添加调试输出
    # return lines
    lines = clean_value.splitlines()
    result_lines = []
    in_new_para = True  # 标记是否是新段落的开始
    for line in lines:
        line = line.rstrip()  # 去除行右侧空白字符
        if line.strip():  # 如果不是空行
            line_info = {'content': line, 'is_first_line': in_new_para}
            result_lines.append(line_info)
            in_new_para = False
        else:
            in_new_para = True  # 遇到空行，认为是新段落的开始

    return result_lines