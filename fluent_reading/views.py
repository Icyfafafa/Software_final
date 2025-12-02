from django.contrib.auth import login, authenticate, logout
from django.shortcuts import render, redirect
from .forms import CustomUserCreationForm
from django.contrib import messages
from django.urls import reverse
from django.conf import settings
from django.http import Http404, JsonResponse, HttpResponseRedirect
from .models import CustomUser
from django.template import Context, Template
from django.shortcuts import get_object_or_404
from .models import  ArticleTitle, ArticleContent
from .models import WordBreakError, LineBreakError, MissingWordError, UserArticleLearningInfo
from fluent_reading.templatetags.custom_filters import split_lines
from django.utils import timezone
from pydub import AudioSegment
from aip import AipSpeech
import difflib
from openai import OpenAI
import requests
import random
import json
import os

def register(request):
    print("1")
    if request.method == 'POST':
        print("2")
        form = CustomUserCreationForm(request.POST)
        # if not form.is_valid():
        #     print("表单验证失败，错误信息如下:")
        #     print(form.errors)
        #     return render(request, 'zhuce.html', {'form': form})
        if form.is_valid():
            user = form.save()
            user.password_plain = request.POST['password1']
            user.save()
            messages.success(request, "注册成功！请登录。")
            print("成功")
            return redirect('login')  # 注册成功后跳转到登录页面
        else:
            # 如果表单无效，重新渲染注册页面，并显示错误信息
            error_messages = []
            for field, errors in form.errors.items():
                for error in errors:
                    error_messages.append(error)
            print("表单验证失败，错误信息:", form.errors)
            return render(request, 'zhuce.html', {'form': form, 'error_messages': error_messages})
    else:
        form = CustomUserCreationForm()
    return render(request, 'zhuce.html', {'form': form})

def login_view(request):
    print("1")
    if request.method == 'POST':
        print("2")
        username = request.POST['username']
        password = request.POST['password']
        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            return redirect('article_view')
        else:
            return render(request, 'login.html', {'error': '用户名或密码错误'})
    return render(request, 'login.html')

def logout_view(request):
    logout(request)
    return redirect('login')

def article_view(request):
    print("返回文章内容1")
    # 检查用户是否已登录
    if not request.user.is_authenticated:
        return redirect('login')  # 重定向到登录页面，需要根据实际情况修改登录页面的 URL 名称
    # 获取当前用户
    user = request.user
    # 获取用户的当前文章，如果没有则默认取第一篇文章
    current_article = user.current_article or ArticleTitle.objects.first()
    if not current_article:
        raise Http404("No article found.")
    # 获取该文章的内容并按序号排序
    article_content_objects = ArticleContent.objects.filter(article_title=current_article).order_by('id')
    # 提取文本内容并按行分割
    article_lines = []
    for content_obj in article_content_objects:
        content_text = content_obj.content
        lines = split_lines(content_text)
        article_lines.extend(lines)
        # 使用模板过滤器处理内容
        # t = Template("{{ content|split_lines }}")
        # c = Context({'content': content_text})
        # lines = t.render(c)
        # article_lines.extend(lines)
    
    # print(article_lines)  # 打印按行分割后的文本数据
    # for line in article_lines:
    #     print(f"内容: {line['content']}, 是否是段落第一行: {line['is_first_line']}")
    
    # 将文章和内容传递给模板
    return render(request, 'readingpages.html', {
        'article': current_article,
        # 'content': [{'content': line} for line in article_lines]
        'content': article_lines
    })

def get_random_word_break_errors(request):
    # 从会话中获取已返回的题目 ID 列表，如果不存在则初始化为空列表
    returned_question_ids = request.session.get('returned_question_ids', [])

    # 获取所有未返回过的断词错误记录
    all_errors = WordBreakError.objects.exclude(id__in=returned_question_ids)
    all_errors_list = list(all_errors)

    if all_errors_list:
        # 随机选择一道题目
        selected_error = random.choice(all_errors_list)
        # 记录已返回的题目 ID
        returned_question_ids.append(selected_error.id)
        request.session['returned_question_ids'] = returned_question_ids

        # 构建响应数据
        data = {
            'id': selected_error.id,
            'content': selected_error.content,
           'sequence_number': selected_error.sequence_number
        }
        return JsonResponse(data)
    else:
        # 如果没有未返回过的题目，清空已返回题目列表并重新获取
        request.session['returned_question_ids'] = []
        return get_random_word_break_errors(request)
    
