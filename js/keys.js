// 글쇠를 쓰는 동안에만 초점 테두리를 보인다.
addEventListener('keydown', () => { document.documentElement.dataset.keys = ''; }, true);
addEventListener('pointerdown', () => { delete document.documentElement.dataset.keys; }, true);
