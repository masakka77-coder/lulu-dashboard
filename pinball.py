import pygame
import sys
import random

# 초기화
pygame.init()
WIDTH, HEIGHT = 400, 600
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("미니 핀볼 랜덤 컬러 에디션")

clock = pygame.time.Clock()
font = pygame.font.SysFont(None, 30)

# 색상 정의
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
RED = (255, 50, 50)
BLUE = (50, 150, 255)
YELLOW = (255, 220, 50)
GREEN = (50, 205, 50)
MAGENTA = (255, 0, 255)

BLOCK_COLORS = [RED, BLUE, YELLOW, GREEN, MAGENTA]

# 게임 변수 초기화 함수 (랜덤 배치)
def reset_game():
    global ball_x, ball_y, ball_dx, ball_dy, flipper_x, score, blocks
    ball_x = WIDTH // 2
    ball_y = 200
    ball_dx = random.choice([-3, 3])  # 시작 방향도 랜덤
    ball_dy = 3
    flipper_x = WIDTH // 2 - flipper_width // 2
    score = 0
    
    # 랜덤 블록 생성
    blocks = []
    cols = 5
    rows = 4
    block_w = 60
    block_h = 20
    padding = 15
    start_y = 80
    
    for r in range(rows):
        for c in range(cols):
            if random.random() > 0.3:  # 70% 확률로 블록 생성 (빈 공간 만들기)
                x = c * (block_w + padding) + 25
                y = r * (block_h + padding) + start_y
                rect = pygame.Rect(x, y, block_w, block_h)
                color = random.choice(BLOCK_COLORS)
                blocks.append({'rect': rect, 'color': color})

# 플리퍼 변수
flipper_width = 100
flipper_height = 15
flipper_y = HEIGHT - 50
flipper_dx = 7

# 변수 최초 설정
ball_x, ball_y, ball_dx, ball_dy, flipper_x, score = 0, 0, 0, 0, 0, 0
blocks = []
reset_game()

# 게임 루프
while True:
    screen.fill(BLACK)
    
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            pygame.quit()
            sys.exit()
        if event.type == pygame.KEYDOWN:
            if event.key == pygame.K_r:
                reset_game()

    keys = pygame.key.get_pressed()
    if keys[pygame.K_LEFT] and flipper_x > 0:
        flipper_x -= flipper_dx
    if keys[pygame.K_RIGHT] and flipper_x < WIDTH - flipper_width:
        flipper_x += flipper_dx

    ball_x += ball_dx
    ball_y += ball_dy

    ball_radius = 10
    if ball_x - ball_radius <= 0 or ball_x + ball_radius >= WIDTH:
        ball_dx *= -1
    if ball_y - ball_radius <= 0:
        ball_dy *= -1

    if (flipper_y <= ball_y + ball_radius <= flipper_y + flipper_height) and \
       (flipper_x <= ball_x <= flipper_x + flipper_width):
        ball_dy *= -1
        ball_y = flipper_y - ball_radius

    ball_rect = pygame.Rect(ball_x - ball_radius, ball_y - ball_radius, ball_radius * 2, ball_radius * 2)
    
    # 블록 충돌 판정 (리스트 안의 딕셔너리 구조에 맞게 수정)
    hit_block_data = None
    for b_data in blocks:
        if ball_rect.colliderect(b_data['rect']):
            hit_block_data = b_data
            break
            
    if hit_block_data:
        blocks.remove(hit_block_data)
        ball_dy *= -1
        score += 10

    if ball_y > HEIGHT:
        ball_x = WIDTH // 2
        ball_y = 200
        ball_dy *= -1
        score = 0

    # 공 그리기
    pygame.draw.circle(screen, RED, (int(ball_x), int(ball_y)), ball_radius)
    
    # 플리퍼 그리기
    pygame.draw.rect(screen, BLUE, (flipper_x, flipper_y, flipper_width, flipper_height))

    # 블록 그리기 (랜덤 색상 적용)
    for b_data in blocks:
        pygame.draw.rect(screen, b_data['color'], b_data['rect'])

    # 점수 및 안내 표시
    score_text = font.render(f"Score: {score}", True, WHITE)
    screen.blit(score_text, (20, 20))
    
    reset_guide = font.render("Press 'R' to Reset & Shuffle", True, (150, 150, 150))
    screen.blit(reset_guide, (20, 50))

    pygame.display.flip()
    clock.tick(60)