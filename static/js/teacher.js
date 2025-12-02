document.addEventListener('DOMContentLoaded', function () {
    console.log('JavaScript code started');
    const userList = document.getElementById('user-ul');
    const learningInfo = document.getElementById('learning-info');

    const changeBackgroundColor = function (element) {
        // 获取所有用户项
        const userItems = document.querySelectorAll('.user');
        // 遍历所有用户项，将其背景色重置为默认颜色
        userItems.forEach(function (item) {
            item.style.backgroundColor = '';
        });
        // 将当前点击的用户项背景色设置为浅色
        element.style.backgroundColor = 'lightgray';
    };

    // 为用户列表添加点击事件监听器
    userList.addEventListener('click', function (event) {
        if (event.target.classList.contains('user')) {
            changeBackgroundColor(event.target);
        }
    });

    // 获取所有用户信息并显示
    fetch('/get_all_users/')
      .then(response => response.json())
      .then(data => {
            data.forEach(user => {
                const listItem = document.createElement('li');
                listItem.dataset.userId = user.id;
                listItem.classList.add('user');
                listItem.textContent = user.username;
                console.log('Created list item:', listItem.textContent);
                userList.appendChild(listItem);
                console.log('Appended list item to userList');
            });
        })
      .catch(error => {
            console.error('获取用户列表出错:', error);
        });

    userList.addEventListener('click', function (event) {
        if (event.target.classList.contains('user')) {
            const userId = event.target.dataset.userId;

            // 发送请求获取学习信息
            fetch(`/get_learning_info/${userId}/`)
              .then(response => response.json())
              .then(data => {
                    // 清空之前的学习信息
                    learningInfo.innerHTML = '';

                    if (data.length > 0) {
                        const articleList = document.createElement('ul');
                        data.forEach(record => {
                            const listItem = document.createElement('li');
                            const preStudyAudio = record.pre_study_audio;
                            const postStudyAudio = record.post_study_audio;

                            // 处理学习前录音链接
                            const preStudyAudioUrlParts = preStudyAudio.split('/');
                            const preEncodedFileName = encodeURIComponent(preStudyAudioUrlParts.pop());
                            const preEncodedAudioUrl = preStudyAudioUrlParts.join('/') + '/' + preEncodedFileName;

                            // 处理学习后录音链接
                            const postStudyAudioUrlParts = postStudyAudio.split('/');
                            const postEncodedFileName = encodeURIComponent(postStudyAudioUrlParts.pop());
                            const postEncodedAudioUrl = postStudyAudioUrlParts.join('/') + '/' + postEncodedFileName;

                            // 调试代码：输出学习前录音链接
                            console.log('学习前录音链接aaaaa:', preEncodedAudioUrl); 
                            // 调试代码：输出学习后录音链接
                            console.log('学习后录音链接aaaaa:', postEncodedAudioUrl); 

                            listItem.innerHTML = `
                                文章名：${record.article_title}
                                <br>
                                学习前录音：<a href="${preEncodedAudioUrl}" target="_blank">点击播放</a>
                                <br>
                                学习后录音：<a href="${postEncodedAudioUrl}" target="_blank">点击播放</a>
                            `;
                            articleList.appendChild(listItem);
                        });
                        learningInfo.appendChild(articleList);
                        learningInfo.classList.remove('hidden');
                    } else {
                        learningInfo.innerHTML = '暂无学习信息';
                        learningInfo.classList.remove('hidden');
                    }
                })
              .catch(error => {
                    console.error('请求出错:', error);
                });
        }
    });
});