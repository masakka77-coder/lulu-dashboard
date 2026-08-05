import pygame
import random
import sys

# --- 초기 설정 ---
pygame.init()

WIDTH = 500
HEIGHT = 700
SCREEN = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("심플 도형 핀볼 v0.5")

WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
RED = (255, 0, 0)
BLUE = (0, 0, 255)
YELLOW = (255, 255, 0)

clock = pygame.time.Clock()
FPS = 60

# --- 게임 요소 설정 ---
PADDLE_WIDTH = 130
PADDLE_HEIGHT = 20
paddle_color = BLUE

# 플리퍼 위치를 바닥에 바짝 붙임
left_paddle_x = 50
right_paddle_x = 320
left_paddle_y = HEIGHT - 50
right_paddle_y = HEIGHT - 50
paddle_base_y = HEIGHT - 50
paddle_up_y = HEIGHT - 90

BALL_RADIUS = 10
ball_color = RED
ball_x = WIDTH // 2
ball_y = 200
ball_dx = random.choice([-3, 3])
ball_dy = 4

bumpers = [
    {"pos": (150, 200), "radius": 25},
    {"pos": (250, 100), "radius": 25},
    {"pos": (350, 200), "radius": 25},
]

running = True
while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False

    keys = pygame.key.get_pressed()
    if keys[pygame.K_z]:
        left_paddle_y = paddle_up_y
    else:
        left_paddle_y = paddle_base_y

    if keys[pygame.K_SLASH]:
        right_paddle_y = paddle_up_y
    else:
        right_paddle_y = paddle_base_y

    ball_x += ball_dx
    ball_y += ball_dy

    # 좌우 벽 충돌
    if ball_x - BALL_RADIUS <= 30 or ball_x + BALL_RADIUS >= WIDTH - 30:
        ball_dx *= -1
    # 천장 충돌
    if ball_y - BALL_RADIUS <= 0:
        ball_dy *= -1
        
    # 바닥에 완전히 빠졌을 때만 리셋 (플리퍼보다 아래)
    if ball_y >= HEIGHT:
        ball_x = WIDTH // 2
        ball_y = 200
        ball_dx = random.choice([-3, 3])
        ball_dy = 4

    # 왼쪽 플리퍼 충돌 (삼각형)
    if left_paddle_y <= ball_y + BALL_RADIUS <= left_paddle_y + PADDLE_HEIGHT and \
       left_paddle_x <= ball_x <= left_paddle_x + PADDLE_WIDTH:
        ball_dy = -abs(ball_dy) - 1
        rel = (ball_x - left_paddle_x) / PADDLE_WIDTH
        ball_dx = (rel - 0.3) * 7
        ball_y = left_paddle_y - BALL_RADIUS

    # 오른쪽 플리퍼 충돌 (삼각형)
    if right_paddle_y <= ball_y + BALL_RADIUS <= right_paddle_y + PADDLE_HEIGHT and \
       right_paddle_x <= ball_x <= right_paddle_x + PADDLE_WIDTH:
        ball_dy = -abs(ball_dy) - 1
        rel = (ball_x - right_paddle_x) / PADDLE_WIDTH
        ball_dx = (rel - 0.7) * 7
        ball_y = right_paddle_y - BALL_RADIUS

    for bumper in bumpers:
        dist = ((ball_x - bumper["pos"][0])**2 + (ball_y - bumper["pos"][1])**2)**0.5
        if dist <= BALL_RADIUS + bumper["radius"]:
            ball_dx *= -1
            ball_dy *= -1

    SCREEN.fill(BLACK)

    # 플리퍼 그리기
    # 왼쪽 플리퍼 (안쪽이 낮고 바깥쪽이 높은 진짜 핀볼 모양)
    left_points = [
        (left_paddle_x, left_paddle_y + PADDLE_HEIGHT), # 왼쪽 아래 (안쪽)
        (left_paddle_x + PADDLE_WIDTH, left_paddle_y),  # 오른쪽 위 (바깥쪽)
        (left_paddle_x, left_paddle_y)                  # 왼쪽 위 (안쪽 높이 기준 보정)
    ]
    pygame.draw.polygon(SCREEN, paddle_color, left_points)

    # 오른쪽 플리퍼 (안쪽이 낮고 바깥쪽이 높은 모양)
    right_points = [
        (right_paddle_x, right_paddle_y),             # 왼쪽 위 (바깥쪽)
        (right_paddle_x + PADDLE_WIDTH, right_paddle_y + PADDLE_HEIGHT), # 오른쪽 아래 (안쪽)
        (right_paddle_x + PADDLE_WIDTH, right_paddle_y) # 오른쪽 위 (안쪽 높이 기준 보정)
    ]
    pygame.draw.polygon(SCREEN, paddle_color, right_points)

    pygame.draw.circle(SCREEN, ball_color, (int(ball_x), int(ball_y)), BALL_RADIUS)

    for bumper in bumpers:
        pygame.draw.circle(SCREEN, YELLOW, bumper["pos"], bumper["radius"])

    pygame.display.flip()
    clock.tick(FPS)

pygame.quit()
sys.exit()