def get_random_word_break_errors2(request):
    # 获取请求类型参数
    error_type = request.GET.get('type', '')
    
    # 定义不同类型对应的序号区间
    type_ranges = {
        'lianci': (1, 38),      # 连词
        'fuci': (39, 77),       # 副词
        'daici': (78, 149),     # 代词
        'liangci': (150, 221)   # 量词
    }
    
    # 从会话中获取已返回的题目 ID 列表，如果不存在则初始化为空列表
    returned_question_ids = request.session.get('returned_question_ids', [])
    
    # 基础查询：排除已返回的题目
    query = WordBreakError.objects.exclude(id__in=returned_question_ids)
    
    # 根据类型过滤序号范围
    if error_type in type_ranges:
        min_seq, max_seq = type_ranges[error_type]
        query = query.filter(sequence_number__gte=min_seq, sequence_number__lte=max_seq)
    
    all_errors = query
    all_errors_list = list(all_errors)
    
    if all_errors_list:
        # 随机选择一道题目
        selected_error = random.choice(all_errors_list)
        # 记录已返回的题目 ID
        returned_question_ids.append(selected_error.id)
        request.session['returned_question_ids'] = returned_question_ids
        
        # 构建响应数据
        data = {
            'id': selected_error.id,
            'content': selected_error.content,
           'sequence_number': selected_error.sequence_number
        }
        return JsonResponse(data)
    else:
        # 如果该类型没有未返回过的题目，从该类型重新开始
        # 先获取该类型的所有题目ID
        if error_type in type_ranges:
            min_seq, max_seq = type_ranges[error_type]
            all_type_ids = list(WordBreakError.objects.filter(
                sequence_number__gte=min_seq, 
                sequence_number__lte=max_seq
            ).values_list('id', flat=True))
            
            # 清空已返回列表中属于该类型的ID
            returned_question_ids = [id for id in returned_question_ids if id not in all_type_ids]
            request.session['returned_question_ids'] = returned_question_ids
            
            # 重新尝试获取
            return get_random_word_break_errors2(request)
        else:
            # 如果没有指定类型或类型不正确，清空所有记录重新开始
            request.session['returned_question_ids'] = []
            return get_random_word_break_errors2(request)

    
def get_random_line_break_errors(request):
    # 从会话中获取已返回的题目 ID 列表，如果不存在则初始化为空列表
    returned_question_ids = request.session.get('returned_question_ids', [])

    # 获取所有未返回过的断词错误记录
    all_errors = LineBreakError.objects.exclude(id__in=returned_question_ids)
    all_errors_list = list(all_errors)

    if all_errors_list:
        # 随机选择一道题目
        selected_error = random.choice(all_errors_list)
        # 记录已返回的题目 ID
        returned_question_ids.append(selected_error.id)
        request.session['returned_question_ids'] = returned_question_ids

        # 构建响应数据
        data = {
            'id': selected_error.id,
            'content': selected_error.content,
           'sequence_number': selected_error.sequence_number
        }
        return JsonResponse(data)
    else:
        # 如果没有未返回过的题目，清空已返回题目列表并重新获取
        request.session['returned_question_ids'] = []
        return get_random_word_break_errors(request)
    
def get_random_missing_word_errors(request):
    # 从会话中获取已返回的题目 ID 列表，如果不存在则初始化为空列表
    returned_question_ids = request.session.get('returned_question_ids', [])

    # 获取所有未返回过的断词错误记录
    all_errors = MissingWordError.objects.exclude(id__in=returned_question_ids)
    all_errors_list = list(all_errors)

    if all_errors_list:
        # 随机选择一道题目
        selected_error = random.choice(all_errors_list)
        # 记录已返回的题目 ID
        returned_question_ids.append(selected_error.id)
        request.session['returned_question_ids'] = returned_question_ids

        # 构建响应数据
        data = {
            'id': selected_error.id,
            'content': selected_error.content,
           'sequence_number': selected_error.sequence_number
        }
        return JsonResponse(data)
    else:
        # 如果没有未返回过的题目，清空已返回题目列表并重新获取
        request.session['returned_question_ids'] = []
        return get_random_word_break_errors(request)
    
