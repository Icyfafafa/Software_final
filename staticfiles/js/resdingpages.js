function tosecond() {
    //disappear
    document.getElementById('first').style.display = 'none';
    const recordButton = document.getElementsByClassName('reading-function-button');
    for (let i = 0; i < recordButton.length; i++) {
        recordButton[i].style.display = 'none';
    }
    const functButton = document.getElementsByClassName('function-button');
    for(let i = 0 ; i < functButton.length ; i++) {
        functButton[i].style.display = 'none';
    }
    //display
    document.getElementById('second').style.display = 'block';
    const playButton = document.getElementsByClassName('reading-function-button2');
    for(let i = 0 ; i <playButton.length; i++) {
        playButton[i].style.display = 'block';
    }
}

function tothird() {
    //disappear
    document.getElementById('second').style.display = 'none';
    const playButton = document.getElementsByClassName('reading-function-button2');
    for(let i = 0 ; i <playButton.length; i++) {
        playButton[i].style.display = 'none';
    }
    //display
    document.getElementById('third').style.display = 'block';
    document.getElementById('final').style.display = 'block';
    document.getElementById('audioPlayer').style.display = 'none';
    const lastButton = document.getElementsByClassName('reading-function-button3');
    for(let i = 0 ; i <lastButton.length; i++) {
        lastButton[i].style.display = 'block';
    }

}

document.getElementById('nxt1').addEventListener('click',function(){
    tosecond();
});
document.getElementById('nxt2').addEventListener('click',function(){
    tothird();
});

// -------------------------------------------------------------------------------------------------------------------------------------

function tiaohanga() {
    const lineAdjustBtns = document.querySelectorAll('.line-adjust-btn');
    for (let i = 0; i < lineAdjustBtns.length; i++) {
        lineAdjustBtns[i].style.display = 'inline-block';
    }
    document.getElementById('tiaohang').style.display = 'none';
    document.getElementById('huanhang').style.display = 'none';
    document.getElementById('daunci').style.display = 'none';
    document.getElementById('tianzi').style.display = 'none';
    document.getElementById('tongyici').style.display = 'none';
    document.getElementById('back4').style.display = 'inline-block';
    document.getElementById('huanyuan').style.display = 'inline-block';
}

function backtiaohanga() {
    const lineAdjustBtns = document.querySelectorAll('.line-adjust-btn');
    for (let i = 0; i < lineAdjustBtns.length; i++) {
        lineAdjustBtns[i].style.display = 'none';
    }
    document.getElementById('tiaohang').style.display = 'inline-block';
    document.getElementById('huanhang').style.display = 'inline-block';
    document.getElementById('daunci').style.display = 'inline-block';
    document.getElementById('tianzi').style.display = 'inline-block';
    document.getElementById('tongyici').style.display = 'inline-block';
    document.getElementById('back4').style.display = 'none';
    document.getElementById('huanyuan').style.display = 'none';
}

const articleBox = document.getElementById('article-box');
const lineContainers = Array.from(articleBox.querySelectorAll('.line-container'));
const lineAdjustBtns = document.querySelectorAll('.line-adjust-btn');

let currentPage = 0;
let pages = [];
let isCalculating = false;
let lineSpacingIndex = 0;
const fixedLineHeights = [44, 24, 32, 40]; 
const lineSpacingArray = [5, 3, 2, 1];
const aa = [44, 73, 110, 150]
// 新增数组，用于记录每一行的行间距
const lineSpacingPerLine = new Array(lineContainers.length).fill(1); 

document.getElementById('tiaohang').addEventListener('click', function () {
    tiaohanga();
});

document.getElementById('back4').addEventListener('click', function() {
    backtiaohanga();
    // lineSpacingPerLine.fill(1);
    // calculatePages();
});

