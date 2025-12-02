import os
import sys

sys.path.append(r'E:\Comprehensive information\Computer Development Learning\p fluent reading\fluent_reading codes\fluent_reading')  # 这里是你的 Django 项目根目录
os.environ['DJANGO_SETTINGS_MODULE'] = 'fluent_reading.settings'
import django
django.setup()

from fluent_reading.models import ArticleTitle, ArticleContent

def check_and_display_data():
    article_titles = ArticleTitle.objects.all()
    for article_title in article_titles:
        article_contents = article_title.content.all()
        for article_content in article_contents:
            audio_file_path = article_content.audio_file_path.name if article_content.audio_file_path else None
            is_matched = bool(audio_file_path)

            print(f"文章标题: {article_title.title}")
            print(f"文章内容: {article_content.content}")
            print(f"音频文件路径: {audio_file_path}")
            print(f"是否匹配: {'是' if is_matched else '否'}")
            print("-" * 50)


if __name__ == "__main__":
    check_and_display_data()