def change_current_article(request):
    if request.method == 'POST':
        try:
            # 获取当前用户
            user = request.user
            if user.is_authenticated:
                # 获取用户当前阅读的文章
                current_article = user.current_article
                if current_article:
                    # 找到下一篇文章
                    next_article = ArticleTitle.objects.filter(sequence_number__gt=current_article.sequence_number).order_by('sequence_number').first()
                    if next_article:
                        # 更新用户的当前文章
                        user.current_article = next_article
                        user.save()
                        return JsonResponse({'success': True, 'message': '成功切换到下一篇文章'})
                    else:
                        return JsonResponse({'success': False, 'message': '已经是最后一篇文章'})
                else:
                    # 如果用户没有当前文章，找到第一篇文章
                    first_article = ArticleTitle.objects.order_by('sequence_number').first()
                    if first_article:
                        user.current_article = first_article
                        user.save()
                        return JsonResponse({'success': True, 'message': '成功设置为第一篇文章'})
                    else:
                        return JsonResponse({'success': False, 'message': '没有可用的文章'})
            else:
                return JsonResponse({'success': False, 'message': '用户未登录'})
        except Exception as e:
            return JsonResponse({'success': False, 'message': str(e)})
    return JsonResponse({'success': False, 'message': '请求方法不允许'})

def back_to_first(request):
    if request.method == 'POST':
        try:
            user = request.user
            if user.is_authenticated:
                first_article = ArticleTitle.objects.order_by('sequence_number').first()
                if first_article:
                    user.current_article = first_article
                    user.save()
                    return JsonResponse({'success': True, 'message': '成功返回第一篇文章'})
                else:
                    return JsonResponse({'success': False, 'message': '没有可用的文章'})
            else:
                return JsonResponse({'success': False, 'message': '用户未登录'})
        except Exception as e:
            return JsonResponse({'success': False, 'message': str(e)})
    return JsonResponse({'success': False, 'message': '请求方法不允许'})

def start_audio_playback(request):
    if request.method == 'POST':
        try:
            user = request.user
            if user.is_authenticated:
                current_article = user.current_article
                if current_article:
                    article_content = ArticleContent.objects.filter(article_title=current_article).first()
                    if article_content and article_content.audio_file_path:
                        audio_url = os.path.join(settings.MEDIA_URL, str(article_content.audio_file_path))
                        return JsonResponse({'success': True, 'message': '开始播放录音', 'audio_url': audio_url})
                    else:
                        return JsonResponse({'success': False, 'message': '没有找到对应的录音文件'})
                else:
                    return JsonResponse({'success': False, 'message': '用户没有当前阅读的文章'})
            else:
                return JsonResponse({'success': False, 'message': '用户未登录'})
        except Exception as e:
            return JsonResponse({'success': False, 'message': str(e)})
    return JsonResponse({'success': False, 'message': '请求方法不允许'})

api_key = os.getenv('KIMI_API_KEY')
client = OpenAI(
    api_key=api_key,
    base_url="https://api.moonshot.cn/v1"
)
def generate_sentences(sentence_a, word_b):
    messages = [
        {"role": "system", 
        #  "content": f"小朋友把句子a里的一个词读成了词b。现在生成三个句子，生成的句子和句子a长度差不多。句子a：{sentence_a}。词b：{word_b}。直接输出生成的句子，不要加别的话语。"}
        "content": f"请根据句子a和词b生成三个句子。每个生成的句子要满足一下条件：1.都要包含词b，句子的长度和句子a相近，不一定要一模一样。2.生成的句子不可以和句子a一样。3.生成的句子要和句子a有差别，不能很相似4.生成的句子要有句号。句子（a）：{sentence_a}。词（b）：{word_b}。直接输出生成的句子，一个句子占一行，不要加别的话语。"
        }
    ]
    response = client.chat.completions.create(
        model="kimi-latest",  # 指定使用 kimi-latest 模型
        messages=messages
    )
    generated_text = response.choices[0].message.content
    return generated_text