document.addEventListener('DOMContentLoaded', function () {
    // 精确分页计算
    function calculatePages() {
        if (isCalculating) return;
        isCalculating = true;

        pages = [[]];
        let currentHeight = 0;
        const maxHeight = 440;
        console.log('开始计算分页，最大高度: ', maxHeight);
        lineContainers.forEach((container, index) => {
            const currentSpacing = lineSpacingPerLine[index];
            const lineHeightIndex = Math.min(Math.floor(currentSpacing) - 1, fixedLineHeights.length - 1);
            // const lineHeight = fixedLineHeights[lineHeightIndex] + 
            //     parseInt(window.getComputedStyle(container).marginTop) +
            //     parseInt(window.getComputedStyle(container).marginBottom);
            const lineHeight = aa[lineHeightIndex];
            console.log(`第 ${index} 行，行间距倍数: ${currentSpacing}，固定行高: ${fixedLineHeights[lineHeightIndex]}px，计算后行高: ${lineHeight}px`);
            // const rect = container.getBoundingClientRect();
            // const currentSpacing = lineSpacingPerLine[index];
            // const lineHeight = rect.height * currentSpacing +
            //     parseInt(window.getComputedStyle(container).marginTop) +
            //     parseInt(window.getComputedStyle(container).marginBottom);
            // console.log(`第 ${index} 行，原始高度: ${rect.height}px，行间距倍数: ${currentSpacing}，计算后行高: ${lineHeight}px`);
            if (currentHeight + lineHeight > maxHeight) {
                if (pages[pages.length - 1].length === 0) {
                    pages[pages.length - 1].push(container);
                    currentHeight = lineHeight;
                } else {
                    pages.push([container]);
                    currentHeight = lineHeight;
                }
                // console.log(`第 ${index} 行触发分页，当前页数: ${pages.length}`);
            } else {
                pages[pages.length - 1].push(container);
                currentHeight += lineHeight;
                // console.log(`第 ${index} 行添加到当前页，当前页累计高度: ${currentHeight}px`);
            }
        });

        document.querySelector('.pagination-btns').style.display =
            pages.length > 1? 'flex' : 'none';

        showPage(currentPage);
        isCalculating = false;
    }
    // 显示指定页
    function showPage(pageIndex) {
        // console.log(`尝试显示第 ${pageIndex} 页`);
        lineContainers.forEach(c => c.style.display = 'none');
        pages[pageIndex].forEach(c => c.style.display = 'block');
        currentPage = pageIndex;
        articleBox.scrollTop = 0;
        // console.log(`成功显示第 ${pageIndex} 页，该页行数: ${pages[pageIndex].length}`);
    }
    // 分页按钮功能
    window.prevPage = () => {
        if (currentPage > 0) showPage(currentPage - 1);
    };
    window.nextPage = () => {
        if (currentPage < pages.length - 1) showPage(currentPage + 1);
    };

    // 增强的行间距调整
    document.querySelectorAll('.line-adjust-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const startIndex = lineContainers.indexOf(this.closest('.line-container'));
            const currentSpacing = lineSpacingArray[lineSpacingIndex];
            // console.log(`点击按钮，起始索引: ${startIndex}，当前行间距倍数: ${currentSpacing}`);
            for (let i = startIndex + 1; i < lineContainers.length; i++) {
                lineSpacingPerLine[i] = currentSpacing;
                const container = lineContainers[i];
                container.style.lineHeight = currentSpacing + 'em';
                const btnInContainer = container.querySelector('.line-adjust-btn');
                if (btnInContainer) {
                    btnInContainer.style.lineHeight = currentSpacing + 'em';
                }
                // console.log(`设置第 ${i} 行的行间距倍数为: ${currentSpacing}`);
            }

            // for(let i = 0 ; i < lineSpacingPerLine.length ; i++)
            //     console.log(i,lineSpacingPerLine[i]);
            // console.log("------------------------------------------------------------");
            lineSpacingIndex++;
            if (lineSpacingIndex >= lineSpacingArray.length) {
                lineSpacingIndex = 0;
            }

            setTimeout(() => {
                calculatePages();
                showPage(Math.min(currentPage, pages.length - 1));
            }, 150);
        });
    });

    document.getElementById('huanyuan').addEventListener('click', function () {
        // 重置行间距为正常（假设为 1）
        // console.log("------------------------------------------------------------");
        lineSpacingPerLine.fill(1);
        const currentSpacinga = lineSpacingArray[3];
        // console.log(`点击按钮，起始索引: ${startIndex}，当前行间距倍数: ${currentSpacing}`);
        for (let i = 0 ; i < lineContainers.length; i++) {
            lineSpacingPerLine[i] = currentSpacinga;
            const container = lineContainers[i];
            container.style.lineHeight = currentSpacinga + 'em';
            const btnInContainer = container.querySelector('.line-adjust-btn');
            if (btnInContainer) {
                btnInContainer.style.lineHeight = currentSpacinga + 'em';
            }
            // console.log(`设置第 ${i} 行的行间距倍数为: ${currentSpacinga}`);
        }
        // 重新计算分页
        calculatePages();
        // 显示第一页
        showPage(0);
    });

    // 初始化
    calculatePages();
    let resizeTimer;
    window.addEventListener('resize', () => {
        // console.log('窗口大小改变，开始处理');
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            lineContainers.forEach(c => c.style.lineHeight = '');
            lineSpacingPerLine.fill(1);
            // console.log('重置行间距，所有行间距倍数设为 1');
            calculatePages();
            // console.log('窗口大小改变后重新计算分页完成');
        }, 300);
    });
});