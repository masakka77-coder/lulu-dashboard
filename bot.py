import discord
from discord.ext import commands, tasks
from datetime import datetime, time, timezone, timedelta
import requests
from bs4 import BeautifulSoup

intents = discord.Intents.default()
intents.message_content = True

bot = commands.Bot(command_prefix='!', intents=intents)

# 한국 시간(KST) 설정 (UTC+9)
kst = timezone(timedelta(hours=9))

# 1. 아침 출석 자동 스케줄러
@tasks.loop(time=time(hour=9, minute=0, tzinfo=kst))
async def auto_attendance():
    channel_id = 1529050764469735426  
    channel = bot.get_channel(channel_id)
    
    if channel:
        app_list = [
            "1. 모니모",
            "2. 영끌",
            "3. 캐시모어",
            "4. 동백전",
            "5. 플레이오"
        ]
        text = "굿모닝 루루! ☀️ 오늘 챙겨야 할 출석 체크 리스트야!\n" + "\n".join(app_list)
        await channel.send(text)
@bot.command(name="출석")
async def 출석(ctx):
    await ctx.send("🚨 루루야! 곰사냥 알람 테스트다! 🔥🐻")

# 2. WOS 곰사냥 알람 스케줄러 (시작 20분 전인 밤 10시 40분!)
@tasks.loop(time=time(hour=22, minute=40, tzinfo=kst))
async def bear_hunt_alarm():
    channel_id = 1529050764469735426  
    channel = bot.get_channel(channel_id)
    
    if channel:
        base_date = datetime(2026, 7, 25, tzinfo=kst).date()
        today = datetime.now(kst).date()
        
        days_diff = (today - base_date).days
        
        if days_diff >= 0 and days_diff % 2 == 0:
         text = "🚨 루루야! 20분 뒤 밤 11시 WOS 곰사냥 시작이야! 빨리 준비해! 🔥🐻"
         await channel.send(text)

@bot.event
async def on_ready():
    print(f'로그인 성공: {bot.user}')
    
    # 출석 스케줄러 시작
    if not auto_attendance.is_running():
        auto_attendance.start() 
        
    # 곰사냥 알람 스케줄러 시작
    if not bear_hunt_alarm.is_running():
        bear_hunt_alarm.start()



from bs4 import BeautifulSoup  # 여기 오타 수정!

# 3. 실시간 날씨 알리미
@tasks.loop(time=time(hour=7, minute=0, tzinfo=kst))  # 아침 7시
async def weather_alarm():
    channel_id = 1529050764469735426
    channel = bot.get_channel(channel_id)
    
    if channel:
        url = "https://search.naver.com/search.naver?query=날씨"
        headers = {'User-Agent': 'Mozilla/5.0'}
        response = requests.get(url, headers=headers)
        
        if response.status_code == 200:
                soup = BeautifulSoup(response.text, 'html.parser')
                temp = soup.select_one('div.temperature_text')
                summary = soup.select_one('p.summary')
                
                temp_text = temp.get_text(strip=True) if temp else "온도 정보 없음"
                # separator=" "를 추가해 텍스트들이 붙어 나오는 걸 막아줌!
                summary_text = summary.get_text(separator=" ", strip=True) if summary else "상태 정보 없음"
                
                text = f"☀️ 루루야, 날씨 브리핑이다구!\n🌡️ {temp_text}\n📌 상태: {summary_text}"
                await channel.send(text)
         
@bot.command()
async def 날씨(ctx):
    url = "https://search.naver.com/search.naver?query=날씨"
    headers = {'User-Agent': 'Mozilla/5.0'}
    response = requests.get(url, headers=headers)
    
    if response.status_code == 200:
        soup = BeautifulSoup(response.text, 'html.parser')
        temp = soup.select_one('div.temperature_text')
        summary = soup.select_one('p.summary')
        
        temp_text = temp.get_text(strip=True) if temp else "온도 정보 없음"
        # separator=" "를 추가해 텍스트들이 붙어 나오는 걸 막아줌!
        summary_text = summary.get_text(separator=" ", strip=True) if summary else "상태 정보 없음"
        
        text = f"☀️ 루루야, 날씨 브리핑이다구!\n🌡️ {temp_text}\n📌 상태: {summary_text}"
        await ctx.send(text)
    else:
        await ctx.send("날씨 정보를 불러오지 못했어 ㅠㅠ")       

# on_ready 함수 안에는 이걸 넣어줘!
@bot.event
async def on_ready():
    print(f'로그인 성공: {bot.user}')
    
    if not auto_attendance.is_running():
        auto_attendance.start()
        
    if not bear_hunt_alarm.is_running():
        bear_hunt_alarm.start()
        
    if not weather_alarm.is_running():   # <-- 요게 weather_alarm 시작 구문!
        weather_alarm.start()

            # 봇 실행은 무조건 코드 가장 마지막에!
import os
from dotenv import load_dotenv

load_dotenv()

bot.run(os.getenv("DISCORD_TOKEN"))
