#!/bin/bash

# RTMP 스트리밍 테스트 스크립트
# HTTP-FLV 방식으로 스트림을 테스트합니다

# 색상 정의
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 서버 설정
SERVER_IP="192.168.45.176"
RTMP_PORT="1935"
HTTP_PORT="8000"
STREAM_KEY="myStream"

# URL 생성
RTMP_URL="rtmp://${SERVER_IP}:${RTMP_PORT}/live/${STREAM_KEY}"
HTTP_FLV_URL="http://${SERVER_IP}:${HTTP_PORT}/live/${STREAM_KEY}.flv"

echo "=========================================="
echo "  RTMP 스트리밍 테스트"
echo "=========================================="
echo ""

# 1. 서버 연결 확인
echo -e "${YELLOW}[1/4]${NC} 서버 연결 확인 중..."
if nc -z -w 5 "$SERVER_IP" "$RTMP_PORT" 2>/dev/null; then
  echo -e "  ${GREEN}✓${NC} RTMP 포트 ($RTMP_PORT) 열림"
else
  echo -e "  ${RED}✗${NC} RTMP 포트 ($RTMP_PORT) 닫힘"
  echo -e "  ${RED}오류:${NC} RTMP 서버가 실행 중이지 않습니다."
  exit 1
fi

if nc -z -w 5 "$SERVER_IP" "$HTTP_PORT" 2>/dev/null; then
  echo -e "  ${GREEN}✓${NC} HTTP 포트 ($HTTP_PORT) 열림"
else
  echo -e "  ${RED}✗${NC} HTTP 포트 ($HTTP_PORT) 닫힘"
  echo -e "  ${RED}오류:${NC} HTTP 서버가 실행 중이지 않습니다."
  exit 1
fi

echo ""

# 2. FFmpeg 설치 확인
echo -e "${YELLOW}[2/4]${NC} FFmpeg 설치 확인 중..."
if command -v ffmpeg &> /dev/null; then
  FFMPEG_VERSION=$(ffmpeg -version 2>&1 | head -n 1)
  echo -e "  ${GREEN}✓${NC} FFmpeg 설치됨: $FFMPEG_VERSION"
else
  echo -e "  ${RED}✗${NC} FFmpeg가 설치되지 않았습니다."
  echo "  설치 방법: brew install ffmpeg"
  exit 1
fi

if command -v ffplay &> /dev/null; then
  echo -e "  ${GREEN}✓${NC} FFplay 설치됨"
else
  echo -e "  ${RED}✗${NC} FFplay가 설치되지 않았습니다."
  exit 1
fi

echo ""

# 3. 스트림 정보 출력
echo -e "${YELLOW}[3/4]${NC} 스트림 정보:"
echo "  • RTMP URL: $RTMP_URL"
echo "  • HTTP-FLV URL: $HTTP_FLV_URL"
echo "  • 서버 IP: $SERVER_IP"
echo ""

# 4. 스트림 재생 선택
echo -e "${YELLOW}[4/4]${NC} 스트림 재생 방법 선택:"
echo "  1) FFplay로 HTTP-FLV 재생 (권장)"
echo "  2) FFplay로 RTMP 재생"
echo "  3) VLC 명령 표시"
echo "  4) 스트림 정보 확인만"
echo ""
read -p "선택 (1-4): " choice

case $choice in
  1)
    echo ""
    echo -e "${GREEN}FFplay로 HTTP-FLV 스트림 재생 시작...${NC}"
    echo "  (종료: Q 키 또는 ESC 키)"
    echo ""
    ffplay -fflags nobuffer -flags low_delay -framedrop "$HTTP_FLV_URL"
    ;;
  2)
    echo ""
    echo -e "${GREEN}FFplay로 RTMP 스트림 재생 시작...${NC}"
    echo "  (종료: Q 키 또는 ESC 키)"
    echo ""
    ffplay -fflags nobuffer -flags low_delay -framedrop "$RTMP_URL"
    ;;
  3)
    echo ""
    echo -e "${GREEN}VLC에서 재생하는 방법:${NC}"
    echo "  1. VLC 실행"
    echo "  2. Media > Open Network Stream 선택"
    echo "  3. 다음 URL 입력:"
    echo "     $HTTP_FLV_URL"
    echo "  4. Play 버튼 클릭"
    echo ""
    ;;
  4)
    echo ""
    echo -e "${GREEN}스트림 정보만 확인했습니다.${NC}"
    echo "React Native 앱에서 '방송 시작'을 누른 후 다시 테스트하세요."
    echo ""
    ;;
  *)
    echo -e "${RED}잘못된 선택입니다.${NC}"
    exit 1
    ;;
esac

echo ""
echo "=========================================="
echo "  테스트 완료"
echo "=========================================="
