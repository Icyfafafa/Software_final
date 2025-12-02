# 在 fluent_reading 应用目录下的 apps.py 文件
from django.apps import AppConfig

class FluentReadingConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'fluent_reading'  # 替换为你的应用名称

    def ready(self):
        import fluent_reading.signals  # 导入信号处理模块，确保信号被注册