def generate_text(request):
    print("传送生成文本1")
    if request.method == 'POST':
        print("传送生成文本")
        line1 = request.POST.get('line1')
        line2 = request.POST.get('line2')

        try:
            # 调用 Kimi API 生成文本
            generated_text = generate_sentences(line1, line2)
            # 将生成的文本按句号分割成句子列表
            sentences = generated_text.split('。')
            sentences = [s.strip() for s in sentences if s.strip()]
            return JsonResponse({'sentences': sentences})
        except Exception as e:
            return JsonResponse({'message': str(e)}, status=500)
    return JsonResponse({'message': 'Invalid request method'}, status=405)

def get_access_token(baidu_api_key, SECRET_KEY):
    url = f"https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id={baidu_api_key}&client_secret={SECRET_KEY}"
    payload = ""
    headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
    response = requests.request("POST", url, headers=headers, data=payload)
    result = response.json()
    return result.get('access_token')

# 百度语音识别配置
APP_ID = os.getenv('APP_ID')
baidu_api_key = os.getenv('API_KEY')
SECRET_KEY = os.getenv('SECRET_KEY')
ACCESS_TOKEN = get_access_token(baidu_api_key, SECRET_KEY)
import shutil
import subprocess

def split_audio_if_needed(audio_file_path):
    audio = AudioSegment.from_file(audio_file_path)
    duration = len(audio) / 1000  # 转换为秒
    if duration > 60:
        segment_duration = 30 * 1000  # 缩短每个片段的时长为 30 秒
        segments = []
        for i in range(0, len(audio), segment_duration):
            segment = audio[i:i + segment_duration]
            temp_file_path = f"temp_segment_{i}.pcm"
            try:
                segment.set_frame_rate(16000).set_channels(1).set_sample_width(2).export(temp_file_path, format='s16le',
                                                                                         codec='pcm_s16le')
                file_size = os.path.getsize(temp_file_path)
                print(f"切分后的音频片段文件大小: {file_size} 字节")  # 打印文件大小用于调试
            except Exception as e:
                print(f"保存临时文件 {temp_file_path} 出错: {e}")
                continue
            try:
                os.remove(temp_file_path)  # 删除临时文件
            except Exception as e:
                print(f"删除临时文件 {temp_file_path} 出错: {e}")
            segments.append(segment)
        return segments
    return [audio]

import subprocess

def recognize_audio(audio, baidu_api_key, SECRET_KEY, user_id):
    audio = audio.set_frame_rate(16000).set_channels(1).set_sample_width(2)
    try:
        cmd = ['ffmpeg', '-y', '-f', 'wav', '-i', '-', '-f','s16le', '-acodec', 'pcm_s16le', '-']
        process = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        audio_bytes = audio.export(format='wav').read()
        stdout, stderr = process.communicate(input=audio_bytes)
        print(f"ffmpeg命令: {' '.join(cmd)}")
        print(f"ffmpeg错误输出: {stderr.decode('utf-8')}")
    except Exception as e:
        print(f"导出音频出错: {e}")
        return ''

    ACCESS_TOKEN = get_access_token(baidu_api_key, SECRET_KEY)
    cuid = str(user_id)
    url = f"https://vop.baidu.com/pro_api?dev_pid=80001&cuid={cuid}&token={ACCESS_TOKEN}"
    headers = {
        'Content-Type': 'audio/pcm; rate=16000'
    }
    response = requests.post(url, headers=headers, data=stdout)
    result = response.json()
    print(f"百度语音识别API响应: {result}")

    if result.get('err_no') == 3302:
        if 'No permission to access data' in result.get('err_msg'):
            print("没有权限访问数据，请检查API权限和服务开通情况。")
        ACCESS_TOKEN = get_access_token(baidu_api_key, SECRET_KEY)
        url = f"https://vop.baidu.com/pro_api?dev_pid=80001&cuid={cuid}&token={ACCESS_TOKEN}"
        response = requests.post(url, headers=headers, data=stdout)
        result = response.json()
        print(f"重新请求百度语音识别API响应: {result}")

    if result.get('err_no') == 0:
        return result.get('result')[0]
    return ''

