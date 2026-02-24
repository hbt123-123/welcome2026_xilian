// script.js
// Photo-slice animation: replace each tile's background with part of local photo

document.addEventListener('DOMContentLoaded', function(){
  const startBtn = document.getElementById('startBtn');
  const grid = document.getElementById('heartGrid');

  const COLS = 15, ROWS = 15;
  const CENTER_COL = 8, CENTER_ROW = 8; // center for distance calculations
  const ZOOM_FACTOR = 1.2; // >1 = zoom in (image appears larger inside heart)
  
  // 38张图片的路径数组（优化版本）
  const imagePaths = [
    'images/heart-photo1.jpg',
    'images/heart-photo3.jpg', 
    'images/heart-photo4.jpg',
    'images/heart-photo5.jpg',
    'images/heart-photo6.jpg',
    'images/heart-photo7.jpg',
    'images/heart-photo8.jpg',
    'images/heart-photo9.jpg',
    'images/heart-photo10.jpg',
    'images/heart-photo1.jpg',
    'images/heart-photo3.jpg',
    'images/heart-photo4.jpg', 
    'images/heart-photo5.jpg',
    'images/heart-photo6.jpg',
    'images/heart-photo7.jpg',
    'images/heart-photo8.jpg',
    'images/heart-photo9.jpg',
    'images/heart-photo10.jpg',
    'images/heart-photo1.jpg',
    'images/heart-photo3.jpg',
    'images/heart-photo4.jpg',
    'images/heart-photo5.jpg',
    'images/heart-photo6.jpg',
    'images/heart-photo7.jpg',
    'images/heart-photo8.jpg',
    'images/heart-photo9.jpg',
    'images/heart-photo10.jpg',
    'images/heart-photo1.jpg',
    'images/heart-photo3.jpg',
    'images/heart-photo4.jpg',
    'images/heart-photo5.jpg',
    'images/heart-photo6.jpg',
    'images/heart-photo7.jpg',
    'images/heart-photo8.jpg',
    'images/heart-photo9.jpg',
    'images/heart-photo10.jpg',
    'images/heart-photo1.jpg',
    'images/heart-photo3.jpg'
  ];

  // Create an offscreen canvas and Path2D heart shape (parametric) scaled to grid size
  function buildHeartPath(width, height){
    const path = new Path2D();
    // Parametric heart curve (normalized)
    const points = [];
    for(let t=0; t<=Math.PI*2; t += 0.02){
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
      points.push([x,y]);
    }

    // find bounds of parametric points
    const xs = points.map(p=>p[0]);
    const ys = points.map(p=>p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);

    // scale to target width/height with padding
    const pad = Math.min(width, height) * 0.05;
    const scaleX = (width - pad*2) / (maxX - minX);
    const scaleY = (height - pad*2) / (maxY - minY);
    const scale = Math.min(scaleX, scaleY);

    const offsetX = (width - (maxX - minX) * scale) / 2 - minX * scale;
    const offsetY = (height - (maxY - minY) * scale) / 2 - minY * scale;

    points.forEach((p,i)=>{
      const px = p[0] * scale + offsetX;
      // invert Y to flip heart vertically (so the point faces down)
      const py = -p[1] * scale + offsetY;
      if(i===0) path.moveTo(px, py); else path.lineTo(px, py);
    });
    path.closePath();
    return path;
  }

  // 创建粒子效果
  function createParticles() {
    const container = document.getElementById('particlesContainer');
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      
      // 随机大小和位置
      const size = Math.random() * 6 + 2;
      const left = Math.random() * 100;
      const animationDelay = Math.random() * 6;
      
      particle.style.width = size + 'px';
      particle.style.height = size + 'px';
      particle.style.left = left + '%';
      particle.style.animationDelay = animationDelay + 's';
      particle.style.animationDuration = (Math.random() * 3 + 4) + 's';
      
      container.appendChild(particle);
    }
  }
  
  // 生成爱心形状的格子（带合并效果）
  function generateHeartTiles(){
    // 计算网格像素大小 - 增大1.5倍
    const style = getComputedStyle(document.documentElement);
    const baseTileSize = 32; 
    const tileSize = baseTileSize * 1.5; // 增大1.5倍
    const gap = parseFloat(style.getPropertyValue('--gap-size')) || 6;

    const gridW = COLS * tileSize + (COLS - 1) * gap;
    const gridH = ROWS * tileSize + (ROWS - 1) * gap;

    const canvas = document.createElement('canvas');
    canvas.width = gridW;
    canvas.height = gridH;
    const ctx = canvas.getContext('2d');

    const heartPath = buildHeartPath(canvas.width, canvas.height);

    const heartTiles = [];
    for(let r=1;r<=ROWS;r++){
      for(let c=1;c<=COLS;c++){
        // compute cell top-left
        const x = (c - 1) * (tileSize + gap);
        const y = (r - 1) * (tileSize + gap);
        const centerX = x + tileSize/2;
        const centerY = y + tileSize/2;
        if(ctx.isPointInPath(heartPath, centerX, centerY)){
          heartTiles.push({col:c, row:r});
        }
      }
    }

    // 分离外层和内层格子
    const { outerTiles, innerTiles } = separateOuterAndInnerTiles(heartTiles);
    
    // 合并内层格子
    const mergedGroups = mergeInnerTiles(innerTiles);
    
    // 创建外层格子
    outerTiles.forEach((cell, idx)=>{
      const d = document.createElement('div');
      d.className = 'tile merged-tile';
      d.style.gridColumn = cell.col;
      d.style.gridRow = cell.row;
      d.dataset.col = cell.col;
      d.dataset.row = cell.row;
      d.dataset.imageIndex = idx % imagePaths.length;
      d.dataset.size = '1';
      d.style.width = `${tileSize}px`;
      d.style.height = `${tileSize}px`;
      grid.appendChild(d);
    });

    // 创建合并后的内层格子组
    mergedGroups.forEach((group, groupIndex)=>{
      const baseIndex = outerTiles.length + groupIndex * 2; // 确保图片循环分配
      
      // 只创建一个合并格子元素，让它跨越整个组
      if (group.length > 1) {
        const d = document.createElement('div');
        d.className = 'tile merged-tile';
        d.dataset.col = group[0].col;
        d.dataset.row = group[0].row;
        d.dataset.imageIndex = baseIndex % imagePaths.length;
        d.dataset.size = group.length.toString();
        d.dataset.groupIndex = groupIndex.toString();
        
        // 设置合并格子的网格跨越和尺寸
        const groupInfo = getMergedTilePosition(group[0].col, group[0].row, group, tileSize, gap);
        d.style.gridColumn = groupInfo.gridColumn;
        d.style.gridRow = groupInfo.gridRow;
        d.style.width = `${groupInfo.width}px`;
        d.style.height = `${groupInfo.height}px`;
        d.style.position = 'relative';
        
        grid.appendChild(d);
      } else {
        // 单个格子直接创建
        const d = document.createElement('div');
        d.className = 'tile merged-tile';
        d.dataset.col = group[0].col;
        d.dataset.row = group[0].row;
        d.dataset.imageIndex = baseIndex % imagePaths.length;
        d.dataset.size = '1';
        d.dataset.groupIndex = groupIndex.toString();
        
        // 设置单格子的网格跨越和尺寸
        const groupInfo = getMergedTilePosition(group[0].col, group[0].row, group, tileSize, gap);
        d.style.gridColumn = groupInfo.gridColumn;
        d.style.gridRow = groupInfo.gridRow;
        d.style.width = `${groupInfo.width}px`;
        d.style.height = `${groupInfo.height}px`;
        d.style.position = 'relative';
        
        grid.appendChild(d);
      }
    });
  }

  // 分离外层和内层格子
  function separateOuterAndInnerTiles(tiles) {
    const outerTiles = [];
    const innerTiles = [];
    
    tiles.forEach(tile => {
      const isOuter = isOuterTile(tile.col, tile.row, tiles);
      if (isOuter) {
        outerTiles.push(tile);
      } else {
        innerTiles.push(tile);
      }
    });
    
    return { outerTiles, innerTiles };
  }

  // 判断是否为外层格子（更严格的边缘检测）
  function isOuterTile(col, row, allTiles) {
    // 检查周围的8个方向（包括对角线）
    const neighbors = [
      { col: col - 1, row: row - 1 }, { col: col, row: row - 1 }, { col: col + 1, row: row - 1 },
      { col: col - 1, row: row },     /* 中心格子 */              { col: col + 1, row: row },
      { col: col - 1, row: row + 1 }, { col: col, row: row + 1 }, { col: col + 1, row: row + 1 }
    ];
    
    // 计算边界邻居数量（不包括自身）
    let boundaryNeighbors = 0;
    for (let neighbor of neighbors) {
      if (neighbor.col === col && neighbor.row === row) continue; // 跳过自身
      
      const hasNeighbor = allTiles.some(tile => 
        tile.col === neighbor.col && tile.row === neighbor.row
      );
      if (!hasNeighbor) {
        boundaryNeighbors++;
      }
    }
    
    // 如果边界邻居超过3个，则认为是外层格子
    return boundaryNeighbors >= 3;
  }

  // 合并内层格子为2个（水平/垂直）或4个（2×2正方形）组合
  function mergeInnerTiles(innerTiles) {
    const groups = [];
    const remainingTiles = [...innerTiles];
    // 只允许2个格子（相邻）或4个格子（2×2正方形）
    const mergeTypes = ['2adjacent', '2x2'];
    
    while (remainingTiles.length > 0) {
      // 随机选择合并类型
      const mergeType = mergeTypes[Math.floor(Math.random() * mergeTypes.length)];
      
      if (mergeType === '2adjacent') {
        // 合并为相邻的两个格子（2×1 或 1×2）
        if (remainingTiles.length < 2) break;
        
        const startTile = remainingTiles.splice(
          Math.floor(Math.random() * remainingTiles.length), 1
        )[0];
        const group = [startTile];
        
        // 找到与起始格子相邻的格子
        const neighbors = remainingTiles.filter(tile => 
          (Math.abs(tile.col - startTile.col) === 1 && tile.row === startTile.row) ||
          (Math.abs(tile.row - startTile.row) === 1 && tile.col === startTile.col)
        );
        
        if (neighbors.length > 0) {
          const neighborIndex = remainingTiles.indexOf(
            neighbors[Math.floor(Math.random() * neighbors.length)]
          );
          group.push(remainingTiles.splice(neighborIndex, 1)[0]);
        } else {
          // 如果没有相邻格子，跳过这个格子
          continue;
        }
        
        groups.push(group);
        
      } else if (mergeType === '2x2') {
        // 合并为2×2正方形的四个格子
        if (remainingTiles.length < 4) break;
        
        // 随机选择一个起始格子
        const startIndex = Math.floor(Math.random() * remainingTiles.length);
        const startTile = remainingTiles[startIndex];
        
        // 寻找能够组成2×2的格子组合
        const group = find2x2Group(startTile, remainingTiles);
        
        if (group && group.length === 4) {
          // 从remainingTiles中移除这个组
          group.forEach(tile => {
            const index = remainingTiles.findIndex(t => t.col === tile.col && t.row === tile.row);
            if (index !== -1) {
              remainingTiles.splice(index, 1);
            }
          });
          groups.push(group);
        }
        // 如果找不到2×2组合，跳过这个格子
      }
    }
    
    return groups;
  }

  // 寻找与起始格子组成2×2正方形的格子组
  function find2x2Group(startTile, availableTiles) {
    const group = [startTile];
    
    // 尝试4种2×2的组合方式
    const combinations = [
      // 左上角
      [{row: 0, col: 0}, {row: 0, col: 1}, {row: 1, col: 0}, {row: 1, col: 1}],
      // 右上角  
      [{row: 0, col: -1}, {row: 0, col: 0}, {row: 1, col: -1}, {row: 1, col: 0}],
      // 左下角
      [{row: -1, col: 0}, {row: -1, col: 1}, {row: 0, col: 0}, {row: 0, col: 1}],
      // 右下角
      [{row: -1, col: -1}, {row: -1, col: 0}, {row: 0, col: -1}, {row: 0, col: 0}]
    ];
    
    for (let combo of combinations) {
      const testGroup = [];
      let isValid = true;
      
      for (let offset of combo) {
        const targetCol = startTile.col + offset.col;
        const targetRow = startTile.row + offset.row;
        
        const tile = availableTiles.find(t => t.col === targetCol && t.row === targetRow);
        if (tile) {
          testGroup.push(tile);
        } else {
          isValid = false;
          break;
        }
      }
      
      if (isValid && testGroup.length === 4) {
        return testGroup;
      }
    }
    
    return null;
  }

  // 计算合并格子的网格位置和跨度
  function getMergedTilePosition(col, row, group, tileSize, gap) {
    if (group.length === 1) {
      return { 
        gridColumn: `${col} / ${col + 1}`, 
        gridRow: `${row} / ${row + 1}`,
        width: tileSize, 
        height: tileSize 
      };
    }
    
    // 找到组的边界
    const cols = group.map(cell => cell.col);
    const rows = group.map(cell => cell.row);
    const minCol = Math.min(...cols);
    const maxCol = Math.max(...cols);
    const minRow = Math.min(...rows);
    const maxRow = Math.max(...rows);
    
    // 使用网格跨越，让合并格子占据多个网格位置
    const gridColumn = `${minCol} / ${maxCol + 1}`;
    const gridRow = `${minRow} / ${maxRow + 1}`;
    
    const width = (maxCol - minCol + 1) * tileSize + (maxCol - minCol) * gap;
    const height = (maxRow - minRow + 1) * tileSize + (maxRow - minRow) * gap;
    
    return { gridColumn, gridRow, width, height };
  }

  function getTiles(){
    return Array.from(grid.querySelectorAll('.tile'));
  }

  function computeOrder(tiles){
    // compute Manhattan distance from center for each tile, then sort by distance asc, index asc
    const arr = tiles.map((t, i)=>{
      const col = parseInt(t.dataset.col,10);
      const row = parseInt(t.dataset.row,10);
      const dist = Math.abs(col - CENTER_COL) + Math.abs(row - CENTER_ROW);
      return {t, i, col, row, dist};
    });
    arr.sort((a,b)=> a.dist - b.dist || a.i - b.i);
    return arr;
  }

  // 初始化
  generateHeartTiles();
  createParticles();
  
  // 定期翻转所有照片
  function startFlippingAnimation() {
    setInterval(() => {
      const tiles = getTiles();
      tiles.forEach((tile, index) => {
        // 错开翻转时间，产生波浪效果
        setTimeout(() => {
          tile.classList.add('flip');
          
          // 翻转后更换图片
          setTimeout(() => {
            const currentImageIndex = parseInt(tile.dataset.imageIndex);
            const newImageIndex = (currentImageIndex + 1) % imagePaths.length;
            tile.dataset.imageIndex = newImageIndex;
            tile.style.backgroundImage = `url(${imagePaths[newImageIndex]})`;
            tile.classList.remove('flip');
          }, 300); // 翻转动画一半时间后更换图片
        }, index * 10); // 每个格子错开10ms
      });
    }, 10000); // 每10秒翻转一次
  }

  startBtn.addEventListener('click', function(){
    if(startBtn.disabled) return;
    startBtn.disabled = true;

    const tiles = getTiles();
    if(tiles.length === 0) return;

    // 准备格子的初始状态
    tiles.forEach(t=>{ 
      t.style.opacity = '0'; 
      t.style.transform = 'scale(0.95)'; 
    });

    const ordered = computeOrder(tiles);

    // 入场动画
    ordered.forEach((item)=>{
      const delay = item.dist * 20; // ms
      setTimeout(()=>{
        const tile = item.t;
        const imageIndex = parseInt(tile.dataset.imageIndex);
        const imagePath = imagePaths[imageIndex];
        
        // 直接使用背景图片
        tile.style.backgroundImage = `url(${imagePath})`;
        tile.style.backgroundSize = 'cover';
        tile.style.backgroundPosition = 'center';
        tile.style.backgroundRepeat = 'no-repeat';
        tile.style.opacity = '1';
        tile.style.transform = 'scale(1)';
      }, delay);
    });

    // 入场动画完成后启动翻转动画
    setTimeout(() => {
      // 让爱心有轻微的跳动效果
      grid.style.animation = 'heartbeat 2s ease-in-out infinite';
      
      // 启动定期翻转动画
      startFlippingAnimation();
    }, 2000); // 2秒后开始动画
  });

});

