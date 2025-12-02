# 假设你的应用名为 fluent_reading，在 fluent_reading 应用目录下的 signals.py 文件
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import CustomUser, ArticleTitle

@receiver(post_save, sender=CustomUser)
def set_default_article(sender, instance, created, **kwargs):
    if created:
        try:
            # 查询第一篇文章，假设按照 sequence_number 排序
            first_article = ArticleTitle.objects.get(sequence_number=1)
            instance.current_article = first_article
            instance.save()
        except ArticleTitle.DoesNotExist:
            pass