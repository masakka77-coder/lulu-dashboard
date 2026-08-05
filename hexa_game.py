import pygame
import random

# --- 1. 게임 설정 ---
pygame.init() # 초기화

# 화면 크기
SCREEN_WIDTH = 300
SCREEN_HEIGHT = 600
BLOCK_SIZE = 30 # 블록 한 칸의 크기
screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
pygame.display.set_caption("My Hexa Game")

# 색깔 정의 (R, G, B)
COLORS = {
    "Red": (255, 50, 50),
    "Blue": (50, 50, 255),
    "Green": (50, 255, 50),
    "Black": (0, 0, 0)
}

# --- 2. 우리가 만든 블록/그룹 클래스 (그리기 기능 추가) ---
class Block:
    def __init__(self, color, x, y):
        self.color = color
        self.x = x
        self.y = y

    def draw(self, surface):
        # 블록의 (x, y) 좌표를 실제 픽셀 위치로 변환하여 네모 그리기
        rect = pygame.Rect(self.x * BLOCK_SIZE, self.y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE)
        pygame.draw.rect(surface, COLORS[self.color], rect)
        # 블록 테두리 그리기 (더 예쁘게 보이게)
        pygame.draw.rect(surface, COLORS["Black"], rect, 2)

class HexaGroup:
    def __init__(self, color1, color2, color3):
        # 게임판 중앙(x=4)에서 시작하도록 설정
        start_x = 4
        self.blocks = [
            Block(color1, start_x, 0),
            Block(color2, start_x, 1),
            Block(color3, start_x, 2)
        ]

    def draw(self, surface):
        # 그룹 안의 블록들을 모두 그림
        for block in self.blocks:
            block.draw(surface)

# 블록 이동을 처리하는 함수
def move_block(group, dx, dy, stopped_blocks):
    can_move = True
    for block in group.blocks:
        new_x = block.x + dx
        new_y = block.y + dy
        # 벽/바닥 충돌 체크
    if new_x < 0 or new_x >= (SCREEN_WIDTH // BLOCK_SIZE) or new_y >= (SCREEN_HEIGHT // BLOCK_SIZE):
        can_move = False
        
    # 2. 그다음 이미 멈춘 블록들과의 충돌 체크
    for block in stopped_blocks:
        if new_x == block.x and new_y == block.y:
            can_move = False
            break
    
    if can_move:
        for block in group.blocks:
            block.x += dx
            block.y += dy
        return True # 움직였으면 True
    return False # 못 움직였으면 False   
def apply_gravity(stopped_blocks):
    # 중력을 적용할 때는 블록이 아래에서부터 차곡차곡 내려와야 해!
    # 그래서 y좌표가 큰 순서(아래쪽)부터 정렬해서 내려보내는 거야.
    for block in sorted(stopped_blocks, key=lambda b: b.y, reverse=True):
        # 아래에 빈 공간이 없을 때까지 계속 내려가기
        while block.y < 19: # 19는 화면 바닥이라고 가정!
            # 바로 아래 좌표(x, y+1)에 다른 블록이 있는지 확인
            is_blocked = False
            for other in stopped_blocks:
                if other != block and other.x == block.x and other.y == block.y + 1:
                    is_blocked = True
                    break
            
            # 아래가 비어있으면 y를 1 증가시켜서 떨어뜨려!
            if not is_blocked:
                block.y += 1
            else:
                break # 밑에 블록이 있으면 더 이상 못 내려감!

def check_matches(stopped_blocks):
    visited = set()
    to_remove = set()
    
    # 1. 모든 블록을 돌면서 그룹 찾기
    for block in stopped_blocks:
        if block in visited:
            continue
            
        # DFS 시작: 연결된 같은 색 블록 전부 찾기
        group = set()
        stack = [block]
        
        while stack:
            current = stack.pop()
            if current in visited:
                continue
            
            visited.add(current)
            group.add(current)
            
            # 주변(상하좌우) 블록 탐색
            for b in stopped_blocks:
                if b not in visited and b.color == current.color:
                    if abs(b.x - current.x) + abs(b.y - current.y) <= 1:
                        stack.append(b)
        
        # 2. 3개 이상 모였으면 지울 목록에 추가
        if len(group) >= 3:
            to_remove.update(group)
    
    # 3. 삭제 및 중력 적용
    if to_remove:
        for b in to_remove:
            if b in stopped_blocks:
                stopped_blocks.remove(b)
        apply_gravity(stopped_blocks)
        return True # 무언가 지웠으면 True 반환!
        
    return False # 지울 게 없었음!
        

def find_group(block, stopped_blocks, group=None):
    if group is None: group = {block}
    for b in stopped_blocks:
        if b not in group and b.color == block.color and (abs(b.x - block.x) + abs(b.y - block.y) <= 1):
            group.add(b)
            find_group(b, stopped_blocks, group)
    return group

# --- 3. 게임 루프 (화면을 계속 그리는 핵심) ---
def run_game():
    color_list = [c for c in COLORS.keys() if c != "Black"]
    current_group = HexaGroup(random.choice(color_list), random.choice(color_list), random.choice(color_list))
    
    running = True
    last_fall_time = pygame.time.get_ticks()
    fall_speed = 500
    stopped_blocks = []
    
    while running:
        current_time = pygame.time.get_ticks()
        moved = True # 미리 선언!
        
        # 1. 자동 하강 로직
        if current_time - last_fall_time > fall_speed:
            moved = move_block(current_group, 0, 1, stopped_blocks)
            last_fall_time = current_time
            
        # 2. 블록이 멈췄을 때만 실행 (들여쓰기 주의!)
        if not moved:
            for block in current_group.blocks:
                stopped_blocks.append(block)
            while check_matches(stopped_blocks):
                pass
            current_group = HexaGroup(random.choice(color_list), random.choice(color_list), random.choice(color_list))
            
        # 3. 이벤트 처리
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_LEFT: move_block(current_group, -1, 0, stopped_blocks)
                elif event.key == pygame.K_RIGHT: move_block(current_group, 1, 0, stopped_blocks)
                elif event.key == pygame.K_DOWN: move_block(current_group, 0, 1, stopped_blocks)
                
        # 4. 화면 그리기
        screen.fill(COLORS["Black"])
        for block in stopped_blocks:
            block.draw(screen)
        current_group.draw(screen)
        pygame.display.flip()        

# 실행 문구는 여기 딱 하나만 있어야 해!
if __name__ == "__main__":
    pygame.init()
    screen = pygame.display.set_mode((300,600))
    run_game()
    pygame.quit() # 게임 루프가 다 끝나면 여기서 종료!