import re
def calculate_accuracy(original_text, recognized_text):
    pattern = re.compile(r'[^\u4e00-\u9fa5]')
    original_text = pattern.sub('', original_text)
    recognized_text = pattern.sub('', recognized_text)

    matcher = difflib.SequenceMatcher(None, original_text, recognized_text)
    similarity = matcher.ratio()
    accuracy = similarity * 100
    return accuracy

def upload_audio(request):
    if request.method == 'POST' and request.FILES.get('audio_file'):
        user = request.user
        user_id = user.id
        current_article = user.current_article
        if not current_article:
            return JsonResponse({'message': '用户没有当前阅读的文章'}, status=400)
        try:
            article_content = ArticleContent.objects.get(article_title=current_article)
            original_text = article_content.content
            article_name = article_content.article_title.sequence_number
        except ArticleContent.DoesNotExist:
            return JsonResponse({'message': '文章内容不存在'}, status=400)
        audio_file = request.FILES['audio_file']
        recording_date = request.POST.get('recording_date')
        parsed_date = timezone.datetime.strptime(recording_date, '%Y-%m-%d')
        aware_date = timezone.make_aware(parsed_date)
        audio_dir = os.path.join('media', 'audio', str(user_id))
        if not os.path.exists(audio_dir):
            os.makedirs(audio_dir)
        file_name = f"{article_name}_{timezone.now().strftime('%Y%m%d%H%M%S')}.wav"
        audio_file_path = os.path.join(audio_dir, file_name)
        print(f"Full audio file path: {audio_file_path}")
        
        with open(audio_file_path, 'wb') as f:
            for chunk in audio_file.chunks():
                f.write(chunk)
            print(f"Successfully saved file: {audio_file_path}")  # 添加日志输出
        try:
            with open(audio_file_path, 'rb') as check_file:
                content = check_file.read()
                print(f"File content length: {len(content)}")
        except Exception as e:
            print(f"Error saving file: {e}")  # 添加日志输出
        user_article_info, created = UserArticleLearningInfo.objects.get_or_create(
            user=user,
            article=current_article
        )
        # 判断是学习前还是学习后的录音，这里简单假设第一次为学习前，第二次为学习后
        if not user_article_info.pre_study_audio:
            user_article_info.pre_study_audio = audio_file_path
            user_article_info.pre_study_date = aware_date
        else:
            user_article_info.post_study_audio = audio_file_path
            user_article_info.post_study_date = aware_date
        user_article_info.save()

        audio_segments = split_audio_if_needed(audio_file_path)
        recognized_text = ''
        for segment in audio_segments:
            recognized_text += recognize_audio(segment, baidu_api_key, SECRET_KEY, user_id)
        accuracy = calculate_accuracy(original_text, recognized_text)
        # os.remove(audio_file_path)
        return JsonResponse({'recognized_text': recognized_text, 'accuracy': accuracy})
    return JsonResponse({'message': '请求无效'}, status=400)

def save_accuracy(request):
    if request.method == 'POST':
        user = request.user
        data = json.loads(request.body)
        accuracy = data.get('accuracy')
        fieldName = data.get('fieldName')
        current_article = user.current_article
        if not current_article:
            return JsonResponse({'message': '用户没有当前阅读的文章'}, status=400)
        user_article_info, created = UserArticleLearningInfo.objects.get_or_create(
            user=user,
            article=current_article
        )
        if fieldName == 'pre_study_accuracy':
            user_article_info.pre_study_accuracy = accuracy
        elif fieldName == 'post_study_accuracy':
            user_article_info.post_study_accuracy = accuracy
        user_article_info.save()
        return JsonResponse({'message': '正确率保存成功'})
    return JsonResponse({'message': '请求无效'}, status=400)

