function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie!== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

// const csrftoken = getCookie('csrftoken');
const audioPlayer = document.getElementById('audioPlayer');
const audioSeek = document.getElementById('audioSeek');
let pausedTime = 0; 

document.getElementById('beginplay').addEventListener('click', function () {
    document.getElementById('audioPlayer').style.display = 'block';
    fetch('/start_audio_playback/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken')
        },
        body: JSON.stringify({})
    })
   .then(response => response.json())
   .then(data => {
        if (data.success) {
            // 对文件名部分进行编码
            const audioUrlParts = data.audio_url.split('/');
            const encodedFileName = encodeURIComponent(audioUrlParts.pop());
            const encodedAudioUrl = audioUrlParts.join('/') + '/' + encodedFileName;
            audioPlayer.src = encodedAudioUrl;
            audioPlayer.play();
            console.log('开始播放录音');
        } else {
            console.error('开始播放失败:', data.message);
        }
    })
   .catch(error => {
        console.error('请求出错:', error);
    });
});

document.getElementById('stopplay').addEventListener('click', function () {
    pausedTime = audioPlayer.currentTime;
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
    console.log('停止播放录音');
});

document.getElementById('nxt2').addEventListener('click', function () {
    pausedTime = audioPlayer.currentTime;
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
    console.log('停止播放录音');
});

document.getElementById('continueplay').addEventListener('click', function () {
    audioPlayer.currentTime = pausedTime;
    audioPlayer.play();
    console.log('继续播放录音');
});

// 监听音频元数据加载完成事件，设置进度条最大值
audioPlayer.addEventListener('loadedmetadata', function () {
    audioSeek.max = audioPlayer.duration;
});

// 监听音频播放进度变化，更新进度条位置
audioPlayer.addEventListener('timeupdate', function () {
    audioSeek.value = audioPlayer.currentTime;
});

// 监听进度条拖动事件，实现跳转播放
audioSeek.addEventListener('input', function () {
    audioPlayer.currentTime = audioSeek.value;
});