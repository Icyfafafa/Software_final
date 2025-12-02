from django.contrib.auth.models import AbstractUser
from django.db import models

class CustomUser(AbstractUser):
    # 用户难度等级
    # difficulty_level = models.IntegerField(default=1)  # 默认是1级
    # 当前阅读的文章 (通过外键关联到文章)
    current_article = models.ForeignKey('ArticleTitle', null=True, blank=True, on_delete=models.SET_NULL, related_name='users_current')
    password_plain = models.CharField(max_length=128, blank=True)
    # 当前评分
    # current_score = models.FloatField(default=0.0)
    def __str__(self):
        return self.username

class ArticleTitle(models.Model):
    title = models.CharField(max_length=255)
    sequence_number = models.IntegerField(unique=True)  # 文章序号，保证唯一性

    def __str__(self):
        return self.title
    
class UserArticleLearningInfo(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='article_learning_info')
    article = models.ForeignKey(ArticleTitle, on_delete=models.CASCADE, related_name='user_learning_info')
    pre_study_time = models.FloatField(default=0.0)
    post_study_time = models.FloatField(default=0.0)
    pre_study_accuracy = models.FloatField(default=0.0)
    post_study_accuracy = models.FloatField(default=0.0)
    pre_study_date = models.DateTimeField(null=True, blank=True)
    post_study_date = models.DateTimeField(null=True, blank=True)
    pre_study_audio = models.FileField(upload_to='pre_study_audio/', blank=True, null=True)
    post_study_audio = models.FileField(upload_to='post_study_audio/', blank=True, null=True)

    class Meta:
        unique_together = ('user', 'article')

    def __str__(self):
        return f"{self.user.username} - {self.article.title}"
    
class ArticleContent(models.Model):
    article_title = models.ForeignKey(ArticleTitle, on_delete=models.CASCADE, related_name='content')
    content = models.TextField()
    audio_file_path = models.FileField(upload_to='article_audio/', blank=True, null=True)

    def __str__(self):
        return f"Content of {self.article_title.title}"
    
class WordBreakError(models.Model):
    # 错误类型：断词错误
    content = models.TextField()  # 这字段会存储错误的段落内容
    sequence_number = models.IntegerField()  # 用来标记该段话的序号
    
    def __str__(self):
        return f"断词错误第 {self.sequence_number} 段"

class LineBreakError(models.Model):
    # 错误类型：换行错误
    content = models.TextField()  # 该字段存储换行错误段落内容
    sequence_number = models.IntegerField()  # 段落序号
    
    def __str__(self):
        return f"换行错误第 {self.sequence_number} 段"

class MissingWordError(models.Model):
    # 错误类型：添字漏字错误
    content = models.TextField()  # 存储错误的段落内容
    sequence_number = models.IntegerField()  # 段落序号
    
    def __str__(self):
        return f"添字漏字错误第 {self.sequence_number} 段"