def user_page(request):
    # 检查用户是否已登录
    if not request.user.is_authenticated:
        return redirect('login')  # 重定向到登录页面，需要根据实际情况修改登录页面的 URL 名称
    user = request.user
    # 查询所有文章标题
    article_titles = ArticleTitle.objects.all()
    # 默认显示第一篇文章内容，如果没有文章则为空
    current_article = article_titles.first() if article_titles else None
    if current_article:
        article_content_objects = ArticleContent.objects.filter(article_title=current_article).order_by('id')
        article_lines = []
        for content_obj in article_content_objects:
            content_text = content_obj.content
            lines = split_lines(content_text)
            article_lines.extend(lines)
    else:
        article_lines = []
    # 获取用户学习文章的准确率信息
    user_learning_info = {}
    for article in article_titles:
        try:
            info = UserArticleLearningInfo.objects.get(user=user, article=article)
            user_learning_info[article.id] = {
                'pre_study_accuracy': info.pre_study_accuracy,
                'post_study_accuracy': info.post_study_accuracy
            }
        except UserArticleLearningInfo.DoesNotExist:
            user_learning_info[article.id] = {
                'pre_study_accuracy': 0.0,
                'post_study_accuracy': 0.0
            }

    return render(request, 'userpage.html', {
        'username': user.username,
        'password_plain': user.password_plain,
        'article_titles': article_titles,
        'article': current_article,
        'content': article_lines,
        'user_learning_info': user_learning_info
    })

def get_article_content(request, article_id):
    try:
        article = ArticleTitle.objects.get(id=article_id)
        article_content_objects = ArticleContent.objects.filter(article_title=article).order_by('id')
        user = request.user
        try:
            learning_info = UserArticleLearningInfo.objects.get(user=user, article=article)
            pre_study_accuracy = learning_info.pre_study_accuracy
            post_study_accuracy = learning_info.post_study_accuracy
        except UserArticleLearningInfo.DoesNotExist:
            pre_study_accuracy = 0.0
            post_study_accuracy = 0.0

        content_list = []
        for content_obj in article_content_objects:
            content_text = content_obj.content
            lines = split_lines(content_text)
            content_list.extend(lines)

        return JsonResponse({
            'article_title': article.title,
            'article_content': content_list,
            'pre_study_accuracy': pre_study_accuracy,
            'post_study_accuracy': post_study_accuracy
        })
    except ArticleTitle.DoesNotExist:
        return JsonResponse({'error': '文章不存在'}, status=404)
    
def get_all_users(request):
    print("userall")
    users = CustomUser.objects.all()
    user_list = [{'id': user.id, 'username': user.username} for user in users]
    print(user_list) 
    return JsonResponse(user_list, safe=False)
    
def get_learning_info(request, user_id):
    print("1")
    try:
        user = CustomUser.objects.get(id=user_id)
        learning_records = UserArticleLearningInfo.objects.filter(user=user)
        print("2")
        data = []
        for record in learning_records:
            pre_study_audio_url = record.pre_study_audio.url if record.pre_study_audio else ''
            post_study_audio_url = record.post_study_audio.url if record.post_study_audio else ''
            if pre_study_audio_url.startswith('/media/media'):
                pre_study_audio_url = pre_study_audio_url.replace('/media/media', '/media')
            # 处理学习后录音路径，去除多余的 /media
            if post_study_audio_url.startswith('/media/media'):
                post_study_audio_url = post_study_audio_url.replace('/media/media', '/media')

            print(f"文章标题: {record.article.title}")
            print(f"学习前录音 URL: {pre_study_audio_url}")
            print(f"学习前日期: {record.pre_study_date.strftime('%Y-%m-%d %H:%M:%S') if record.pre_study_date else ''}")
            print(f"学习后录音 URL: {post_study_audio_url}")
            print(f"学习后日期: {record.post_study_date.strftime('%Y-%m-%d %H:%M:%S') if record.post_study_date else ''}")
            data.append({
                'article_title': record.article.title,
                'pre_study_audio': pre_study_audio_url,
                'pre_study_date': record.pre_study_date.strftime('%Y-%m-%d %H:%M:%S') if record.pre_study_date else '',
                'post_study_audio': post_study_audio_url,
                'post_study_date': record.post_study_date.strftime('%Y-%m-%d %H:%M:%S') if record.post_study_date else ''
            })

        return JsonResponse(data, safe=False)
    except CustomUser.DoesNotExist:
        return JsonResponse({'message': '用户不存在'}, status=404)
    except Exception as e:
        return JsonResponse({'message': str(e)}, status=500)