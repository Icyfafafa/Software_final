"""
URL configuration for fluent_reading project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from . import views
from django.conf import settings
from django.conf.urls.static import static
from django.views.generic import TemplateView
from .views import get_random_word_break_errors, get_random_line_break_errors, get_random_missing_word_errors, get_article_content
from .views import start_audio_playback, change_current_article, back_to_first, generate_text, upload_audio, save_accuracy, get_learning_info
urlpatterns = [
    path('admin/', admin.site.urls),
    path('', TemplateView.as_view(template_name='into.html'), name='into'),
    path('login/', TemplateView.as_view(template_name='login.html'), name='login'),
    path('zhuce/', TemplateView.as_view(template_name='zhuce.html'), name='zhuce'),
    path('readingpages/', TemplateView.as_view(template_name='readingpages.html'), name='readingpages'),
    path('teacher/', TemplateView.as_view(template_name='teacher.html'), name='teacher'),
    path('register/', views.register, name='register'),
    path('loginact/', views.login_view, name='loginact'),  # 登录页面
    path('logout/', views.logout_view, name='logout'),  # 退出操作
    path('article/', views.article_view, name='article_view'),
    path('get-random-word-break-errors/', get_random_word_break_errors, name='get_random_word_break_errors'),
    path('get-random-line-break-errors/', get_random_line_break_errors, name='get_random_line_break_errors'),
    path('get-random-missing-word-errors/', get_random_missing_word_errors, name='get_random_missing_word_errors'),
    path('change_current_article/', change_current_article, name='change_current_article'),
    path('back_to_first/', back_to_first, name='back_to_first'),
    path('start_audio_playback/', start_audio_playback, name='start_audio_playback'),
    path('generate-text/', generate_text, name='generate_text'),
    path('upload_audio/', upload_audio, name='upload_audio'),
    path('save_accuracy/', save_accuracy, name='save_accuracy'),
    path('user_page/', views.user_page, name='user_page'),
    path('get_article_content/<int:article_id>/', get_article_content, name='get_article_content'),
    path('get_all_users/', views.get_all_users, name='get_all_users'),
    path('get_learning_info/<int:user_id>/', get_learning_info, name='get_learning_info'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
