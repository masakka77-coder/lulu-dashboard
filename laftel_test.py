import requests

url = "https://api.laftel.net/api/search/v2/daily/"
headers = {"User-Agent": "Mozilla/5.0"}
response = requests.get(url, headers=headers)

if response.status_code == 200:
    anime_list = response.json()
    
    html_content = """<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <title>라프텔 요일별 대시보드</title>
    <style>
        body {
            background-color: #121212;
            color: #ffffff;
            font-family: 'Arial', sans-serif;
            margin: 0;
            padding: 20px;
        }
        h1 {
            text-align: center;
            color: #ff6b81;
            margin-bottom: 20px;
        }
        .search-container {
            display: flex;
            justify-content: center;
            margin-bottom: 20px;
        }
        .search-box {
            width: 300px;
            padding: 10px 15px;
            border-radius: 20px;
            border: 2px solid #ff6b81;
            background-color: #1e1e1e;
            color: #ffffff;
            font-size: 14px;
            outline: none;
        }
        .menu {
            display: flex;
            justify-content: center;
            gap: 10px;
            margin-bottom: 30px;
            flex-wrap: wrap;
        }
        .menu button {
            background-color: #1e1e1e;
            color: #ffffff;
            border: 2px solid #ff6b81;
            padding: 8px 15px;
            border-radius: 20px;
            cursor: pointer;
            font-weight: bold;
            transition: 0.2s;
        }
        .menu button:hover, .menu button.active {
            background-color: #ff6b81;
            color: #ffffff;
        }
        .grid {
            display: flex;
            flex-wrap: wrap;
            gap: 20px;
            justify-content: center;
        }
        .card {
            background: #1e1e1e;
            border-radius: 10px;
            width: 180px;
            overflow: hidden;
            box-shadow: 0 4px 8px rgba(0,0,0,0.3);
            transition: transform 0.2s;
            cursor: pointer;
            text-decoration: none;
            color: inherit;
            display: block;
        }
        .card:hover {
            transform: scale(1.05);
        }
        .card img {
            width: 100%;
            height: 250px;
            object-fit: cover;
        }
        .card-body {
            padding: 10px;
            text-align: center;
        }
        .title {
            font-size: 13px;
            font-weight: bold;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            margin-bottom: 5px;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            font-size: 11px;
            color: #ff6b81;
            margin-top: 4px;
        }
        .genre {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 110px;
        }
        .rating {
            font-weight: bold;
        }
    </style>
</head>
<body>
    <h1>🎬 라프텔 요일별 신작 대시보드</h1>
    
    <div class="search-container">
        <input type="text" id="searchBox" class="search-box" placeholder="🔍 애니메이션 제목 검색..." onkeyup="filterCards()">
    </div>

    <div class="menu">
        <button class="active" onclick="filterDay('all', this)">전체</button>
        <button onclick="filterDay('MON', this)">월</button>
        <button onclick="filterDay('TUE', this)">화</button>
        <button onclick="filterDay('WED', this)">수</button>
        <button onclick="filterDay('THU', this)">목</button>
        <button onclick="filterDay('FRI', this)">금</button>
        <button onclick="filterDay('SAT', this)">토</button>
        <button onclick="filterDay('SUN', this)">일</button>
    </div>

    <div class="grid" id="anime-grid">
"""

    for anime in anime_list:
        title = anime.get('name', '제목 없음')
        img_url = anime.get('img', '')
        days = anime.get('released_days', []) 
        days_str = ",".join(days) if days else ""
        
        genres = anime.get('genres', [])
        genre_str = ", ".join(genres) if genres else "장르 없음"
        
        # 평점 정보 (없으면 N/A)
        rating = anime.get('rating', 'N/A')
        
        # 라프텔 상세 페이지 링크 (ID 기반)
        anime_id = anime.get('id', '')
        detail_url = f"https://laftel.net/item/{anime_id}" if anime_id else "https://laftel.net"
        
        html_content += f"""
        <a href="{detail_url}" target="_blank" class="card" data-days="{days_str}" data-title="{title.lower()}">
            <img src="{img_url}" alt="{title}">
            <div class="card-body">
                <div class="title">{title}</div>
                <div class="info-row">
                    <span class="genre">{genre_str}</span>
                    <span class="rating">⭐ {rating}</span>
                </div>
            </div>
        </a>
"""

    html_content += """
    </div>

    <script>
        let currentDay = 'all';

        function filterDay(day, btn) {
            document.querySelectorAll('.menu button').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentDay = day;
            filterCards();
        }

        function filterCards() {
            const query = document.getElementById('searchBox').value.toLowerCase();
            const cards = document.querySelectorAll('.card');

            cards.forEach(card => {
                const cardDays = card.getAttribute('data-days');
                const cardTitle = card.getAttribute('data-title');
                
                const matchDay = (currentDay === 'all' || cardDays.includes(currentDay));
                const matchSearch = cardTitle.includes(query);

                if (matchDay && matchSearch) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        }
    </script>
</body>
</html>
"""

    with open("laftel_dashboard.html", "w", encoding="utf-8") as f:
        f.write(html_content)
    
    print("검색, 평점, 상세 링크 기능 추가 완료! 🚀")
else:
    print(f"API 호출 실패 ㅠㅠ 코드: {response.status_code}")